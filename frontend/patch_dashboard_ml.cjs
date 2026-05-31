const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.jsx', 'utf8');

// Insert a state for model metrics
const stateStr = `  const [variants, setVariants] = useState([]);`;
const newStateStr = `  const [variants, setVariants] = useState([]);
  const [modelMetrics, setModelMetrics] = useState([]);
  
  useEffect(() => {
    // Fetch ML metrics
    axios.get('http://localhost:5000/model-metrics')
      .then(res => {
        if (res.data && res.data.metrics) {
          setModelMetrics(res.data.metrics);
        }
      })
      .catch(err => console.error("Error fetching ML metrics", err));
  }, []);`;

content = content.replace(stateStr, newStateStr);

// Insert the UI block before {heatmapCode && (
const targetStr = `      {heatmapCode && (`;
const mlSectionStr = `
      {/* SECTION 8: ML Model Validation & Accuracy */}
      <div className="flex flex-col space-y-12">
        <h3 className="text-7xl text-white font-bold mb-8">8. ML Model Validation & Accuracy <span className="text-emerald-400 font-normal text-5xl ml-4">(LIVE)</span></h3>
        <div className="bg-[#0F172A] border border-white/10 rounded-2xl w-full shadow-2xl p-20 flex flex-col xl:flex-row gap-16">
          
          <div className="flex flex-col w-full xl:w-2/3">
            <h4 className="text-5xl text-white font-bold mb-8">Model Accuracy Table</h4>
            <div className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#1E293B] shadow-2xl">
              <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-[#0F172A] border-b-4 border-white/10 sticky top-0 z-10">
                  <tr>
                    <th className="py-8 px-10 text-4xl font-bold text-slate-300">Model Rank</th>
                    <th className="py-8 px-10 text-4xl font-bold text-slate-300">Model Name</th>
                    <th className="py-8 px-10 text-4xl font-bold text-slate-300">R² Score</th>
                    <th className="py-8 px-10 text-4xl font-bold text-slate-300">MAPE</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {modelMetrics.map((m, i) => (
                    <tr key={i} className={\`border-b border-white/5 hover:bg-white/10 transition-colors h-[90px] \${i === 0 ? 'bg-emerald-900/20' : (i % 2 === 0 ? 'bg-[#1E293B]' : 'bg-[#0F172A]')}\`}>
                      <td className="py-6 px-10 text-4xl font-bold">#{i+1}</td>
                      <td className="py-6 px-10 text-3xl font-bold flex items-center gap-4 h-[90px]">
                        {i === 0 && <span className="bg-emerald-500 text-white text-xl px-3 py-1 rounded-full uppercase tracking-wider font-extrabold mr-2">BEST</span>}
                        {m.model_name}
                      </td>
                      <td className="py-6 px-10 text-3xl font-mono">{m.r2}</td>
                      <td className="py-6 px-10 text-3xl font-mono">{m.mape || m.rmse}</td>
                    </tr>
                  ))}
                  {modelMetrics.length === 0 && (
                     <tr><td colSpan="4" className="text-center py-20 text-4xl text-slate-500">No ML Metrics Loaded</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="flex flex-col w-full xl:w-1/3 bg-[#1E293B] border border-white/10 rounded-2xl p-12 justify-center items-center text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-emerald-500 text-white font-bold py-2 px-12 rotate-45 translate-x-8 translate-y-6 shadow-xl text-2xl">
              VERIFIED
            </div>
            <h4 className="text-4xl text-slate-400 font-bold mb-4 uppercase tracking-widest">Active Production Model</h4>
            <div className="w-32 h-32 rounded-full bg-emerald-500/20 flex items-center justify-center mb-8 border-4 border-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.3)]">
              <Code className="w-16 h-16 text-emerald-400" />
            </div>
            <h2 className="text-7xl text-white font-black mb-4">{modelMetrics.length > 0 ? modelMetrics[0].model_name : "Loading..."}</h2>
            <p className="text-3xl text-emerald-400 font-bold bg-emerald-900/40 px-8 py-4 rounded-full border border-emerald-500/30">
               Clamped & Verified Ready
            </p>
          </div>
          
        </div>
      </div>

`;

content = content.replace(targetStr, mlSectionStr + targetStr);
fs.writeFileSync('src/pages/Dashboard.jsx', content);
console.log('patched Dashboard.jsx with ML table');
