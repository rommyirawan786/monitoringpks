
import React, { useState, useEffect } from 'react';
import { Agreement } from '../types';

interface AgreementFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Agreement, 'id' | 'status'>) => void;
  initialData: Agreement | null;
}

const AgreementForm: React.FC<AgreementFormProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    agendaNumber: '',
    agreementNumber: '',
    subject: '',
    partnerName: '',
    startDate: '',
    endDate: '',
    category: 'Faskes',
    notes: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        agendaNumber: initialData.agendaNumber,
        agreementNumber: initialData.agreementNumber,
        subject: initialData.subject || '',
        partnerName: initialData.partnerName,
        startDate: initialData.startDate,
        endDate: initialData.endDate,
        category: initialData.category || 'Faskes',
        notes: initialData.notes || ''
      });
    }
  }, [initialData]);

  const addYears = (years: number) => {
    if (!formData.startDate) {
      alert('Tentukan Tanggal Mulai terlebih dahulu');
      return;
    }
    const [y, m, d] = formData.startDate.split('-').map(Number);
    // +N tahun dikurangi 1 hari (mis. 1 Jan 2024 -> 31 Des 2024)
    const end = new Date(Date.UTC(y + years, m - 1, d - 1));
    setFormData({ ...formData, endDate: end.toISOString().split('T')[0] });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
        <div className="bg-indigo-700 px-8 py-6 text-white flex justify-between items-center">
          <h2 className="text-xl font-bold">{initialData ? 'Edit Agenda' : 'Agenda Baru'}</h2>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-4 max-h-[85vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">No. Agenda</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                placeholder="1"
                value={formData.agendaNumber}
                onChange={(e) => setFormData({...formData, agendaNumber: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">No. Perjanjian</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-mono"
                placeholder="PK/2024/X/001"
                value={formData.agreementNumber}
                onChange={(e) => setFormData({...formData, agreementNumber: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nama Instansi / Partner</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-bold uppercase"
              placeholder="PT. ARTHA GENETIKALAB INDONESIA"
              value={formData.partnerName}
              onChange={(e) => setFormData({...formData, partnerName: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Kategori</label>
            <select
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm bg-white"
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              {['Faskes', 'Operasional', 'Institusi Pendidikan'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Jenis Perizinan / Perihal</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
              placeholder="Pembelian Consumibles Laboratorium"
              value={formData.subject}
              onChange={(e) => setFormData({...formData, subject: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tanggal Terbit</label>
              <input 
                required
                type="date" 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-indigo-600 uppercase mb-1">Tanggal Habis</label>
              <input 
                required
                type="date" 
                className="w-full px-4 py-2.5 rounded-xl border-2 border-indigo-100 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm bg-indigo-50/30"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Keterangan (opsional)</label>
            <textarea
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
              placeholder="Mis. Sedang dalam proses perpanjangan"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
          </div>

          <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
            <label className="block text-[9px] font-bold text-indigo-700 uppercase mb-2">Pilih Durasi Cepat (Otomatis):</label>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 5].map(year => (
                <button 
                  key={year}
                  type="button"
                  onClick={() => addYears(year)}
                  className="px-3 py-1.5 bg-white border border-indigo-200 text-indigo-700 rounded-lg text-[10px] font-bold hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                >
                  +{year} Tahun
                </button>
              ))}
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
              Simpan Agenda
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AgreementForm;
