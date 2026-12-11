import React, { useState } from 'react';
import { SheetImport } from '../services/csv';

export interface SheetStat { newCount: number; dupCount: number }

interface Props {
  fileName: string;
  sheets: SheetImport[];
  stats: SheetStat[];
  onConfirm: (selected: number[], mode: 'append' | 'replace') => void;
  onClose: () => void;
}

const targetLabel = (s: SheetImport) =>
  s.kind === 'permits' ? 'Perijinan' : s.kind === 'agreements' ? `Kerjasama${s.category ? ' · ' + s.category : ''}` : '';

const ImportXlsxDialog: React.FC<Props> = ({ fileName, sheets, stats, onConfirm, onClose }) => {
  const [selected, setSelected] = useState<number[]>(
    sheets.map((s, i) => (s.kind && s.items.length > 0 ? i : -1)).filter(i => i >= 0)
  );
  const [mode, setMode] = useState<'append' | 'replace'>('append');

  const toggle = (i: number) =>
    setSelected(sel => (sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]));

  const totalNew = selected.reduce((n, i) => n + stats[i].newCount, 0);
  const totalAll = selected.reduce((n, i) => n + sheets[i].items.length, 0);
  const canImport = selected.length > 0 && (mode === 'replace' ? totalAll > 0 : totalNew > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-indigo-700 px-6 py-5 text-white flex justify-between items-center">
          <h2 className="text-lg font-bold">Impor Excel</h2>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full" aria-label="Tutup">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto text-sm">
          <p className="text-xs text-slate-500 break-all">File: <span className="font-semibold text-slate-700">{fileName}</span></p>

          <div className="space-y-2">
            {sheets.map((s, i) => {
              const usable = !!s.kind && s.items.length > 0;
              return (
                <label
                  key={i}
                  className={`block border rounded-xl p-3 ${usable ? 'border-slate-200 cursor-pointer hover:bg-slate-50' : 'border-slate-100 bg-slate-50 opacity-70'}`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1"
                      disabled={!usable}
                      checked={selected.includes(i)}
                      onChange={() => toggle(i)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-800 text-xs break-words">{s.sheetName}</div>
                      {usable ? (
                        <>
                          <div className="text-[10px] font-semibold text-indigo-600 uppercase">{targetLabel(s)}</div>
                          <div className="text-[11px] text-slate-500 mt-1">
                            <span className="text-emerald-600 font-bold">{stats[i].newCount} baru</span>
                            {' · '}<span className="text-amber-600 font-bold">{stats[i].dupCount} sudah ada</span>
                            {' · '}<span className="text-rose-600 font-bold">{s.errors.length} dilewati</span>
                          </div>
                          {s.errors.length > 0 && (
                            <div className="mt-1 text-[10px] text-rose-600 space-y-0.5">
                              {s.errors.slice(0, 3).map((e, k) => <div key={k}>{e}</div>)}
                              {s.errors.length > 3 && <div>...dan {s.errors.length - 3} baris lain</div>}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-[11px] text-slate-500">{s.skipReason || (s.errors[0] || 'Tidak ada data yang bisa diimpor')}</div>
                      )}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-start gap-2 text-xs cursor-pointer">
              <input type="radio" className="mt-0.5" checked={mode === 'append'} onChange={() => setMode('append')} />
              <span><b>Tambahkan</b> ke data yang ada <span className="text-slate-400">(data yang sama dilewati)</span></span>
            </label>
            <label className="flex items-start gap-2 text-xs cursor-pointer">
              <input type="radio" className="mt-0.5" checked={mode === 'replace'} onChange={() => setMode('replace')} />
              <span><b className="text-rose-600">Ganti</b> data Kerjasama/Perijinan yang sheet-nya dipilih <span className="text-slate-400">(data lama pada bagian itu dihapus)</span></span>
            </label>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => onConfirm(selected, mode)}
              disabled={!canImport}
              className="w-full px-4 py-3 rounded-xl font-bold text-sm bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 shadow transition-all"
            >
              {mode === 'append' ? `Tambahkan ${totalNew} data baru` : `Ganti dengan ${totalAll} data`}
            </button>
            <button onClick={onClose} className="w-full px-4 py-2 rounded-xl font-bold text-xs text-slate-500 hover:bg-slate-100">
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportXlsxDialog;
