import { Logger } from 'homebridge';
import { createHash, randomBytes } from 'crypto';
import { IncomingMessage } from 'http';
import * as http from 'http';
import * as https from 'https';

interface DigestAuth {
  realm: string;
  nonce: string;
  qop: string;
  nc: number;
  opaque?: string;
}

/**
 * Dahua IP Camera HTTP API client with Digest Authentication
 * Connects directly to individual cameras (not via NVR)
 */
export class DahuaCameraApi {
  private readonly protocol: typeof http | typeof https;
  private digestAuth?: DigestAuth;

  constructor(
    private readonly host: string,
    private readonly port: number,
    secure: boolean,
    private readonly username: string,
    private readonly password: string,
    private readonly log: Logger,
  ) {
    const autoSecure = port === 443 ? true : secure;
    this.protocol = autoSecure ? https : http;
    this.log.debug(`Dahua Camera Ultimate API: ${autoSecure ? 'https' : 'http'}://${host}:${port}`);
  }

  async get<T>(path: string): Promise<T> {
    const response = await this.request('GET', path);
    return this.parseKeyValueResponse<T>(response);
  }

  async getRaw(path: string): Promise<string> {
    return this.request('GET', path);
  }

  /**
   * Get camera device info directly from the camera CGI API
   */
  async getDeviceInfo(): Promise<{
    name?: string;
    model?: string;
    serialNumber?: string;
    firmwareVersion?: string;
    manufacturer?: string;
  }> {
    try {
      const sysInfo = await this.get<Record<string, string>>('/cgi-bin/magicBox.cgi?action=getSystemInfo');
      const deviceType = await this.get<Record<string, string>>('/cgi-bin/magicBox.cgi?action=getDeviceType');
      return {
        name: sysInfo['name'] || sysInfo['deviceName'],
        model: deviceType['type'] || sysInfo['deviceType'],
        serialNumber: sysInfo['serialNumber'],
        firmwareVersion: sysInfo['softwareVersion'],
        manufacturer: 'Dahua',
      };
    } catch (err) {
      this.log.warn(`Failed to get device info: ${err}`);
      return { manufacturer: 'Dahua' };
    }
  }

  /**
   * Open a persistent connection for event stream
   * Used for motion detection events
   */
  openEventStream(
    path: string,
    onData: (chunk: string) => void,
    onError: (err: Error) => void,
    onClose: () => void,
  ): { close: () => void } {
    let request: http.ClientRequest | null = null;
    let response: IncomingMessage | null = null;
    let closed = false;

    const connect = async () => {
      if (closed) return;
      try {
        const result = await this.requestRaw('GET', path, true);
        request = result.request;
        response = result.response;
        response.on('data', (chunk: Buffer) => { if (!closed) onData(chunk.toString()); });
        response.on('end', () => { if (!closed) { this.log.debug('Event stream ended, reconnecting...'); setTimeout(connect, 5000); } });
        response.on('error', (err) => { if (!closed) { onError(err); setTimeout(connect, 5000); } });
      } catch (err) {
        if (!closed) { onError(err as Error); setTimeout(connect, 5000); }
      }
    };

    connect();

    return {
      close: () => {
        closed = true;
        request?.destroy();
        response?.destroy();
        onClose();
      },
    };
  }

  private async request(method: string, path: string): Promise<string> {
    const result = await this.requestRaw(method, path, false);
    return new Promise((resolve, reject) => {
      let data = '';
      result.response.on('data', (chunk: Buffer) => { data += chunk.toString(); });
      result.response.on('end', () => resolve(data));
      result.response.on('error', reject);
    });
  }

  private async requestRaw(method: string, path: string, keepAlive: boolean): Promise<{ request: http.ClientRequest; response: IncomingMessage }> {
    const firstResponse = await this.makeRequest(method, path, undefined, keepAlive);
    if (firstResponse.response.statusCode === 401) {
      const wwwAuth = firstResponse.response.headers['www-authenticate'];
      if (!wwwAuth) throw new Error('No WWW-Authenticate header in 401 response');
      firstResponse.response.resume();
      this.digestAuth = this.parseDigestChallenge(wwwAuth);
      const authHeader = this.computeDigestHeader(method, path);
      return this.makeRequest(method, path, authHeader, keepAlive);
    }
    if (firstResponse.response.statusCode !== 200) {
      throw new Error(`HTTP ${firstResponse.response.statusCode}: ${firstResponse.response.statusMessage}`);
    }
    return firstResponse;
  }

  private makeRequest(method: string, path: string, authHeader?: string, keepAlive = false): Promise<{ request: http.ClientRequest; response: IncomingMessage }> {
    return new Promise((resolve, reject) => {
      const options: http.RequestOptions = {
        hostname: this.host,
        port: this.port,
        path,
        method,
        headers: { 'Accept': 'text/plain' },
        timeout: keepAlive ? 0 : 30000,
      };
      (options as any).rejectUnauthorized = false;
      if (authHeader) (options.headers as Record<string, string>)['Authorization'] = authHeader;
      const req = this.protocol.request(options, (res) => resolve({ request: req, response: res }));
      req.on('error', reject);
      req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')); });
      req.end();
    });
  }

  private parseKeyValueResponse<T>(text: string): T {
    const result: Record<string, string> = {};
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex > 0) result[trimmed.substring(0, eqIndex).trim()] = trimmed.substring(eqIndex + 1).trim();
    }
    return result as T;
  }

  private parseDigestChallenge(header: string): DigestAuth {
    const auth: DigestAuth = { realm: '', nonce: '', qop: '', nc: 0 };
    for (const part of header.replace(/^Digest\s+/i, '').split(',')) {
      const [key, ...valueParts] = part.trim().split('=');
      const value = valueParts.join('=').replace(/^"|"$/g, '');
      switch (key.toLowerCase().trim()) {
        case 'realm': auth.realm = value; break;
        case 'nonce': auth.nonce = value; break;
        case 'qop': auth.qop = value; break;
        case 'opaque': auth.opaque = value; break;
      }
    }
    return auth;
  }

  private computeDigestHeader(method: string, uri: string): string {
    if (!this.digestAuth) throw new Error('No digest auth available');
    this.digestAuth.nc++;
    const nc = this.digestAuth.nc.toString(16).padStart(8, '0');
    const cnonce = randomBytes(8).toString('hex');
    const ha1 = createHash('md5').update(`${this.username}:${this.digestAuth.realm}:${this.password}`).digest('hex');
    const ha2 = createHash('md5').update(`${method}:${uri}`).digest('hex');
    const response = createHash('md5').update(`${ha1}:${this.digestAuth.nonce}:${nc}:${cnonce}:auth:${ha2}`).digest('hex');
    let header = `Digest username="${this.username}", realm="${this.digestAuth.realm}", nonce="${this.digestAuth.nonce}", uri="${uri}", qop=auth, nc=${nc}, cnonce="${cnonce}", response="${response}"`;
    if (this.digestAuth.opaque) header += `, opaque="${this.digestAuth.opaque}"`;
    return header;
  }
}
