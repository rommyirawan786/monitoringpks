
import React, { useState, useEffect } from 'react';
import { Permit } from '../types';

interface PermitFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Permit, 'id' | 'status'>) => void;
  initialData: Permit | null;
}

const PermitForm: React.FC<PermitFormProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    permitNumber: '',
    permitName: '',
    issuer: '',
    issueDate: '',
    expiryDate: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        permitNumber: initialData.permitNumber,
        permitName: initialData.permitName,
        issuer: initialData.issuer,
        issueDate: initialData.issueDate,
        expiryDate: initialData.expiryDate
      });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
        <div className="bg-indigo-700 px-8 py-6 text-white flex justify-between items-center">
          <h2 className="text-xl font-bold">{initialData ? 'Edit Perijinan' : 'Register Perijinan Baru'}</h2>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nama Perijinan</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold"
              placeholder="Contoh: IMB Gedung A, Izin Operasional X"
              value={formData.permitName}
              onChange={(e) => setFormData({...formData, permitName: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nomor Izin</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-mono"
                placeholder="503/123/BPPT"
                value={formData.permitNumber}
                onChange={(e) => setFormData({...formData, permitNumber: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Instansi Penerbit</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                placeholder="Dinas Perijinan..."
                value={formData.issuer}
                onChange={(e) => setFormData({...formData, issuer: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Tanggal Terbit</label>
              <input 
                required
                type="date" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                value={formData.issueDate}
                onChange={(e) => setFormData({...formData, issueDate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 text-indigo-600">Tanggal Berakhir</label>
              <input 
                required
                type="date" 
                className="w-full px-4 py-3 rounded-xl border-2 border-indigo-100 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm bg-indigo-50/30"
                value={formData.expiryDate}
                onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-100 transition-all"
            >
              Batal
            </button>
            <button 
              type="submit"
              className="flex-1 px-6 py-3 rounded-xl font-bold text-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg transition-all"
            >
              Simpan Izin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PermitForm;
