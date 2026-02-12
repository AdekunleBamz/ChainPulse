'use client';

import { useState } from 'react';
import { TrendingUp, Users, Activity, DollarSign, Calendar, BarChart3 } from 'lucide-react';

export default function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState('7d');
  
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-emerald-600/30 to-teal-600/30 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white">Analytics Dashboard</h3>
              <p className="text-xs text-gray-400">Track your activity</p>
            </div>
          </div>
          <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="bg-white/10 text-white text-sm rounded-lg px-3 py-1">
            <option value="24h">Last 24h</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="all">All time</option>
          </select>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-400">Total Transactions</span>
            </div>
            <p className="text-xl font-bold text-white">247</p>
            <p className="text-xs text-emerald-400">+12% this week</p>
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-gray-400">Unique Users</span>
            </div>
            <p className="text-xl font-bold text-white">89</p>
            <p className="text-xs text-blue-400">+5% this week</p>
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-yellow-400" />
              <span className="text-xs text-gray-400">Fees Generated</span>
            </div>
            <p className="text-xl font-bold text-white">2.47 STX</p>
            <p className="text-xs text-yellow-400">+8% this week</p>
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-gray-400">Avg Per User</span>
            </div>
            <p className="text-xl font-bold text-white">0.028 STX</p>
            <p className="text-xs text-purple-400">+3% this week</p>
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-xl">
          <p className="text-gray-400 text-sm mb-3">Activity Over Time</p>
          <div className="h-32 flex items-end gap-1">
            {[65, 45, 78, 56, 89, 67, 92, 73, 85, 62, 74, 68].map((h, i) => (
              <div key={i} className="flex-1 bg-gradient-to-t from-emerald-600 to-teal-500 rounded-t" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
