
import React from 'react';
import { Agreement, Permit } from '../types';

interface DashboardProps {
  items: (Agreement | Permit)[];
  activeFilters: string[];
  onFilterToggle: (status: string) => void;
  label: string;
}

const Dashboard: React.FC<DashboardProps> = ({ items, activeFilters, onFilterToggle, label }) => {
  const stats = {
    total: items.length,
    active: items.filter(a => a.status === 'active').length,
    expiring: items.filter(a => a.status === 'expiring').length,
    expired: items.filter(a => a.status === 'expired').length,
  };

  const isActive = (status: string) => activeFilters.includes(status);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-center">
        <div className="text-slate-400 text-[9px] font-bold uppercase tracking-wider mb-1">Total {label}</div>
        <div className="text-xl font-bold text-slate-800">{stats.total}</div>
      </div>
      
      <button 
        onClick={() => onFilterToggle('active')}
        className={`text-left p-3 rounded-xl shadow-sm border transition-all ${
          isActive('active') 
            ? 'bg-emerald-50 border-emerald-200 ring-2 ring-emerald-500/10' 
            : 'bg-white border-slate-200 opacity-60 hover:opacity-100'
        }`}
      >
        <div className="text-emerald-600 text-[9px] font-bold uppercase tracking-wider mb-1">Aktif</div>
        <div className="text-xl font-bold text-emerald-700">{stats.active}</div>
        <div className="mt-1.5 w-full bg-slate-100 h-1 rounded-full overflow-hidden">
          <div 
            className="bg-emerald-500 h-full rounded-full transition-all duration-1000" 
            style={{ width: `${stats.total ? (stats.active / stats.total) * 100 : 0}%` }}
          ></div>
        </div>
      </button>

      <button 
        onClick={() => onFilterToggle('expiring')}
        className={`text-left p-3 rounded-xl shadow-sm border transition-all ${
          isActive('expiring') 
            ? 'bg-amber-50 border-amber-200 ring-2 ring-amber-500/10' 
            : 'bg-white border-slate-200 opacity-60 hover:opacity-100'
        }`}
      >
        <div className="text-amber-600 text-[9px] font-bold uppercase tracking-wider mb-1">Segera Berakhir</div>
        <div className="text-xl font-bold text-amber-700">{stats.expiring}</div>
        <div className="mt-1.5 w-full bg-slate-100 h-1 rounded-full overflow-hidden">
          <div 
            className="bg-amber-500 h-full rounded-full transition-all duration-1000" 
            style={{ width: `${stats.total ? (stats.expiring / stats.total) * 100 : 0}%` }}
          ></div>
        </div>
      </button>

      <button 
        onClick={() => onFilterToggle('expired')}
        className={`text-left p-3 rounded-xl shadow-sm border transition-all ${
          isActive('expired') 
            ? 'bg-rose-50 border-rose-200 ring-2 ring-rose-500/10' 
            : 'bg-white border-slate-200 opacity-60 hover:opacity-100'
        }`}
      >
        <div className="text-rose-600 text-[9px] font-bold uppercase tracking-wider mb-1">Sudah Habis</div>
        <div className="text-xl font-bold text-rose-700">{stats.expired}</div>
        <div className="mt-1.5 w-full bg-slate-100 h-1 rounded-full overflow-hidden">
          <div 
            className="bg-rose-500 h-full rounded-full transition-all duration-1000" 
            style={{ width: `${stats.total ? (stats.expired / stats.total) * 100 : 0}%` }}
          ></div>
        </div>
      </button>
    </div>
  );
};

export default Dashboard;
