import { spawn } from 'child_process';
import { Logger } from 'homebridge';
import { DetectedStreamInfo } from '../configTypes';

interface FfprobeStream {
  index: number;
  codec_name?: string;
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

interface FfprobeResult {
  streams?: FfprobeStream[];
}

/**
 * Run ffprobe on a stream URL and return detected stream information.
 * Only used when probeOnStartup is enabled.
 */
export async function probeStream(
  ffprobePath: string,
  streamUrl: string,
  timeout: number,
  log: Logger,
): Promise<DetectedStreamInfo | null> {
  return new Promise((resolve) => {
    const args = [
      '-v', 'quiet',
      '-print_format', 'json',
      '-show_streams',
      '-rtsp_transport', 'tcp',
      '-timeout', String(timeout * 1000),
      streamUrl,
    ];

    const proc = spawn(ffprobePath, args, { timeout });
    let stdout = '';

    proc.stdout?.on('data', (data) => { stdout += data.toString(); });
    proc.on('error', (err) => { log.warn(`ffprobe error: ${err.message}`); resolve(null); });
    proc.on('close', (code) => {
      if (code !== 0) { resolve(null); return; }
      try {
        const result: FfprobeResult = JSON.parse(stdout);
        resolve(parseProbeResult(result));
      } catch {
        resolve(null);
      }
    });

    setTimeout(() => { if (!proc.killed) proc.kill('SIGKILL'); }, timeout + 1000);
  });
}

function parseProbeResult(result: FfprobeResult): DetectedStreamInfo {
  const detected: DetectedStreamInfo = { probedAt: new Date().toISOString() };
  if (!result.streams?.length) return detected;

  const video = result.streams.find(s => s.codec_type === 'video');
  if (video) {
    detected.videoCodec = video.codec_name;
    detected.videoProfile = video.profile;
    detected.width = video.width;
    detected.height = video.height;
    const fps = parseFrameRate(video.r_frame_rate || video.avg_frame_rate);
    if (fps) detected.fps = fps;
    if (video.bit_rate) detected.videoBitrate = parseInt(video.bit_rate, 10);
  }

  const audio = result.streams.find(s => s.codec_type === 'audio');
  if (audio) {
    detected.audioCodec = audio.codec_name;
    if (audio.sample_rate) detected.audioSampleRate = parseInt(audio.sample_rate, 10);
    detected.audioChannels = audio.channels;
  }

  return detected;
}

function parseFrameRate(frameRate?: string): number | undefined {
  if (!frameRate) return undefined;
  const parts = frameRate.split('/');
  if (parts.length === 2) {
    const num = parseInt(parts[0], 10);
    const den = parseInt(parts[1], 10);
    if (den > 0) return Math.round((num / den) * 100) / 100;
  }
  const parsed = parseFloat(frameRate);
  return isNaN(parsed) ? undefined : parsed;
}
