export const PLATFORM_NAME = 'Dahua_Camera_Ultimate';
export const PLUGIN_NAME = 'homebridge-dahua-camera-ultimate';

export const HOMEKIT_MAX_WIDTH = 1920;
export const HOMEKIT_MAX_HEIGHT = 1080;
export const HOMEKIT_MAX_FPS = 30;

export const DEFAULT_VIDEO_CONFIG = {
  maxStreams: 2,
  maxWidth: HOMEKIT_MAX_WIDTH,
  maxHeight: HOMEKIT_MAX_HEIGHT,
  maxBitrate: 2000,
  minBitrate: 300,
  encoder: 'software' as const,
  audio: true,
  packetSize: 1316,
  mapvideo: undefined as string | undefined,
  mapaudio: undefined as string | undefined,
  debug: false,
  debugReturn: false,
  vflip: false,
  hflip: false,
};

export const DEFAULT_PLATFORM_CONFIG = {
  port: 80,
  secure: false,
  probeOnStartup: false,
  probeTimeout: 10000,
  debugMotion: false,
  snapshotChannel: 1,
};

export const DEFAULT_CAMERA_CONFIG = {
  motion: true,
  motionTimeout: 1,
  unbridge: false,
  enabled: true,
  manufacturer: 'Dahua',
  model: 'IP Camera',
  channel: 1,
};
