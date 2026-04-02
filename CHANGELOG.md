# Changelog

All notable changes to this project will be documented in this file.

## [1.0.3] - 2026-04-01

### 🔧 Fixes

- Restored unscoped package name `dahua-camera-ultimate`

## [1.0.2] - 2026-04-01

### 🔧 Fixes

- Fixed README links to point to scoped package name

## [1.0.2] - 2026-04-02

### 🔧 Changes

- Renamed package to `homebridge-dahua-camera-ultimate` for Homebridge UI discovery

## [1.0.1] - 2026-04-01

### 🔧 Fixes

- Minor internal fixes and improvements

## [1.0.2] - 2026-04-02

### 🔧 Changes

- Renamed package to `homebridge-dahua-camera-ultimate` for Homebridge UI discovery

## [1.0.1] - 2026-04-02

### 🔒 Security

- Upgraded dev dependencies to resolve security advisories

## [1.0.0] - 2026-03-25

### 🎉 Initial Release

First release of `dahua-camera-ultimate` — a direct Dahua IP camera plugin (not NVR-based).

**Key features:**
- Direct connection to individual Dahua IP cameras via CGI HTTP API
- Auto-detects camera model, serial number, and firmware on startup
- RTSP streaming (mainstream, substream, thirdstream)
- Instant JPEG snapshots via CGI snapshot API
- Real-time motion detection via event stream
- Hardware acceleration support (VAAPI, QuickSync, NVENC, AMF, VideoToolbox, V4L2)
- HomeKit Secure Video (HKSV) with prebuffering
- Resolution mode control (adaptive / force-max / force-custom)
- Homebridge Config UI X support
