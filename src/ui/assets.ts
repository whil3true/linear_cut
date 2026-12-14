// Render text only until a separately reviewed raster integration.
export const slots = {
  favicon: { file: 'favicon.png', width: 16, height: 16, text: '' },
  mark: { file: 'liner-mark.png', width: 26, height: 30, text: '///' },
  day: { file: 'theme-day.png', width: 20, height: 20, text: '☀︎' },
  night: { file: 'theme-night.png', width: 20, height: 20, text: '☾' },
  help: { file: 'help.png', width: 18, height: 18, text: '?' },
  verified: { file: 'verified.png', width: 16, height: 16, text: 'ОК' },
  purchase: { file: 'purchase.png', width: 28, height: 24, text: '' },
  remainder: { file: 'remainder.png', width: 28, height: 24, text: '' },
} as const;
