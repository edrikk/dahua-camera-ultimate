import { StreamType } from '../configTypes';

/**
 * Build RTSP and snapshot URLs for a direct Dahua IP camera.
 * Channel is always 1 — direct single cameras are not multi-channel (NVR only).
 */
export class DahuaCameraStream {
  private readonly channel = 1;

  constructor(
    private readonly host: string,
    private readonly port: number,
    private readonly secure: boolean,
    private readonly username: string,
    private readonly password: string,
  ) {}

  /**
   * Build RTSP URL
   * Dahua format: rtsp://user:pass@host:554/cam/realmonitor?channel=1&subtype=N
   * subtype: 0=mainstream, 1=substream, 2=thirdstream
   */
  buildRtspUrl(streamType: StreamType = 'mainstream'): string {
    const subtype = streamType === 'substream' ? 1 : streamType === 'thirdstream' ? 2 : 0;
    const user = encodeURIComponent(this.username);
    const pass = encodeURIComponent(this.password);
    return `rtsp://${user}:${pass}@${this.host}:554/cam/realmonitor?channel=${this.channel}&subtype=${subtype}`;
  }

  /**
   * Build snapshot URL
   * Dahua format: http://host/cgi-bin/snapshot.cgi?channel=1
   */
  buildSnapshotUrl(): string {
    const protocol = (this.port === 443 || this.secure) ? 'https' : 'http';
    const user = encodeURIComponent(this.username);
    const pass = encodeURIComponent(this.password);
    return `${protocol}://${user}:${pass}@${this.host}:${this.port}/cgi-bin/snapshot.cgi?channel=${this.channel}`;
  }

  buildFfmpegSource(streamType: StreamType = 'mainstream'): string {
    return `-rtsp_transport tcp -i ${this.buildRtspUrl(streamType)}`;
  }

  buildFfmpegStillSource(): string {
    return `-i ${this.buildSnapshotUrl()}`;
  }
}
