const fs = require('fs');
const path = require('path');

const filesToProcess = [
  'src/pages/Dashboard.jsx',
  'src/components/Sidebar.jsx',
  'src/components/Layout.jsx'
];

function decreaseTextClasses(content) {
  // We need to carefully replace sizes downwards.
  // We replace larger sizes first so we don't double replace (e.g. 9xl -> 8xl -> 7xl...)
  // To avoid this, we use a single regex with a replacement function.
  
  const sizeMap = {
    'text-9xl': 'text-8xl',
    'text-8xl': 'text-7xl',
    'text-7xl': 'text-6xl',
    'text-6xl': 'text-5xl',
    'text-5xl': 'text-4xl',
    'text-4xl': 'text-3xl',
    'text-3xl': 'text-2xl',
    'text-2xl': 'text-xl',
    'text-xl': 'text-lg',
    'text-lg': 'text-base',
    'text-base': 'text-sm'
  };

  return content.replace(/text-(9xl|8xl|7xl|6xl|5xl|4xl|3xl|2xl|xl|lg|base)\b/g, (match) => {
    return sizeMap[match] || match;
  });
}

for (const file of filesToProcess) {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    const newContent = decreaseTextClasses(content);
    if (content !== newContent) {
      fs.writeFileSync(filePath, newContent);
      console.log(`Decreased text size in ${file}`);
    } else {
      console.log(`No changes made to ${file}`);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
}
