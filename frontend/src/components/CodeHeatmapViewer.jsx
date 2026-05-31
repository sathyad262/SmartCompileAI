import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Download, FileText, AlertTriangle, Zap, CheckCircle, Flame } from 'lucide-react';

export default function CodeHeatmapViewer({ code, filename, onClose }) {
  const [analyzedLines, setAnalyzedLines] = useState([]);
  const [stats, setStats] = useState({ green: 0, orange: 0, red: 0, blue: 0 });
  
  useEffect(() => {
    // Simulated AI Analysis Engine based on Regex Heuristics
    const lines = code.split('\n');
    let greenCount = 0, orangeCount = 0, redCount = 0, blueCount = 0;
    
    let loopDepth = 0;
    
    const analyzed = lines.map((line, index) => {
      let type = 'green';
      const trimmed = line.trim();
      
      // Depth Tracking for nested loops
      if (trimmed.includes('for(') || trimmed.includes('for ') || trimmed.includes('while(') || trimmed.includes('while ')) {
        loopDepth++;
      }
      if (trimmed === '}') {
        loopDepth = Math.max(0, loopDepth - 1);
      }
      
      // Classification logic
      if (trimmed.includes('TODO') || trimmed.includes('FIXME') || (trimmed.startsWith('int ') && !trimmed.includes('='))) {
        type = 'blue';
        blueCount++;
      } else if (loopDepth > 1 || trimmed.includes('malloc') || trimmed.includes('free') || trimmed.includes('new ') || trimmed.includes('alloc')) {
        type = 'red';
        redCount++;
      } else if (loopDepth === 1 || trimmed.startsWith('if') || trimmed.startsWith('else if') || trimmed.includes('switch') || (trimmed.includes('(') && trimmed.includes(')') && !trimmed.startsWith('#') && !trimmed.startsWith('//'))) {
        type = 'orange';
        orangeCount++;
      } else if (trimmed.length > 0) {
        type = 'green';
        greenCount++;
      } else {
        type = 'transparent'; // empty lines
      }
      
      return { content: line, type, lineNumber: index + 1 };
    });
    
    setAnalyzedLines(analyzed);
    setStats({ green: greenCount, orange: orangeCount, red: redCount, blue: blueCount });
  }, [code]);

  const complexityScore = stats.red * 3 + stats.orange * 1.5 + stats.green * 0.5;
  const complexityLevel = complexityScore > 100 ? "High" : complexityScore > 50 ? "Medium" : "Low";
  const expectedReduction = stats.red > 0 ? (stats.red * 1.2).toFixed(1) + "%" : "Minimal";

  const getBgColor = (type) => {
    switch(type) {
      case 'green': return 'bg-[#22C55E]/20 border-l-4 border-[#22C55E]';
      case 'orange': return 'bg-[#F59E0B]/20 border-l-4 border-[#F59E0B]';
      case 'red': return 'bg-[#EF4444]/20 border-l-4 border-[#EF4444]';
      case 'blue': return 'bg-[#3B82F6]/20 border-l-4 border-[#3B82F6]';
      default: return 'border-l-4 border-transparent';
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    alert('Code copied to clipboard!');
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportReport = () => {
    const reportContent = `AI Code Heatmap Report for ${filename}\n\nComplexity: ${complexityLevel}\nRed Lines (High Impact): ${stats.red}\nOrange Lines (Moderate Impact): ${stats.orange}\nGreen Lines (Low Impact): ${stats.green}\nBlue Lines (Warnings): ${stats.blue}\n\nExpected Optimization Reduction: ${expectedReduction}`;
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Heatmap_Report.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        className="fixed inset-0 z-[100] bg-[#030712]/95 backdrop-blur-xl flex flex-col w-screen h-screen overflow-hidden text-slate-300 font-sans"
      >
        {/* Header */}
        <div className="h-40 bg-[#0F172A] border-b border-white/10 flex items-center justify-between px-16 flex-shrink-0">
          <div>
            <h2 className="text-6xl font-bold text-white flex items-center tracking-tight">
              <Flame className="text-[#EF4444] mr-6" size={56} />
              AI Code Heatmap Viewer
            </h2>
            <p className="text-3xl text-slate-400 mt-4 font-mono">{filename}</p>
          </div>
          <div className="flex items-center space-x-8">
            <button onClick={copyCode} className="flex items-center bg-[#1E293B] hover:bg-[#334155] text-white px-8 py-4 rounded-xl text-2xl font-bold transition-colors border border-slate-600">
              <Copy size={32} className="mr-4" /> Copy Code
            </button>
            <button onClick={downloadCode} className="flex items-center bg-[#1E293B] hover:bg-[#334155] text-white px-8 py-4 rounded-xl text-2xl font-bold transition-colors border border-slate-600">
              <Download size={32} className="mr-4" /> Download Code
            </button>
            <button onClick={exportReport} className="flex items-center bg-[#4F46E5] hover:bg-[#4338CA] text-white px-8 py-4 rounded-xl text-2xl font-bold transition-colors shadow-xl border border-indigo-500/50">
              <FileText size={32} className="mr-4" /> Export Heatmap Report
            </button>
            <button onClick={onClose} className="p-4 bg-red-500/20 text-red-500 rounded-2xl hover:bg-red-500/40 transition-colors ml-8">
              <X size={48} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Main Code Editor View */}
          <div className="flex-1 overflow-y-auto bg-[#0A0F1C] p-8 custom-scrollbar">
            <pre className="font-mono text-2xl leading-[1.8]">
              {analyzedLines.map((line, i) => (
                <div key={i} className={`flex items-start ${getBgColor(line.type)} hover:brightness-125 transition-all`}>
                  <span className="w-20 text-right pr-6 text-slate-600 select-none flex-shrink-0">{line.lineNumber}</span>
                  <span className={`whitespace-pre-wrap break-all ${line.type === 'transparent' ? '' : 'text-white'}`}>
                    {line.content || ' '}
                  </span>
                </div>
              ))}
            </pre>
          </div>

          {/* Right Sidebar Dashboard */}
          <div className="w-[600px] bg-[#0F172A] border-l border-white/10 flex flex-col flex-shrink-0 overflow-y-auto custom-scrollbar p-12 space-y-12">
            
            {/* Legend */}
            <div>
              <h3 className="text-4xl font-bold text-white mb-8 border-b border-white/10 pb-4">Legend</h3>
              <div className="space-y-6">
                <div className="flex items-center text-3xl font-medium"><div className="w-8 h-8 rounded-full bg-[#22C55E] mr-6"></div> 🟢 Fast Compile</div>
                <div className="flex items-center text-3xl font-medium"><div className="w-8 h-8 rounded-full bg-[#F59E0B] mr-6"></div> 🟠 Moderate Compile</div>
                <div className="flex items-center text-3xl font-medium"><div className="w-8 h-8 rounded-full bg-[#EF4444] mr-6"></div> 🔴 Slow Compile</div>
                <div className="flex items-center text-3xl font-medium"><div className="w-8 h-8 rounded-full bg-[#3B82F6] mr-6"></div> 🔵 Warning / Optimization</div>
              </div>
            </div>

            {/* Summary Panel */}
            <div>
              <h3 className="text-4xl font-bold text-white mb-8 border-b border-white/10 pb-4">Summary Panel</h3>
              <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-[#1E293B] p-6 rounded-2xl border border-slate-700 flex flex-col items-center justify-center">
                  <p className="text-[#22C55E] text-5xl font-black mb-2">{stats.green}</p>
                  <p className="text-xl text-slate-400 uppercase font-bold text-center">Green Lines</p>
                </div>
                <div className="bg-[#1E293B] p-6 rounded-2xl border border-slate-700 flex flex-col items-center justify-center">
                  <p className="text-[#F59E0B] text-5xl font-black mb-2">{stats.orange}</p>
                  <p className="text-xl text-slate-400 uppercase font-bold text-center">Orange Lines</p>
                </div>
                <div className="bg-[#1E293B] p-6 rounded-2xl border border-slate-700 flex flex-col items-center justify-center">
                  <p className="text-[#EF4444] text-5xl font-black mb-2">{stats.red}</p>
                  <p className="text-xl text-slate-400 uppercase font-bold text-center">Red Lines</p>
                </div>
                <div className="bg-[#1E293B] p-6 rounded-2xl border border-slate-700 flex flex-col items-center justify-center">
                  <p className="text-[#3B82F6] text-5xl font-black mb-2">{stats.blue}</p>
                  <p className="text-xl text-slate-400 uppercase font-bold text-center">Blue Lines</p>
                </div>
              </div>
              <div className="bg-[#030712] p-8 rounded-2xl border border-slate-800 flex items-center justify-between">
                <span className="text-2xl text-slate-400 font-bold uppercase">Estimated Complexity</span>
                <span className={`text-4xl font-black ${complexityLevel === 'High' ? 'text-red-500' : complexityLevel === 'Medium' ? 'text-orange-500' : 'text-emerald-500'}`}>
                  {complexityLevel}
                </span>
              </div>
            </div>

            {/* Insights */}
            <div>
              <h3 className="text-4xl font-bold text-white mb-8 border-b border-white/10 pb-4">Insights</h3>
              <div className="space-y-8">
                <div className="bg-[#EF4444]/10 border border-[#EF4444]/30 p-8 rounded-2xl">
                  <div className="flex items-center text-[#EF4444] mb-4 text-2xl font-bold uppercase tracking-widest">
                    <AlertTriangle size={28} className="mr-4" /> Most Expensive Region
                  </div>
                  <p className="text-3xl text-white font-medium">
                    {stats.red > 0 ? "Nested loops and memory allocations detected. Refactoring required." : "No critical bottlenecks found."}
                  </p>
                </div>
                
                <div className="bg-[#3B82F6]/10 border border-[#3B82F6]/30 p-8 rounded-2xl">
                  <div className="flex items-center text-[#3B82F6] mb-4 text-2xl font-bold uppercase tracking-widest">
                    <Zap size={28} className="mr-4" /> Optimization Recommendation
                  </div>
                  <p className="text-3xl text-white font-medium">
                    {stats.blue > 0 ? "Remove unused variables and unreachable dead code." : (stats.red > 0 ? "Unroll loops to improve instruction caching." : "Code is well optimized.")}
                  </p>
                </div>
                
                <div className="bg-[#22C55E]/10 border border-[#22C55E]/30 p-8 rounded-2xl">
                  <div className="flex items-center text-[#22C55E] mb-4 text-2xl font-bold uppercase tracking-widest">
                    <CheckCircle size={28} className="mr-4" /> Expected Reduction
                  </div>
                  <p className="text-5xl text-white font-black">
                    {expectedReduction}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
