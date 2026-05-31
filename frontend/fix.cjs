const fs = require('fs');

const files = [
  'src/components/Sidebar.jsx',
  'src/components/Layout.jsx',
  'src/pages/Dashboard.jsx'
];

for (let file of files) {
  let content = fs.readFileSync(file, 'utf8');

  // Fix all dangerous React styles that might crash
  // If there's any broken Recharts props:
  content = content.replace(/fontSize: 64/g, "fontSize: 16");
  content = content.replace(/fontSize: 20/g, "fontSize: 14");
  content = content.replace(/fontSize="[0-9]+"/g, 'fontSize="14"');
  
  // Downscale giant text
  content = content.replace(/text-9xl/g, 'text-6xl');
  content = content.replace(/text-8xl/g, 'text-6xl');
  content = content.replace(/text-7xl/g, 'text-6xl');

  // Specific rules
  if (file.includes('Layout.jsx')) {
    // Title -> text-5xl
    content = content.replace(/text-6xl font-bold/g, 'text-5xl font-bold');
  }

  if (file.includes('Sidebar.jsx')) {
    // Sidebar Items -> text-lg
    content = content.replace(/text-2xl font-medium tracking-wide/g, 'text-lg font-medium tracking-wide');
    content = content.replace(/text-2xl font-bold text-slate-500/g, 'text-lg font-bold text-slate-500');
    // Keep Project Name text-4xl or change to text-3xl
  }

  if (file.includes('Dashboard.jsx')) {
    // Card Values -> text-4xl
    content = content.replace(/text-5xl font-black text-white/g, 'text-4xl font-black text-white');
    // Section Titles -> text-3xl (already text-3xl)
    // Table Headers -> text-xl (already text-xl)
    // Table Rows -> text-lg (already text-lg)
    // Variant Recommendation -> text-5xl to text-4xl
    content = content.replace(/text-6xl font-black text-white truncate/g, 'text-4xl font-black text-white truncate');
  }

  fs.writeFileSync(file, content);
  console.log(`Updated ${file}`);
}
