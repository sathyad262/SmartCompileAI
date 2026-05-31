const fs = require('fs');
const path = require('path');

const filesToProcess = [
  'src/pages/Dashboard.jsx',
  'src/components/Sidebar.jsx',
  'src/components/Layout.jsx'
];

function increaseTextClasses(content) {
  // We need to carefully replace sizes upwards.
  // We replace smaller sizes first so we don't double replace (e.g. sm -> base -> lg...)
  
  const sizeMap = {
    'text-sm': 'text-base',
    'text-base': 'text-lg',
    'text-lg': 'text-xl',
    'text-xl': 'text-2xl',
    'text-2xl': 'text-3xl',
    'text-3xl': 'text-4xl',
    'text-4xl': 'text-5xl',
    'text-5xl': 'text-6xl',
    'text-6xl': 'text-7xl',
    'text-7xl': 'text-8xl',
    'text-8xl': 'text-9xl'
  };

  return content.replace(/text-(sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl)\b/g, (match) => {
    return sizeMap[match] || match;
  });
}

for (const file of filesToProcess) {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    const newContent = increaseTextClasses(content);
    if (content !== newContent) {
      fs.writeFileSync(filePath, newContent);
      console.log(`Increased text size in ${file}`);
    } else {
      console.log(`No changes made to ${file}`);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
}
