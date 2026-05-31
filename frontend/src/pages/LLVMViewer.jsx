import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Code, Check } from 'lucide-react';
import axios from 'axios';

export default function LLVMViewer() {
  const [irCode, setIrCode] = useState('');
  const [filename, setFilename] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedFilename = localStorage.getItem('ir_filename');
    if (storedFilename) {
      setFilename(storedFilename);
      fetchIR(storedFilename);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchIR = async (fname) => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/llvm/${fname}`);
      setIrCode(res.data.ir_content);
    } catch (err) {
      console.error('Error fetching IR:', err);
      setError("Failed to fetch LLVM IR. The file might have been deleted.");
      setIrCode("");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(irCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!irCode) return;
    const blob = new Blob([irCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'generated.ll';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h1 className="text-3xl font-bold text-white">LLVM IR Explorer</h1>
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl font-medium">
          {error}
        </div>
      )}

      {!filename ? (
        <div className="bg-[#151C2C] border border-[#1E293B] rounded-xl p-12 flex flex-col items-center justify-center text-center shadow-xl">
          <Code size={48} className="text-[#00A3FF] mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-white mb-2">No LLVM IR Available</h2>
          <p className="text-slate-400 max-w-md">Upload a C/C++ file on the dashboard first to generate and view its Intermediate Representation.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-[#151C2C] border border-[#1E293B] rounded-xl p-4 flex items-center justify-between shadow-xl">
            <div>
              <p className="text-sm text-slate-400 font-medium">Current Source</p>
              <p className="text-white font-bold">{filename.replace('.ll', '')}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-400 font-medium">Generated IR</p>
              <p className="text-[#00A3FF] font-bold">{filename}</p>
            </div>
          </div>
          
          <div className="bg-[#0A0F1C] rounded-xl shadow-xl border border-[#1E293B] overflow-hidden flex flex-col h-[600px]">
            <div className="bg-[#151C2C] px-4 py-3 flex items-center justify-between border-b border-[#1E293B]">
              <div className="flex items-center space-x-2">
                <Code size={16} className="text-[#00A3FF]" />
                <span className="text-slate-300 font-mono text-sm">{filename}</span>
              </div>
              <div className="flex space-x-2">
                <button 
                  onClick={handleCopy}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#0A0F1C] hover:bg-[#1E293B] text-slate-300 rounded-md text-xs font-bold transition-colors border border-[#1E293B]"
                >
                  {copied ? <Check size={14} className="text-[#10B981]" /> : <Copy size={14} />}
                  <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                </button>
                <button 
                  onClick={handleDownload}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#00A3FF] hover:bg-[#0088FF] text-white rounded-md text-xs font-bold transition-colors shadow-sm"
                >
                  <Download size={14} />
                  <span>Download .ll</span>
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto p-4 bg-[#0A0F1C]">
              {loading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#00A3FF]"></div>
                </div>
              ) : (
                <pre className="text-slate-300 font-mono text-[13px] leading-relaxed">
                  <code>{irCode}</code>
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
