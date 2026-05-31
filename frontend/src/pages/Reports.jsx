import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { FileText } from 'lucide-react';

export default function Reports() {
  const [downloading, setDownloading] = useState(false);

  const exportCSV = async () => {
    setDownloading(true);
    try {
      const res = await axios.get('http://localhost:5000/history?limit=1000');
      const history = res.data.history || [];
      if (history.length === 0) {
        alert("No data available to export.");
        return;
      }
      
      const headers = ['ID', 'Filename', 'Instructions', 'Branches', 'Loops', 'Functions', 'Comparisons', 'Predicted Time (s)', 'Created At'];
      const rows = history.map(h => [
        h.id,
        h.filename,
        h.features?.instructions || 0,
        h.features?.branches || 0,
        h.features?.loops || 0,
        h.features?.functions || 0,
        h.features?.comparisons || 0,
        h.predicted_time || 0,
        h.created_at || ''
      ]);
      
      const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'smartcompile_reports.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export CSV:", err);
      alert("Error exporting CSV.");
    } finally {
      setDownloading(false);
    }
  };

  const exportPDF = () => {
    window.print();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <h1 className="text-5xl font-bold text-white mb-10 flex items-center">
        <FileText className="mr-6 text-[#00A3FF]" size={48} />
        Compilation Reports
      </h1>
      <div className="bg-[#151C2C] border border-[#1E293B] rounded-2xl shadow-2xl p-16 print:shadow-none print:border-none print:bg-white print:text-black">
        <p className="text-2xl text-slate-400 mb-10 print:hidden leading-relaxed">
          Export analytics, historical compile-time predictions, and <strong className="text-[#00A3FF]">AI Compiler Advisor</strong> recommendations for external analysis.
        </p>
        <div className="flex space-x-8 print:hidden">
          <button onClick={exportCSV} disabled={downloading} className="bg-[#00A3FF] hover:bg-[#0088FF] text-white px-12 py-6 rounded-2xl transition-all shadow-[0_0_20px_rgba(0,163,255,0.4)] font-bold text-3xl disabled:opacity-50">
            {downloading ? "Preparing CSV..." : "Export CSV"}
          </button>
          <button onClick={exportPDF} className="bg-[#0A0F1C] hover:bg-[#1E293B] border border-[#1E293B] text-slate-300 px-12 py-6 rounded-2xl transition-all font-bold text-3xl shadow-sm">
            Export PDF Report
          </button>
        </div>
        
        {/* Printable section that only shows on print */}
        <div className="hidden print:block mt-16">
          <h2 className="text-4xl font-bold mb-6 text-black">SmartCompileAI Summary Report</h2>
          <p className="text-2xl text-gray-500 mb-4">Generated on {new Date().toLocaleString()}</p>
          <p className="text-2xl text-gray-800">This document represents the static PDF output of the SmartCompileAI reporting module.</p>
        </div>
      </div>
    </motion.div>
  );
}
