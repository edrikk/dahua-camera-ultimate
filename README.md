# Code is not maintained - this has been created just to assist a few users that have no NVR but there are no plans on adding features or other improvements to it - use as is or you can add to it if you want, i will merge your changes if needed.

# Dahua Camera Ultimate

> homebridge-dahua-camera-ultimate

[![npm version](https://badge.fury.io/js/homebridge-dahua-camera-ultimate.svg)](https://www.npmjs.com/package/homebridge-dahua-camera-ultimate)
[![Buy Me a Coffee](https://img.shields.io/badge/buy%20me%20a%20coffee-donate-yellow?style=flat&logo=buy-me-a-coffee)](https://buymeacoffee.com/pit5bul)
[![verified-by-homebridge](https://img.shields.io/badge/homebridge-verified-blueviolet?color=%23491F59&style=flat&logoColor=%23FFFFFF&logo=homebridge)](https://github.com/homebridge/homebridge/wiki/Verified-Plugins)

Homebridge plugin for **direct Dahua IP camera** integration — connects to individual cameras by IP address. No NVR required.

## Features

- 📷 **Direct camera connection** — no NVR required, one plugin instance per camera
- 🔍 **Auto-discovery** of camera model, serial number, and firmware via CGI API
- 📹 **RTSP streaming** — mainstream, substream, or thirdstream
- 📸 **Fast snapshots** via CGI API with 3-second cache
- 🎯 **Real-time motion detection** via persistent event stream (VideoMotion, CrossLine, CrossRegion, AlarmLocal)
- 🔊 **Audio passthrough** — G.711/AAC copied directly, no transcoding (Dahua native)
- 🚀 **Hardware acceleration** — VAAPI, QuickSync, NVENC, AMF, VideoToolbox, V4L2
- 🎥 **HomeKit Secure Video (HKSV)** with pre-recording buffer
- ⚙️ **Homebridge Config UI X** support with clean, simplified settings

## Installation

```
npm install -g homebridge-dahua-camera-ultimate
```

Or install via Homebridge Config UI X by searching for `homebridge-dahua-camera-ultimate`.

## Configuration

Add one platform entry per camera in your Homebridge `config.json`:

```json
{
  "platform": "Dahua_Camera_Ultimate",
  "name": "Front Door",
  "host": "192.168.1.100",
  "username": "admin",
  "password": "your-password"
}
```

### Full example with options

```json
{
  "platform": "Dahua_Camera_Ultimate",
  "name": "Front Door",
  "host": "192.168.1.100",
  "username": "admin",
  "password": "your-password",
  "secure": false,
  "streamType": "mainstream",
  "motion": true,
  "motionTimeout": 1,
  "videoConfig": {
    "qualityPreset": "1080p-standard",
    "audio": true,
    "copyAudio": true,
    "recording": false,
    "prebuffer": false,
    "prebufferLength": 4000,
    "encoder": "software"
  }
}
```

## Video Quality Presets

| Preset | Resolution | Bitrate |
|--------|-----------|---------|
| `720p-standard` | 1280×720 | 1500kbps |
| `1080p-standard` *(default)* | 1920×1080 | 2000kbps |
| `1080p-hq` | 1920×1080 | 4000kbps |

> HomeKit maximum resolution is 1080p — 2K/4K is not supported by Apple HomeKit.

## Audio

HomeKit live view only plays AAC-ELD or Opus audio. Dahua cameras send G.711 or AAC-LC, so the audio is transcoded to Opus. Opus works with the bundled FFmpeg and with most distribution builds. AAC-ELD would need `libfdk_aac`, which distribution builds usually leave out.

`copyAudio` sends the camera audio without transcoding.

## Hardware Acceleration
Hardware encoders reduce CPU usage by 70–90%. To use them:

1. Set `encoder` to your hardware type (`vaapi`, `nvenc`, `quicksync`, `amf`, `videotoolbox`, `v4l2`)
2. Set `videoProcessor` to a custom FFmpeg binary compiled with hardware support
3. Optionally set `resolutionMode` to `force-max` for best results with hardware encoders

## HomeKit Secure Video (HKSV)

Enable `recording: true` to record motion events to iCloud. Requires:
- An **iCloud+** subscription (50GB supports 1 camera, 200GB supports 5)
- A **HomeKit hub** (HomePod, Apple TV 4K, or iPad set as home hub)

Enable `prebuffer: true` to capture video before motion is detected.

## Tested Cameras

- IPC-HDW4231EM-AS
- Compatible with all Dahua IP cameras using standard CGI API

## Author

[pit5bul](https://github.com/pit5bul)
