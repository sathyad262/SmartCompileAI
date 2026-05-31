import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, ChevronLeft, ChevronRight, Clock, FileCode, History as HistoryIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function History() {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/history?limit=100');
      setHistory(res.data.history || []);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const filteredHistory = history.filter(item => 
    item.filename.toLowerCase().includes(search.toLowerCase())
  );
  
  const paginatedHistory = filteredHistory.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <div className="flex items-center justify-between">
        <h1 className="text-5xl font-bold text-white mb-8 flex items-center">
          <HistoryIcon className="mr-6 text-[#00A3FF]" size={48} />
          Analysis History
        </h1>
        <div className="flex space-x-8">
          <div className="relative">
            <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-slate-400" size={32} />
            <input 
              type="text" 
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-20 pr-8 py-6 border border-[#1E293B] rounded-2xl text-2xl focus:outline-none focus:ring-2 focus:ring-[#00A3FF] bg-[#0A0F1C] text-white w-[500px] shadow-sm"
            />
          </div>
          <button className="flex items-center space-x-4 bg-[#151C2C] border border-[#1E293B] px-8 py-6 rounded-2xl text-slate-400 hover:text-[#00A3FF] hover:border-[#00A3FF]/50 transition-colors text-2xl shadow-sm font-medium">
            <Filter size={32} />
            <span>Filter</span>
          </button>
        </div>
      </div>

      <div className="bg-[#151C2C] border border-[#1E293B] rounded-2xl shadow-2xl overflow-hidden">
        <div className="overflow-x-auto p-16">
          <table className="w-full text-left text-base whitespace-nowrap">
            <thead>
              <tr className="text-3xl font-bold text-slate-400 border-b-2 border-[#1E293B] uppercase tracking-wider h-24">
                <th className="pb-8 pr-8">ID</th>
                <th className="pb-8 px-8">Filename</th>
                <th className="pb-8 px-8">Predicted Time</th>
                <th className="pb-8 px-8">Complexity Score</th>
                <th className="pb-8 px-8">Timestamp</th>
                <th className="pb-8 pl-8 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-slate-300 font-medium divide-y divide-[#1E293B]">
              {paginatedHistory.length > 0 ? paginatedHistory.map((item, idx) => (
                <motion.tr 
                  key={item.id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-[#0A0F1C]/50 transition-colors h-24"
                >
                  <td className="px-8 py-8 text-2xl font-semibold text-slate-300 flex items-center space-x-6">
                    <FileCode size={32} className="text-[#00A3FF]" />
                    <span>{item.filename}</span>
                  </td>
                  <td className="px-8 py-8 text-2xl text-slate-400 font-medium">{item.features?.instructions || 0}</td>
                  <td className="px-8 py-8 text-2xl text-slate-400 font-medium">{item.features?.branches || 0}</td>
                  <td className="px-8 py-8 text-2xl text-slate-400 font-medium">{item.features?.comparisons || 0}</td>
                  <td className="px-8 py-8 text-2xl text-slate-400 font-medium">{item.features?.functions || 0}</td>
                  <td className="px-8 py-8 text-2xl text-[#00A3FF] font-bold">
                    {item.predicted_time ? item.predicted_time.toFixed(4) : '-'} s
                  </td>
                  <td className="px-8 py-8 text-2xl">
                    <span className="bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20 px-6 py-2 rounded-full text-xl font-bold">Completed</span>
                  </td>
                  <td className="px-8 py-8 text-2xl flex items-center space-x-4 text-slate-500 font-medium justify-end">
                    <Clock size={24} className="text-slate-600" />
                    <span>{new Date(item.created_at).toLocaleString()}</span>
                  </td>
                </motion.tr>
              )) : (
                <tr>
                  <td colSpan="8" className="px-8 py-20 text-center text-slate-500 text-3xl">
                    No history records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="px-12 py-8 flex items-center justify-between border-t border-gray-200 bg-gray-50/50">
          <span className="text-2xl text-gray-500 font-medium">Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, filteredHistory.length)} of {filteredHistory.length}</span>
          <div className="flex space-x-4">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-4 rounded-xl border border-gray-200 bg-white text-slate-500 hover:text-blue-600 disabled:opacity-50 transition-colors shadow-sm"
            >
              <ChevronLeft size={32} />
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || totalPages === 0}
              className="p-4 rounded-xl border border-gray-200 bg-white text-slate-500 hover:text-blue-600 disabled:opacity-50 transition-colors shadow-sm"
            >
              <ChevronRight size={32} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
