const videoSettings = {
  fps: 30,
  seconds: 4,
  cueFrames: [18, 60, 96],
  accent: '#aeeed3',
};

if (typeof module === 'object') module.exports = videoSettings;
else globalThis.videoSettings = videoSettings;
