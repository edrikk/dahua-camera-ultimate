export const PLATFORM_NAME = 'Dahua_Camera_Ultimate';
export const PLUGIN_NAME = 'homebridge-dahua-camera-ultimate';

export const HOMEKIT_MAX_WIDTH = 1920;
export const HOMEKIT_MAX_HEIGHT = 1080;
export const HOMEKIT_MAX_FPS = 30;

// Quality presets - resolve to maxWidth, maxHeight, maxBitrate
export const QUALITY_PRESETS = {
  '720p-standard':  { maxWidth: 1280, maxHeight: 720,  maxBitrate: 1500 },
  '1080p-standard': { maxWidth: 1920, maxHeight: 1080, maxBitrate: 2000 },
  '1080p-hq':       { maxWidth: 1920, maxHeight: 1080, maxBitrate: 4000 },
} as const;

export const DEFAULT_QUALITY_PRESET = '1080p-standard';

export const DEFAULT_VIDEO_CONFIG = {
  maxStreams: 2,
  maxWidth: HOMEKIT_MAX_WIDTH,
  maxHeight: HOMEKIT_MAX_HEIGHT,
  maxBitrate: 2000,
  encoder: 'software' as const,
  audio: true,
  copyAudio: false,
  packetSize: 1316,
  debug: false,
  vflip: false,
  hflip: false,
};

export const DEFAULT_PLATFORM_CONFIG = {
  port: 80,
  secure: false,
  probeOnStartup: false,
  probeTimeout: 10000,
  debugMotion: false,
};

export const DEFAULT_CAMERA_CONFIG = {
  motion: true,
  motionTimeout: 1,
  manufacturer: 'Dahua',
  model: 'IP Camera',
  channel: 1,  // Always 1 for direct single cameras - not configurable
};
