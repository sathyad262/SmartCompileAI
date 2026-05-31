const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (let file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      let original = content;
      
      content = content.replace(/text-9xl/g, 'text-6xl');
      content = content.replace(/text-8xl/g, 'text-6xl');
      content = content.replace(/text-7xl/g, 'text-6xl');
      
      // Fix potential recharts crash points
      content = content.replace(/fontSize: 64/g, "fontSize: 16");
      content = content.replace(/fontSize: 48/g, "fontSize: 16");
      content = content.replace(/fontSize: 32/g, "fontSize: 16");
      content = content.replace(/fontSize: 24/g, "fontSize: 14");
      
      if (original !== content) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDir('src/pages');
processDir('src/components');
