import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, FileCode, Zap, Scale, History, FileText, Settings, HelpCircle, Activity } from 'lucide-react';

const analysisItems = [
  { name: 'Upload Variants', path: '/', icon: UploadCloud },
  { name: 'IR Analysis', path: '/ir-analysis', icon: FileCode },
  { name: 'Feature Extraction', path: '/feature-extraction', icon: Zap },
  { name: 'ML Prediction', path: '/ml-prediction', icon: Activity },
  { name: 'Comparison', path: '/comparison', icon: Scale },
];

const historyItems = [
  { name: 'Previous Runs', path: '/history', icon: History },
  { name: 'Reports', path: '/reports', icon: FileText },
];

const settingsItems = [
  { name: 'Settings', path: '/settings', icon: Settings },
  { name: 'Help', path: '/help', icon: HelpCircle },
];

export default function Sidebar() {
  return (
    <div className="w-[660px] min-w-[660px] h-screen bg-[#030712] border-r border-white/10 flex flex-col z-50 text-slate-300 flex-shrink-0">
      
      {/* Brand */}
      <div className="p-20 mb-10 mt-12 text-center border-b border-white/10 pb-20">
        <div className="flex justify-center mb-12">
          <div className="relative w-40 h-40 text-[#3B82F6]">
             <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 5 L90 27 L90 73 L50 95 L10 73 L10 27 Z" stroke="currentColor" strokeWidth="6" />
                <path d="M50 25 L70 35 L70 65 L50 75 L30 65 L30 35 Z" stroke="#60A5FA" strokeWidth="2" />
                <path d="M30 65 L70 35 M30 35 L70 65 M50 25 L50 75" stroke="#60A5FA" strokeWidth="1" strokeDasharray="2 2" />
             </svg>
          </div>
        </div>
        <h1 className="text-7xl font-extrabold text-white tracking-tight flex items-center justify-center leading-[1.4] mb-12">
          SmartCompileAI
        </h1>
        <p className="text-5xl text-slate-500 uppercase tracking-widest font-bold mt-8">
          CODE ANALYZER
        </p>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-16 py-16 space-y-24">
        
        {/* Analysis Section */}
        <div>
          <p className="px-10 text-4xl font-bold text-slate-500 uppercase tracking-[0.15em] mb-16 mt-6">Analysis</p>
          <nav className="space-y-10">
            {analysisItems.map((item) => (
              <NavLink key={item.name} to={item.path} className={({ isActive }) =>
                  `flex items-center space-x-10 px-10 py-6 rounded-3xl transition-all duration-200 min-h-[100px] ${
                    isActive ? 'bg-[#4F46E5] text-white shadow-2xl border border-indigo-500/50' : 'hover:bg-slate-800/50 hover:text-white border border-transparent'
                  }`
                }>
                <item.icon size={60} className="flex-shrink-0" />
                <span className="text-4xl font-medium tracking-wide">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* History Section */}
        <div>
          <p className="px-10 text-4xl font-bold text-slate-500 uppercase tracking-[0.15em] mb-16 mt-16">History</p>
          <nav className="space-y-10">
            {historyItems.map((item) => (
              <NavLink key={item.name} to={item.path} className={({ isActive }) =>
                  `flex items-center space-x-10 px-10 py-6 rounded-3xl transition-all duration-200 min-h-[100px] ${
                    isActive ? 'bg-[#4F46E5] text-white shadow-2xl border border-indigo-500/50' : 'hover:bg-slate-800/50 hover:text-white border border-transparent'
                  }`
                }>
                <item.icon size={60} className="flex-shrink-0" />
                <span className="text-4xl font-medium tracking-wide">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Settings Section */}
        <div>
          <p className="px-10 text-4xl font-bold text-slate-500 uppercase tracking-[0.15em] mb-16 mt-16">Settings</p>
          <nav className="space-y-10">
            {settingsItems.map((item) => (
              <NavLink key={item.name} to={item.path} className={({ isActive }) =>
                  `flex items-center space-x-10 px-10 py-6 rounded-3xl transition-all duration-200 min-h-[100px] ${
                    isActive ? 'bg-[#4F46E5] text-white shadow-2xl border border-indigo-500/50' : 'hover:bg-slate-800/50 hover:text-white border border-transparent'
                  }`
                }>
                <item.icon size={60} className="flex-shrink-0" />
                <span className="text-4xl font-medium tracking-wide">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

      </div>

      {/* About Block */}
      <div className="p-10 border-t border-white/10 bg-[#050B1F] min-h-[360px] flex flex-col justify-center">
        <h4 className="text-white text-4xl font-bold mb-8">About SmartCompileAI</h4>
        <p className="text-slate-500 text-3xl leading-relaxed mb-10">
          This system uses LLVM IR features and ML models to predict compile-time and recommend the most efficient code implementation.
        </p>
        <p className="text-slate-600 text-3xl font-medium">© 2024 SmartCompileAI.</p>
        <p className="text-slate-600 text-3xl font-medium mt-3">All rights reserved.</p>
      </div>

    </div>
  );
}
