import React from 'react';

interface Props {
  tabLabel: string;
  fileName: string;
  validCount: number;
  duplicateCount: number;
  errors: string[];
  existingCount: number;
  onAppend: () => void;
  onReplace: () => void;
  onClose: () => void;
}

const ImportCsvDialog: React.FC<Props> = ({
  tabLabel, fileName, validCount, duplicateCount, errors, existingCount, onAppend, onReplace, onClose,
}) => {
  const newCount = validCount - duplicateCount;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-indigo-700 px-6 py-5 text-white flex justify-between items-center">
          <h2 className="text-lg font-bold">Impor CSV - {tabLabel}</h2>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full" aria-label="Tutup">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto text-sm">
          <p className="text-xs text-slate-500 break-all">File: <span className="font-semibold text-slate-700">{fileName}</span></p>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3">
              <div className="text-xl font-bold text-emerald-600">{newCount}</div>
              <div className="text-[10px] font-bold uppercase text-emerald-700">Data baru</div>
            </div>
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
              <div className="text-xl font-bold text-amber-600">{duplicateCount}</div>
              <div className="text-[10px] font-bold uppercase text-amber-700">Sudah ada</div>
            </div>
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3">
              <div className="text-xl font-bold text-rose-600">{errors.length}</div>
              <div className="text-[10px] font-bold uppercase text-rose-700">Dilewati</div>
            </div>
          </div>

          {errors.length > 0 && (
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-[11px] text-rose-700 space-y-1 max-h-32 overflow-y-auto">
              {errors.slice(0, 8).map((e, i) => <div key={i}>{e}</div>)}
              {errors.length > 8 && <div>...dan {errors.length - 8} baris lain</div>}
            </div>
          )}

          <div className="space-y-2 pt-1">
            <button
              onClick={onAppend}
              disabled={newCount === 0}
              className="w-full px-4 py-3 rounded-xl font-bold text-sm bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 shadow transition-all"
            >
              Tambahkan {newCount} data baru
              <span className="block text-[10px] font-medium opacity-80">Data lama tetap, data yang sama dilewati</span>
            </button>
            <button
              onClick={onReplace}
              disabled={validCount === 0}
              className="w-full px-4 py-3 rounded-xl font-bold text-sm border-2 border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-40 transition-all"
            >
              Ganti semua data {tabLabel} ({existingCount}) dengan {validCount} data CSV
              <span className="block text-[10px] font-medium opacity-80">Data lama {tabLabel} dihapus. Cadangkan dulu bila perlu</span>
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

export default ImportCsvDialog;
