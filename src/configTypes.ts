import { PlatformConfig } from 'homebridge';

export type StreamType = 'mainstream' | 'substream' | 'thirdstream';
export type EncoderType = 'software' | 'vaapi' | 'quicksync' | 'nvenc' | 'amf' | 'videotoolbox' | 'v4l2';
export type QualityProfile = '' | 'speed' | 'balanced' | 'quality';
export type ResolutionMode = 'adaptive' | 'force-max' | 'force-custom';

/**
 * Platform configuration - one entry per physical camera
 */
export interface DahuaCameraUltimatePlatformConfig extends PlatformConfig {
  platform: 'Dahua_Camera_Ultimate';

  // Camera Connection (direct IP)
  host: string;
  port?: number;
  secure?: boolean;
  username: string;
  password: string;

  // Camera Identity
  name?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  firmwareRevision?: string;

  // Stream
  streamType?: StreamType;
  channel?: number;         // RTSP channel (default: 1)
  snapshotChannel?: number; // Snapshot channel (default: 1)

  // Motion
  motion?: boolean;
  motionTimeout?: number;

  // Startup
  probeOnStartup?: boolean;
  probeTimeout?: number;
  debugMotion?: boolean;

  // Global Advanced
  videoProcessor?: string;
  interfaceName?: string;

  // Video Config
  videoConfig?: VideoConfig;
}

export interface VideoConfig {
  source?: string;
  stillImageSource?: string;
  maxStreams?: number;
  maxWidth?: number;
  maxHeight?: number;
  maxFPS?: number;
  maxBitrate?: number;
  minBitrate?: number;
  resolutionMode?: ResolutionMode;
  customWidth?: number;
  customHeight?: number;
  vcodec?: string;
  encoder?: EncoderType;
  qualityProfile?: QualityProfile;
  encoderOptions?: string;
  hwaccelDevice?: string;
  audio?: boolean;
  mapvideo?: string;
  mapaudio?: string;
  videoFilter?: string;
  vflip?: boolean;
  hflip?: boolean;
  packetSize?: number;
  debug?: boolean;
  debugReturn?: boolean;
  recording?: boolean;
  prebuffer?: boolean;
  prebufferLength?: number;
}

export interface DetectedStreamInfo {
  videoCodec?: string;
  videoProfile?: string;
  width?: number;
  height?: number;
  fps?: number;
  videoBitrate?: number;
  audioCodec?: string;
  audioSampleRate?: number;
  audioChannels?: number;
  probedAt?: string;
}

export interface FfprobeResult {
  streams?: FfprobeStream[];
  format?: FfprobeFormat;
}

export interface FfprobeStream {
  index: number;
  codec_name?: string;
  codec_long_name?: string;
  profile?: string;
  codec_type?: 'video' | 'audio' | 'subtitle' | 'data';
  width?: number;
  height?: number;
  r_frame_rate?: string;
  avg_frame_rate?: string;
  bit_rate?: string;
  sample_rate?: string;
  channels?: number;
}

export interface FfprobeFormat {
  filename?: string;
  format_name?: string;
  duration?: string;
  size?: string;
  bit_rate?: string;
}
