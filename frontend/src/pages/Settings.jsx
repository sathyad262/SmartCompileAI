import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Server, Database, Activity, CheckCircle, XCircle, Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  const [health, setHealth] = useState(null);

  const [reports, setReports] = useState(null);

  useEffect(() => {
    axios.get('http://localhost:5000/health')
      .then(res => setHealth(res.data))
      .catch(err => setHealth({ status: 'offline' }));
      
    axios.get('http://localhost:5000/reports')
      .then(res => setReports(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <h1 className="text-5xl font-bold text-white mb-10">Platform Settings</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="bg-[#151C2C] border border-[#1E293B] rounded-2xl shadow-2xl p-12">
          <h2 className="text-4xl font-bold text-white flex items-center mb-10">
            <Activity className="mr-4 text-[#00A3FF]" size={40} /> System Health
          </h2>
          
          <div className="space-y-8">
            <div className="flex justify-between items-center py-6 border-b border-[#1E293B]">
              <span className="text-3xl text-slate-400 font-medium">API Connection</span>
              <span className={`px-6 py-2 rounded-full text-4xl font-bold border ${health?.status === 'ok' ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                {health?.status === 'ok' ? 'Connected' : 'Offline'}
              </span>
            </div>
            <div className="flex justify-between items-center py-6 border-b border-[#1E293B]">
              <span className="text-3xl text-slate-400 font-medium">Database Engine</span>
              <span className="text-4xl text-slate-300 font-semibold flex items-center"><Database size={32} className="mr-4 text-slate-500" /> SQLite 3 ({reports?.summary?.total_files || 0} Records)</span>
            </div>
            <div className="flex justify-between items-center py-6 border-b border-[#1E293B]">
              <span className="text-3xl text-slate-400 font-medium">LLVM Version</span>
              <span className="text-4xl text-slate-300 font-semibold font-mono bg-[#0A0F1C] px-4 py-2 rounded-xl">v14.0.0</span>
            </div>
          </div>
        </div>

        <div className="bg-[#151C2C] border border-[#1E293B] rounded-2xl shadow-2xl p-12">
          <h1 className="text-4xl font-bold text-white mb-10 flex items-center">
        <SettingsIcon className="mr-4 text-[#00A3FF]" size={40} />
        System Settings
      </h1>
          
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-slate-300">Dark Mode</p>
                <p className="text-2xl text-slate-500 mt-2">Enable dark theme across the dashboard</p>
              </div>
              <div className="w-24 h-12 bg-[#00A3FF] rounded-full relative cursor-pointer">
                <div className="w-10 h-10 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-8 border-t border-[#1E293B]">
              <div>
                <p className="text-3xl font-bold text-slate-300">Auto-Analyze</p>
                <p className="text-2xl text-slate-500 mt-2">Run predictions automatically on upload</p>
              </div>
              <div className="w-24 h-12 bg-[#00A3FF] rounded-full relative cursor-pointer">
                <div className="w-10 h-10 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
