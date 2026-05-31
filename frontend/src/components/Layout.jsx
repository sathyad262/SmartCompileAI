import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { UploadCloud } from 'lucide-react';

export default function Layout() {
  return (
    <div className="min-h-screen w-screen flex bg-[#050B1F] text-slate-300 font-sans overflow-hidden gap-[40px]">
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top Header */}
        <header className="h-80 bg-[#050B1F] border-b border-white/10 flex items-center justify-between px-32 flex-shrink-0 z-10">
          
          <div className="flex flex-col">
            <h2 className="text-7xl font-bold text-white tracking-tight leading-tight">LLVM IR Complexity Estimator for Compile-Time Prediction</h2>
            <p className="text-4xl text-slate-400 mt-8">AI-Powered Compiler Analysis and Optimization</p>
          </div>
          
          <div className="flex items-center space-x-12">
            <button className="bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold py-10 px-20 rounded-[2rem] flex items-center transition-all shadow-2xl text-xl border border-indigo-500/30">
              <UploadCloud size={60} className="mr-6" />
              Upload More Code
            </button>
          </div>
        </header>

        {/* Dashboard Content Area */}
        <main className="flex-1 w-full h-screen overflow-auto p-24 relative custom-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
