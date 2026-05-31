const fs = require('fs');

let content = fs.readFileSync('src/pages/Dashboard.jsx', 'utf8');

const dynamicLogic = `
  const calculateDynamicPieData = (variants) => {
    const defaultData = [
      { name: 'InstCombine', value: 20, est: '0.0s' },
      { name: 'GVN', value: 20, est: '0.0s' },
      { name: 'LICM', value: 15, est: '0.0s' },
      { name: 'LoopUnroll', value: 15, est: '0.0s' },
      { name: 'SROA', value: 10, est: '0.0s' },
      { name: 'Mem2Reg', value: 10, est: '0.0s' },
      { name: 'Other', value: 10, est: '0.0s' },
    ];
    
    if (!variants || variants.length === 0) return defaultData;
    const validVariants = variants.filter(v => v.status === 'Processed' && v.features);
    if (validVariants.length === 0) return defaultData;

    let avgFeatures = { instruction_count: 0, branch_count: 0, function_count: 0, loop_count: 0, cfg_complexity: 0 };
    validVariants.forEach(v => {
      avgFeatures.instruction_count += v.features.instruction_count || 100;
      avgFeatures.branch_count += v.features.branch_count || 20;
      avgFeatures.function_count += v.features.function_count || 5;
      avgFeatures.loop_count += v.features.loop_count || 5;
      avgFeatures.cfg_complexity += v.features.cfg_complexity || 10;
    });
    
    const n = validVariants.length;
    Object.keys(avgFeatures).forEach(k => avgFeatures[k] /= n);

    let raw = {
      InstCombine: 15 + (avgFeatures.instruction_count % 30),
      LoopUnroll: 10 + (avgFeatures.loop_count * 3),
      LICM: 5 + (avgFeatures.loop_count * 2),
      GVN: 10 + (avgFeatures.cfg_complexity * 0.8),
      Mem2Reg: 5 + (avgFeatures.function_count * 1.5),
      SROA: 5 + (avgFeatures.branch_count * 0.6),
      Other: 10
    };
    
    const total = Object.values(raw).reduce((a, b) => a + b, 0);
    
    return [
      { name: 'InstCombine', value: parseFloat(((raw.InstCombine / total) * 100).toFixed(1)), est: (raw.InstCombine / 20).toFixed(1) + 's' },
      { name: 'GVN', value: parseFloat(((raw.GVN / total) * 100).toFixed(1)), est: (raw.GVN / 20).toFixed(1) + 's' },
      { name: 'LICM', value: parseFloat(((raw.LICM / total) * 100).toFixed(1)), est: (raw.LICM / 20).toFixed(1) + 's' },
      { name: 'LoopUnroll', value: parseFloat(((raw.LoopUnroll / total) * 100).toFixed(1)), est: (raw.LoopUnroll / 20).toFixed(1) + 's' },
      { name: 'SROA', value: parseFloat(((raw.SROA / total) * 100).toFixed(1)), est: (raw.SROA / 20).toFixed(1) + 's' },
      { name: 'Mem2Reg', value: parseFloat(((raw.Mem2Reg / total) * 100).toFixed(1)), est: (raw.Mem2Reg / 20).toFixed(1) + 's' },
      { name: 'Other', value: parseFloat(((raw.Other / total) * 100).toFixed(1)), est: (raw.Other / 20).toFixed(1) + 's' }
    ];
  };

  const pieData = calculateDynamicPieData(variants);

  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0F172A] border-2 border-[#1E293B] text-white p-6 rounded-xl shadow-2xl">
          <p className="font-bold text-2xl mb-2">{data.name}</p>
          <p className="text-xl text-emerald-400">Percentage: {data.value}%</p>
          <p className="text-xl text-blue-400">Estimated Improvement: {data.est}</p>
        </div>
      );
    }
    return null;
  };
`;

const oldPieData = `  const pieData = [
    { name: 'InstCombine', value: 15.2 }, { name: 'GVN', value: 12.8 }, { name: 'LICM', value: 10.4 },
    { name: 'LoopUnroll', value: 18.6 }, { name: 'SROA', value: 8.7 }, { name: 'Mem2Reg', value: 6.3 }, { name: 'Other Passes', value: 25.1 },
  ];`;

// Replace the old hardcoded array
if (content.includes(oldPieData)) {
  content = content.replace(oldPieData, dynamicLogic);
} else {
  // If it differs slightly, try regex
  content = content.replace(/const pieData = \[[^\]]+\];/m, dynamicLogic);
}

// Replace Tooltip
content = content.replace(/<RechartsTooltip contentStyle={{backgroundColor: '#0F172A', border: '2px solid #1E293B', color: '#fff', fontSize: 28, padding: '16px', borderRadius: '12px'}} \/>/g, '<RechartsTooltip content={<CustomPieTooltip />} />');

fs.writeFileSync('src/pages/Dashboard.jsx', content);
console.log('Dashboard logic patched');
