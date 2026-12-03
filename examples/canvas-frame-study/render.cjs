const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { fps, seconds, cueFrames, accent } = require('./settings.cjs');

const { chromium } = require('playwright');
const totalFrames = fps * seconds;
const sampleRate = 48000;
const proofFrame = cueFrames[1];
const baselineAccent = '#f9aa79';
const deliverable = path.join(__dirname, 'frame-study.mp4');
const frameName = frame => String(frame).padStart(4, '0') + '.png';
const sha = data => createHash('sha256').update(data).digest('hex');

function run(name, args) {
  const override = name === 'ffmpeg' ? process.env.VIDEO_FFMPEG : process.env.VIDEO_FFPROBE;
  return execFileSync(override || name, args, { windowsHide: true });
}

function makeAudio() {
  const samples = sampleRate * seconds;
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(samples * 2, 40);
  const notes = [392, 523.25, 659.25];
  for (const [index, frame] of cueFrames.entries()) {
    const start = Math.round(frame * sampleRate / fps);
    const frequency = notes[index];
    for (let sample = 0; sample < sampleRate * 0.32 && start + sample < samples; sample++) {
      const time = sample / sampleRate;
      const attack = Math.min(time / 0.008, 1);
      const release = Math.min((0.32 - time) / 0.04, 1);
      const tone = Math.sin(2 * Math.PI * frequency * time) + 0.2 * Math.sin(4 * Math.PI * frequency * time);
      const value = tone * attack * release * Math.exp(-10 * time) * 8000;
      wav.writeInt16LE(Math.round(value), 44 + 2 * (start + sample));
    }
  }
  return wav;
}

async function capture(page, frame, color) {
  const data = await page.evaluate(({ frame, color }) => {
    window.seek(frame, color);
    return document.querySelector('canvas').toDataURL('image/png').split(',')[1];
  }, { frame, color });
  return Buffer.from(data, 'base64');
}

async function render(page, scratch, audio, color, output) {
  for (let frame = 0; frame < totalFrames; frame++) {
    await fs.writeFile(path.join(scratch, frameName(frame)), await capture(page, frame, color));
  }
  run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-start_number', '0',
    '-i', path.join(scratch, '%04d.png'), '-i', audio, '-c:v', 'libx264', '-crf', '17',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', output]);
  return fs.readFile(path.join(scratch, frameName(proofFrame)));
}

async function verifyPlayback(page) {
  return page.evaluate(async filename => {
    const video = document.createElement('video');
    video.src = filename;
    document.body.append(video);
    let displayedFrames = 0;
    const countFrame = () => {
      displayedFrames++;
      if (!video.ended) video.requestVideoFrameCallback(countFrame);
    };
    video.requestVideoFrameCallback(countFrame);
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Video playback timed out')), 12000);
      video.addEventListener('ended', () => {
        clearTimeout(timeout);
        resolve();
      }, { once: true });
      video.addEventListener('error', () => reject(new Error(video.error.message)), { once: true });
      video.play().catch(reject);
    });
    if (displayedFrames < 2 || video.currentTime < video.duration) throw new Error('Playback did not finish');
    return { ended: video.ended, displayedFrames, duration: video.duration };
  }, pathToFileURL(deliverable).href);
}

async function main() {
  const scratch = await fs.mkdtemp(path.join(os.tmpdir(), 'video-frame-study-'));
  let browser;
  try {
    browser = await chromium.launch({
      ...(process.env.VIDEO_CHROME
        ? { executablePath: process.env.VIDEO_CHROME }
        : { channel: 'chrome' }),
      headless: true,
      args: ['--autoplay-policy=no-user-gesture-required'],
    });
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.join(__dirname, 'scene.html')).href);
    await page.evaluate(() => document.fonts.ready);
    const reference = await capture(page, proofFrame, accent);
    const earlier = await capture(page, cueFrames[0], accent);
    await capture(page, totalFrames - 1, accent);
    const revisited = await capture(page, proofFrame, accent);
    if (!reference.equals(revisited) || reference.equals(earlier)) throw new Error('Frame seeking failed');

    const audio = path.join(scratch, 'cues.wav');
    await fs.writeFile(audio, makeAudio());
    console.log('Rendering original color');
    const baseline = await render(page, scratch, audio, baselineAccent, path.join(scratch, 'baseline.mp4'));
    console.log('Rendering revised color');
    const revised = await render(page, scratch, audio, accent, deliverable);
    if (baseline.equals(revised) || !revised.equals(reference)) throw new Error('Re-render check failed');
    await fs.writeFile(path.join(__dirname, 'frame-0060-before.png'), baseline);
    await fs.writeFile(path.join(__dirname, 'frame-0060-after.png'), revised);

    const media = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames',
      '-show_streams', '-show_format', '-of', 'json', deliverable]));
    const video = media.streams.find(stream => stream.codec_type === 'video');
    const sound = media.streams.find(stream => stream.codec_type === 'audio');
    if (video?.codec_name !== 'h264' || Number(video.nb_read_frames) !== totalFrames ||
        video.avg_frame_rate !== `${fps}/1` || sound?.codec_name !== 'aac' ||
        Number(media.format.duration) !== seconds) {
      throw new Error('Unexpected MP4 stream properties');
    }
    run('ffmpeg', ['-v', 'error', '-xerror', '-i', deliverable,
      '-c:v', 'rawvideo', '-c:a', 'pcm_s16le', '-f', 'null', '-']);
    const decoded = run('ffmpeg', ['-v', 'error', '-i', deliverable, '-map', '0:a:0',
      '-ac', '1', '-ar', String(sampleRate), '-c:a', 'pcm_s16le', '-f', 'wav', '-']);
    let chunk = 12;
    while (chunk + 8 <= decoded.length && decoded.toString('ascii', chunk, chunk + 4) !== 'data') {
      const size = decoded.readUInt32LE(chunk + 4);
      chunk += 8 + size + (size % 2);
    }
    if (chunk + 8 >= decoded.length) throw new Error('Decoded WAV is missing audio samples');
    const pcm = decoded.subarray(chunk + 8);
    const audioPeaks = cueFrames.map(frame => {
      const start = Math.round(frame * sampleRate / fps);
      let peak = 0;
      for (let sample = start; sample < start + sampleRate * 0.1; sample++) {
        peak = Math.max(peak, Math.abs(pcm.readInt16LE(sample * 2)));
      }
      return peak;
    });
    if (audioPeaks.some(peak => peak < 1000)) throw new Error('Missing audible cue');

    const report = {
      seekOrder: [proofFrame, cueFrames[0], totalFrames - 1, proofFrame],
      firstSeekSha256: sha(reference),
      repeatedSeekSha256: sha(revisited),
      beforeSha256: sha(baseline),
      afterSha256: sha(revised),
      video: { codec: video.codec_name, width: video.width, height: video.height, fps, frames: totalFrames },
      audio: { codec: sound.codec_name, sampleRate, cueFrames, decodedCuePeaks: audioPeaks },
      fullDecode: 'passed',
      chromePlayback: await verifyPlayback(page),
    };
    await fs.writeFile(path.join(__dirname, 'verification.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } finally {
    try {
      await browser?.close();
    } finally {
      await fs.rm(scratch, { force: true, recursive: true });
    }
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
