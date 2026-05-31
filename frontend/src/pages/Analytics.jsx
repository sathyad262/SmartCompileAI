import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  ArcElement
} from 'chart.js';
import { Line, Bar, PolarArea } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, RadialLinearScale, ArcElement
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#475569' } }
  },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(0,0,0,0.05)' } },
    y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(0,0,0,0.05)' } }
  }
};

const polarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    r: { ticks: { display: false }, grid: { color: 'rgba(0,0,0,0.1)' } }
  },
  plugins: {
    legend: { position: 'right', labels: { color: '#475569' } }
  }
};

export default function Analytics() {
  const [data, setData] = useState({ history: [] });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://localhost:5000/reports');
        setData(res.data);
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      }
    };
    fetchData();
  }, []);

  // Compute trend Data (last 10 records)
  const recentHistory = [...data.history].reverse().slice(-10);
  const trendData = {
    labels: recentHistory.map(r => r.filename.substring(0, 10)),
    datasets: [{
      label: 'Predicted Compile Time (s)',
      data: recentHistory.map(r => r.predicted_time),
      borderColor: '#8B5CF6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  // Compute total features across all history
  const totalInst = data.history.reduce((acc, curr) => acc + (curr.features?.instructions || 0), 0);
  const totalFuncs = data.history.reduce((acc, curr) => acc + (curr.features?.functions || 0), 0);
  const totalBranches = data.history.reduce((acc, curr) => acc + (curr.features?.branches || 0), 0);
  const totalLoops = data.history.reduce((acc, curr) => acc + (curr.features?.loops || 0), 0);
  const totalComps = data.history.reduce((acc, curr) => acc + (curr.features?.comparisons || 0), 0);

  const featureData = {
    labels: ['Instructions', 'Functions', 'Branches', 'Loops', 'Comparisons'],
    datasets: [{
      label: 'Feature Distribution',
      data: [totalInst, totalFuncs, totalBranches, totalLoops, totalComps],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(139, 92, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(244, 63, 94, 0.8)'
      ],
      borderWidth: 0
    }]
  };

  const importanceData = {
    labels: ['Instructions', 'Loops', 'Functions', 'Branches', 'Comparisons', 'Calls'],
    datasets: [{
      label: 'Relative Feature Importance',
      data: [0.45, 0.25, 0.15, 0.08, 0.05, 0.02],
      backgroundColor: '#3B82F6',
      borderRadius: 4
    }]
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Platform Analytics</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#151C2C] border border-[#1E293B] rounded-xl shadow-xl p-6 h-[400px]">
          <h1 className="text-3xl font-bold text-white mb-6 flex items-center">
            <LineChart className="mr-3 text-[#00A3FF]" size={28} />
            Performance Analytics
          </h1>
          <div className="h-72 w-full">
            <Line data={trendData} options={chartOptions} />
          </div>
        </div>
        
        <div className="bg-[#151C2C] rounded-2xl shadow-xl border border-[#1E293B] p-10 h-[500px] flex flex-col">
          <h3 className="text-3xl font-bold text-slate-200 flex items-center mb-8">
            <BarChart2 size={24} className="mr-3 text-[#00A3FF]" /> Instruction vs Branches Correlation
          </h3>
          <div className="h-72 w-full">
            <PolarArea data={featureData} options={polarOptions} />
          </div>
        </div>

        <div className="bg-[#151C2C] border border-[#1E293B] rounded-xl shadow-xl p-6 h-[400px] lg:col-span-2">
          <h2 className="text-[15px] font-bold text-slate-200 mb-6">Random Forest Feature Importance</h2>
          <div className="h-72 w-full">
            <Bar 
              data={importanceData} 
              options={{...chartOptions, indexAxis: 'y'}} 
            />
          </div>
        </div>

      </div>
    </motion.div>
  );
}
