import { StreamType } from '../configTypes';

/**
 * Build RTSP and snapshot URLs for a Dahua IP camera
 * Dahua cameras use channel=1 for a single camera (not NVR multi-channel)
 */
export class DahuaCameraStream {
  constructor(
    private readonly host: string,
    private readonly port: number,
    private readonly secure: boolean,
    private readonly username: string,
    private readonly password: string,
    private readonly channel: number = 1,
  ) {}

  /**
   * Build RTSP URL
   * Dahua format: rtsp://user:pass@host:554/cam/realmonitor?channel=N&subtype=0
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
   * Dahua format: http://host/cgi-bin/snapshot.cgi?channel=N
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
