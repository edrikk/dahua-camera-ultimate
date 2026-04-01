import { Logger } from 'homebridge';
import { DahuaCameraApi } from './api';

export type MotionEventCallback = (eventType: string, active: boolean) => void;

/**
 * Dahua camera event stream handler
 * Connects directly to the camera's event manager CGI
 * Format: Code=VideoMotion;action=Start;index=0
 */
export class DahuaCameraEvents {
  private eventStream: { close: () => void } | null = null;
  private buffer = '';
  private callbacks: MotionEventCallback[] = [];
  private readonly debug: boolean;

  constructor(
    private readonly api: DahuaCameraApi,
    private readonly log: Logger,
    debug = false,
  ) {
    this.debug = debug;
  }

  start(): void {
    if (this.eventStream) return;

    this.log.info('🎬 Starting camera event stream...');
    const eventCodes = 'VideoMotion,CrossLineDetection,CrossRegionDetection,AlarmLocal,VideoLoss,VideoBlind';
    const path = `/cgi-bin/eventManager.cgi?action=attach&codes=[${eventCodes}]&heartbeat=5`;

    this.eventStream = this.api.openEventStream(
      path,
      (chunk) => this.handleChunk(chunk),
      (err) => this.log.error(`Event stream error: ${err.message}`),
      () => this.log.debug('Event stream closed'),
    );
  }

  stop(): void {
    if (this.eventStream) {
      this.log.info('Stopping camera event stream');
      this.eventStream.close();
      this.eventStream = null;
    }
  }

  onMotion(callback: MotionEventCallback): void {
    this.callbacks.push(callback);
  }

  private handleChunk(chunk: string): void {
    if (this.buffer.length === 0 && chunk.length > 0) {
      this.log.info('✅ Event stream connected and receiving data');
    }

    this.buffer += chunk;
    const eventRegex = /Code=([^;]+);action=([^;]+);index=(\d+)/g;
    let match;

    while ((match = eventRegex.exec(this.buffer)) !== null) {
      this.parseEvent(match[1], match[2]);
    }

    // Trim buffer
    const lastMatch = this.buffer.lastIndexOf('index=');
    if (lastMatch > -1) {
      const cutPoint = this.buffer.indexOf('\n', lastMatch);
      if (cutPoint > lastMatch) this.buffer = this.buffer.substring(cutPoint);
    }
    if (this.buffer.length > 100000) { this.log.warn('Event buffer overflow, clearing'); this.buffer = ''; }
  }

  private parseEvent(eventType: string, action: string): void {
    const supported = ['VideoMotion', 'CrossLineDetection', 'CrossRegionDetection', 'AlarmLocal'];
    if (!supported.includes(eventType)) {
      if (this.debug) this.log.debug(`Ignoring event: ${eventType}`);
      return;
    }

    const active = action.toLowerCase() === 'start';
    this.log.info(`🚨 Motion event: type=${eventType}, active=${active}`);

    for (const cb of this.callbacks) {
      try { cb(eventType, active); } catch (err) { this.log.error(`Error in motion callback: ${err}`); }
    }
  }
}
