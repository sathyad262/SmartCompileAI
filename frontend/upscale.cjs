const fs = require('fs');

const scaleMap = {
  'text-xs': 'text-xl',
  'text-sm': 'text-2xl',
  'text-base': 'text-3xl',
  'text-lg': 'text-4xl',
  'text-xl': 'text-5xl',
  'text-2xl': 'text-6xl',
  'text-3xl': 'text-7xl',
  'text-4xl': 'text-8xl',
  'text-5xl': 'text-9xl',
  'text-6xl': 'text-9xl',
  'text-7xl': 'text-9xl',
  'text-8xl': 'text-9xl'
};

let content = fs.readFileSync('src/pages/Dashboard.jsx', 'utf8');

// Replace text sizes safely by matching word boundaries
content = content.replace(/\btext-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl)\b/g, (match) => {
  return scaleMap[match] || match;
});

// Also upscale Recharts inline fontSize
content = content.replace(/fontSize: (\d+)/g, (match, size) => {
  return `fontSize: ${parseInt(size) * 2}`;
});
content = content.replace(/fontSize="(\d+)"/g, (match, size) => {
  return `fontSize="${parseInt(size) * 2}"`;
});
content = content.replace(/fontSize: '(\d+)px'/g, (match, size) => {
  return `fontSize: '${parseInt(size) * 2}px'`;
});

fs.writeFileSync('src/pages/Dashboard.jsx', content);
console.log('Dashboard upscaled by 100%');
