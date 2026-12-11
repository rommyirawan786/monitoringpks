import React from 'react';
import { APP_VERSION, BUILD_NUMBER, BUILD_DATE, CHANGELOG } from '../version';

interface Props { updated: boolean; onClose: () => void }

const AboutDialog: React.FC<Props> = ({ updated, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
      <div className="bg-indigo-700 px-6 py-5 text-white flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold">{updated ? 'Aplikasi diperbarui' : 'Tentang aplikasi'}</h2>
          <p className="text-xs text-indigo-100">
            Versi {APP_VERSION} (build {BUILD_NUMBER}){BUILD_DATE ? ` · dibuat ${BUILD_DATE}` : ''}
          </p>
        </div>
        <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full" aria-label="Tutup">
          <i className="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>
      <div className="p-6 space-y-4 overflow-y-auto text-sm">
        <div className="text-[10px] font-bold text-slate-400 uppercase">Riwayat perubahan</div>
        {CHANGELOG.map((c, i) => (
          <div key={c.version} className={i === 0 ? '' : 'opacity-80'}>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-slate-800">v{c.version}</span>
              <span className="text-[10px] text-slate-400">{c.date}</span>
              {i === 0 && <span className="text-[9px] font-bold uppercase bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Terbaru</span>}
            </div>
            <ul className="list-disc ml-5 mt-1 space-y-0.5 text-xs text-slate-600">
              {c.changes.map((t, k) => <li key={k}>{t}</li>)}
            </ul>
          </div>
        ))}
        <button onClick={onClose} className="w-full px-4 py-3 rounded-xl font-bold text-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow">
          Tutup
        </button>
      </div>
    </div>
  </div>
);

export default AboutDialog;
