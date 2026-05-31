const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.jsx', 'utf8');

// 1. KPI Cards
content = content.replace(/text-8xl font-black/g, 'text-5xl font-black');
content = content.replace(/text-7xl font-black/g, 'text-5xl font-black');
content = content.replace(/text-6xl font-black text-white truncate max-w-\[280px\]/g, 'text-5xl font-black text-white truncate max-w-[280px]');
content = content.replace(/text-3xl font-bold text-(blue|emerald|purple|orange)-400/g, 'text-xl font-bold text-$1-400');
content = content.replace(/text-2xl text-(slate|orange|emerald)-(300|400) mt-4 uppercase font-bold/g, 'text-xl text-$1-$2 mt-4 uppercase font-bold');

// 2. Section Titles
content = content.replace(/text-5xl text-white font-bold mb-8/g, 'text-3xl text-white font-bold mb-8');

// 3. Tables
content = content.replace(/py-10 px-12 font-bold text-3xl/g, 'py-14 px-12 font-bold text-xl');
content = content.replace(/font-mono text-2xl/g, 'font-mono text-lg');
content = content.replace(/text-white font-bold text-2xl/g, 'text-white font-bold text-lg');
content = content.replace(/py-10 px-12 text-2xl/g, 'py-14 px-12 text-lg');
content = content.replace(/px-6 py-3 rounded-xl text-2xl/g, 'px-8 py-4 rounded-xl text-lg');

content = content.replace(/py-8 px-10 font-bold text-3xl/g, 'py-12 px-10 font-bold text-xl');
content = content.replace(/py-8 px-10 text-2xl/g, 'py-12 px-10 text-lg');
content = content.replace(/font-bold text-2xl/g, 'font-bold text-lg');

// 4. Card Heights
content = content.replace(/h-\[300px\]/g, 'h-[360px]');
content = content.replace(/h-\[800px\]/g, 'h-[960px]');
content = content.replace(/min-h-\[650px\]/g, 'min-h-[780px]');

// 5. Padding
content = content.replace(/p-16/g, 'p-20');
content = content.replace(/p-24/g, 'p-32');

// 6. Recommendation Engine
content = content.replace(/text-4xl font-bold uppercase tracking-widest/g, 'text-xl font-bold uppercase tracking-widest');
content = content.replace(/text-7xl font-black text-white/g, 'text-5xl font-black text-white');
content = content.replace(/text-3xl text-slate-400 max-w-3xl leading-relaxed font-semibold/g, 'text-xl text-slate-400 max-w-3xl leading-relaxed font-semibold');
content = content.replace(/text-3xl text-slate-300 font-semibold/g, 'text-xl text-slate-300 font-semibold');
content = content.replace(/text-4xl border border-emerald-400\/30/g, 'text-xl border border-emerald-400/30');

// 7. Charts
content = content.replace(/fontSize: 32/g, 'fontSize: 64');
content = content.replace(/fontSize: '32px'/g, 'fontSize: 64');
content = content.replace(/fontSize: '24px'/g, 'fontSize: 20');

// 8. Pie Chart breakdown values
content = content.replace(/text-2xl xl:text-3xl/g, 'text-lg xl:text-xl');
content = content.replace(/text-3xl xl:text-4xl/g, 'text-xl xl:text-2xl');
content = content.replace(/text-4xl ml-4/g, 'text-xl ml-4');
content = content.replace(/text-5xl font-black text-white truncate/g, 'text-5xl font-black text-white truncate');

// Recharts Tooltip Customization
content = content.replace(/fontSize: '24px'/g, "fontSize: '20px'");

fs.writeFileSync('src/pages/Dashboard.jsx', content);
console.log('Dashboard.jsx updated');
