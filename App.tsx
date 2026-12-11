
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Agreement, Permit, SortField, SortOrder, AIAnalysisResult, AppTab } from './types';
import { agreementStatus, permitStatus, AGREEMENT_CATEGORIES } from './utils/dateUtils';
import { analyzeAgreements, isAiAvailable } from './services/geminiService';
import { loadAgreements, loadPermits, saveAgreements, savePermits, clearAll, getLastSeenVersion, setLastSeenVersion, exportBackup, parseBackup, saveTextFile, saveBinaryFile } from './services/storage';
import { buildXlsx, readXlsx } from './services/xlsx';
import ImportXlsxDialog, { SheetStat } from './components/ImportXlsxDialog';
import { parseCSV, toCSV, decodeCsvBytes, agreementsToRows, permitsToRows, templateRows, importRows, dupKey, CsvKind, SheetImport } from './services/csv';
import ImportCsvDialog from './components/ImportCsvDialog';
import AboutDialog from './components/AboutDialog';
import { APP_VERSION, VERSION_LABEL } from './version';
import AgreementForm from './components/AgreementForm';
import PermitForm from './components/PermitForm';
import AgreementTable from './components/AgreementTable';
import PermitTable from './components/PermitTable';
import Dashboard from './components/Dashboard';

const SAMPLE_AGREEMENTS: Omit<Agreement, 'id' | 'status'>[] = [
      { agendaNumber: '1', agreementNumber: '001/PKS/2025', subject: 'Pembelian Consumibles Laboratorium', partnerName: 'PT. ARTHA GENETIKALAB INDONESIA', startDate: '2025-06-01', endDate: '2026-05-31' },
      { agendaNumber: '2', agreementNumber: '045/LUF/2024', subject: 'Penyediaan Obat dan Alat Kesehatan', partnerName: 'PT. LUK ULO FARMA KEBUMEN', startDate: '2024-02-15', endDate: '2025-01-14' },
      { agendaNumber: '3', agreementNumber: 'PKS-03/CSR/2026', subject: 'PKS CSR', partnerName: 'BPJS KESEHATAN', startDate: '2026-01-01', endDate: '2026-12-31' },
      { agendaNumber: '4', agreementNumber: 'NUK/SOCA/2026', subject: 'Evaluasi TLD Mata SOCA', partnerName: 'NUKLINDOLAB KOPERASI JKRL', startDate: '2026-01-01', endDate: '2026-12-31' },
      { agendaNumber: '5', agreementNumber: 'NUK/BDG/2026', subject: 'Evaluasi TLD Badge', partnerName: 'NUKLINDOLAB KOPERASI JKRL', startDate: '2026-01-01', endDate: '2026-12-31' },
      { agendaNumber: '6', agreementNumber: 'TEL/PRIVY/2025', subject: 'Privy', partnerName: 'PT. Telekomunikasi Indonesia', startDate: '2025-09-01', endDate: '2026-08-30' },
      { agendaNumber: '7', agreementNumber: 'HEX/OBAT/2025', subject: 'Penyediaan Obat', partnerName: 'PT. HEXPARM JAYA LABORATORIES', startDate: '2025-01-01', endDate: '2026-12-31' },
      { agendaNumber: '8', agreementNumber: 'DEX/OBAT/2025', subject: 'Penyediaan Obat', partnerName: 'PT. DEXA MEDICA', startDate: '2025-01-01', endDate: '2026-12-31' },
      { agendaNumber: '9', agreementNumber: 'BER/OBAT/2025', subject: 'Penyediaan Obat', partnerName: 'PT. BERNOFARM DIVISI GENERIK', startDate: '2025-01-01', endDate: '2026-12-31' },
      { agendaNumber: '10', agreementNumber: 'ISS/CLEAN/2025', subject: 'Penyediaan Jasa Kebersihan, Security, Driver, Pest Control', partnerName: 'PT. ISS INDONESIA', startDate: '2025-01-01', endDate: '2026-12-31' },
      { agendaNumber: '11', agreementNumber: 'B3/TRI/2025', subject: 'Tripartid Pengelolaan Limbah B3', partnerName: 'PT. PRIMA HIGINA SARANA - PT. GLOBAL ENVIRO NUSA', startDate: '2025-03-01', endDate: '2026-02-28' },
      { agendaNumber: '12', agreementNumber: 'ML/PA/2024', subject: 'Pengambilan dan Pemeriksaan PA', partnerName: 'RSU Medika Lestari', startDate: '2024-10-02', endDate: '2026-09-30' },
      { agendaNumber: '13', agreementNumber: 'AS/BENCANA/2024', subject: 'Kerjasama Pencegahan dan Penanggulangan Bencana', partnerName: 'RSU AMANAH SUMPIUH', startDate: '2024-10-23', endDate: '2026-09-22' },
      { agendaNumber: '14', agreementNumber: 'DK/RUJUK/2024', subject: 'Pelayanan Rujukan Kesehatan', partnerName: 'RSUD DADI KELUARGA', startDate: '2024-10-31', endDate: '2026-09-01' },
      { agendaNumber: '15', agreementNumber: 'INH/KES/2024', subject: 'Pelayanan Kesehatan dan Obat', partnerName: 'PT. Asuransi Jiwa Inhealth Indonesia', startDate: '2024-04-01', endDate: '2026-03-31' },
      { agendaNumber: '16', agreementNumber: 'SUS/KES/2024', subject: 'Pelayanan Kesehatan', partnerName: 'PT. Sarana Usaha Sejahtera Insanpalapa (Telkomedika)', startDate: '2024-07-01', endDate: '2026-06-30' },
      { agendaNumber: '17', agreementNumber: 'MED/KES/2024', subject: 'Pelayanan Kesehatan', partnerName: 'PT. MEDILINK DIGITAL MEDIKA', startDate: '2024-08-15', endDate: '2026-07-14' },
      { agendaNumber: '18', agreementNumber: 'UMP/PEND/2023', subject: 'Pendidikan Penelitian dan Pengabdian Masyarakat', partnerName: 'FAKULTAS ILMU KESEHATAN UMP', startDate: '2023-05-02', endDate: '2026-04-01' },
      { agendaNumber: '19', agreementNumber: 'PM/PA/2024', subject: 'Pengambilan dan Pemeriksaan PA', partnerName: 'RSU PERMATA MEDIKA', startDate: '2024-07-01', endDate: '2026-06-30' },
      { agendaNumber: '20', agreementNumber: 'PKU/RUJUK/2024', subject: 'Pelayanan Rujukan', partnerName: 'RSU PKU MUHAMMADIYAH KUTOWINANGUN', startDate: '2024-06-01', endDate: '2026-05-31' },
      { agendaNumber: '21', agreementNumber: 'ANI/RUJUK/2024', subject: 'Rujukan Pelayanan Kesehatan', partnerName: 'RSU AN NI\'MAH WANGON', startDate: '2024-03-05', endDate: '2026-03-04' },
      { agendaNumber: '22', agreementNumber: 'DINKES/TBC/2024', subject: 'Pemanfaatan Alat Laboratorium - TBC', partnerName: 'DINAS KESEHATAN PROVINSI JAWA TENGAH', startDate: '2024-01-01', endDate: '2026-12-31' },
      { agendaNumber: '23', agreementNumber: 'GOM/LOG/2023', subject: 'Pengadaan Logistik Umum RS', partnerName: 'PIMPINAN CABANG AISYIYAH GOMBONG', startDate: '2023-10-02', endDate: '2026-10-01' },
      { agendaNumber: '24', agreementNumber: 'ALD/KAL/2023', subject: 'Kalibrasi Alat Kesehatan', partnerName: 'PT. ALDANA TEKNIK INDONESIA', startDate: '2023-11-01', endDate: '2026-10-31' },
      { agendaNumber: '25', agreementNumber: 'PUR/PARS/2023', subject: 'Pelayanan Rujukan Parsial Diagnostik', partnerName: 'RSU Purwogondo', startDate: '2023-12-17', endDate: '2026-12-16' },
      { agendaNumber: '26', agreementNumber: 'SDN/KES/2023', subject: 'Pelayanan Kesehatan di Sekolah', partnerName: 'SD NEGERI KEDUNGPUJI', startDate: '2023-09-26', endDate: '2026-09-25' },
      { agendaNumber: '27', agreementNumber: 'ALH/RUJUK/2023', subject: 'Pelayanan Kesehatan Rujukan Tingkat Lanjutan', partnerName: 'SEKOLAH DASAR ISLAM AL HIKMAH SEMPOR', startDate: '2023-07-20', endDate: '2026-07-19' }
];

const SAMPLE_PERMITS: Permit[] = [
  {
    id: 'p-sample-1',
    permitNumber: 'IMB/2023/1234',
    permitName: 'Izin Mendirikan Bangunan Gedung A',
    subject: 'Pembangunan Gedung Rawat Inap',
    issuer: 'DPMPTSP Kebumen',
    issueDate: '2023-01-10',
    expiryDate: '2028-01-10',
    status: 'active'
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('agreements');
  
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [permits, setPermits] = useState<Permit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showAbout, setShowAbout] = useState<null | 'about' | 'updated'>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [aiMessage, setAiMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const xlsxInputRef = useRef<HTMLInputElement>(null);
  const [xlsxBusy, setXlsxBusy] = useState(false);
  const [xlsxImport, setXlsxImport] = useState<null | { fileName: string; sheets: SheetImport[]; stats: SheetStat[] }>(null);
  const [csvImport, setCsvImport] = useState<null | {
    kind: CsvKind; fileName: string; items: (Agreement | Permit)[]; errors: string[]; duplicateCount: number;
  }>(null);

  // Muat data dari penyimpanan HP saat aplikasi dibuka
  useEffect(() => {
    (async () => {
      const [savedA, savedP] = await Promise.all([loadAgreements(), loadPermits()]);
      const a = savedA ?? SAMPLE_AGREEMENTS.map((x, idx) => ({ ...x, id: `sample-${idx}`, status: 'active' as const }));
      const p = savedP ?? SAMPLE_PERMITS.map(x => ({ ...x }));
      // hitung ulang status karena tanggal berjalan terus sejak data disimpan
      setAgreements(a.map(x => ({ ...x, status: agreementStatus(x) })));
      setPermits(p.map(x => ({ ...x, status: permitStatus(x) })));
      setIsLoaded(true);

      // Pemberitahuan sekali setelah aplikasi diperbarui ke versi baru
      const lastSeen = await getLastSeenVersion();
      if (lastSeen && lastSeen !== APP_VERSION) setShowAbout('updated');
      if (lastSeen !== APP_VERSION) await setLastSeenVersion(APP_VERSION);
    })();
    document.title = `Monitoring PKS ${VERSION_LABEL}`;
  }, []);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Agreement | Permit | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('endDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [aiInsight, setAiInsight] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusFilters, setStatusFilters] = useState<string[]>(['active', 'expiring', 'expired']);

  useEffect(() => {
    if (isLoaded) saveAgreements(agreements);
  }, [agreements, isLoaded]);

  useEffect(() => {
    if (isLoaded) savePermits(permits);
  }, [permits, isLoaded]);

  useEffect(() => {
    setSortField(activeTab === 'agreements' ? 'endDate' : 'expiryDate');
    setAiInsight(null);
  }, [activeTab]);

  const handleAddOrEditAgreement = (data: Omit<Agreement, 'id' | 'status'>) => {
    const status = agreementStatus(data);
    if (editingItem && activeTab === 'agreements') {
      setAgreements(prev => prev.map(a => a.id === editingItem.id ? { ...data, id: a.id, status } : a));
    } else {
      const newAgreement: Agreement = {
        ...data,
        id: Math.random().toString(36).substr(2, 9),
        status
      };
      setAgreements(prev => [...prev, newAgreement]);
    }
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleAddOrEditPermit = (data: Omit<Permit, 'id' | 'status'>) => {
    const status = permitStatus(data);
    if (editingItem && activeTab === 'permits') {
      setPermits(prev => prev.map(p => p.id === editingItem.id ? { ...data, id: p.id, status } : p));
    } else {
      const newPermit: Permit = {
        ...data,
        id: Math.random().toString(36).substr(2, 9),
        status
      };
      setPermits(prev => [...prev, newPermit]);
    }
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Hapus data ini?')) {
      if (activeTab === 'agreements') {
        setAgreements(prev => prev.filter(a => a.id !== id));
      } else {
        setPermits(prev => prev.filter(p => p.id !== id));
      }
    }
  };

  const handleGetAiInsight = async () => {
    if (!isAiAvailable()) {
      setAiMessage('Analisa AI butuh koneksi internet dan API key. Fitur lain tetap bisa dipakai offline.');
      return;
    }
    setAiMessage('');
    setIsAnalyzing(true);
    const dataToAnalyze = activeTab === 'agreements' ? (agreements as any[]) : (permits as any[]);
    const result = await analyzeAgreements(dataToAnalyze);
    setAiInsight(result);
    if (!result) setAiMessage('Analisa gagal. Coba lagi saat koneksi internet stabil.');
    setIsAnalyzing(false);
  };

  const toggleStatusFilter = (status: string) => {
    setStatusFilters(prev => 
      prev.includes(status) 
        ? prev.filter(s => s !== status) 
        : [...prev, status]
    );
  };

  const handleExportXlsx = async () => {
    try {
      setXlsxBusy(true);
      const data = await buildXlsx(agreements, permits);
      await saveBinaryFile(
        `monitoring-pks-${new Date().toISOString().slice(0, 10)}.xlsx`,
        data,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
    } catch (e) {
      alert('Gagal mengekspor Excel.');
    } finally {
      setXlsxBusy(false);
    }
  };

  const handleXlsxFile = async (file: File) => {
    try {
      setXlsxBusy(true);
      const sheets = await readXlsx(await file.arrayBuffer());
      const existing: Record<string, Set<string>> = {
        agreements: new Set(agreements.map(i => dupKey('agreements', i))),
        permits: new Set(permits.map(i => dupKey('permits', i))),
      };
      const seen: Record<string, Set<string>> = { agreements: new Set(), permits: new Set() };
      const stats: SheetStat[] = sheets.map(sh => {
        let newCount = 0, dupCount = 0;
        if (sh.kind) {
          for (const it of sh.items) {
            const k = dupKey(sh.kind, it);
            if (existing[sh.kind].has(k) || seen[sh.kind].has(k)) dupCount++; else newCount++;
            seen[sh.kind].add(k);
          }
        }
        return { newCount, dupCount };
      });
      setXlsxImport({ fileName: file.name, sheets, stats });
    } catch (err) {
      alert('File Excel tidak dapat dibaca. Pastikan formatnya .xlsx (bukan .xls lama).');
    } finally {
      setXlsxBusy(false);
    }
  };

  const applyXlsxImport = (selected: number[], mode: 'append' | 'replace') => {
    if (!xlsxImport) return;
    const picked = selected.map(i => xlsxImport.sheets[i]);
    const collect = (kind: CsvKind) => picked.filter(sh => sh.kind === kind).flatMap(sh => sh.items);
    const merge = <T extends Agreement | Permit>(kind: CsvKind, prev: T[], incoming: T[]): T[] => {
      const keys = new Set<string>(mode === 'replace' ? [] : prev.map(i => dupKey(kind, i)));
      const add = incoming.filter(i => { const k = dupKey(kind, i); if (keys.has(k)) return false; keys.add(k); return true; });
      return mode === 'replace' ? add : [...prev, ...add];
    };
    const inA = collect('agreements') as Agreement[];
    const inP = collect('permits') as Permit[];
    if (picked.some(sh => sh.kind === 'agreements')) setAgreements(prev => merge('agreements', prev, inA));
    if (picked.some(sh => sh.kind === 'permits')) setPermits(prev => merge('permits', prev, inP));
    setXlsxImport(null);
  };

  const csvKind: CsvKind = activeTab === 'agreements' ? 'agreements' : 'permits';
  const tabLabel = activeTab === 'agreements' ? 'Kerjasama' : 'Perijinan';

  const handleExportCsv = async () => {
    try {
      const rows = csvKind === 'agreements' ? agreementsToRows(agreements) : permitsToRows(permits);
      await saveTextFile(`${tabLabel.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows), 'text/csv');
    } catch (e) {
      alert('Gagal mengekspor CSV.');
    }
  };

  const handleTemplateCsv = async () => {
    try {
      await saveTextFile(`template-${tabLabel.toLowerCase()}.csv`, toCSV(templateRows(csvKind)), 'text/csv');
    } catch (e) {
      alert('Gagal membuat template CSV.');
    }
  };

  const handleCsvFile = async (file: File) => {
    try {
      const rows = parseCSV(decodeCsvBytes(await file.arrayBuffer()));
      const result = importRows(csvKind, rows);
      const existing = new Set((csvKind === 'agreements' ? agreements : permits).map(i => dupKey(csvKind, i)));
      const seen = new Set<string>();
      let duplicateCount = 0;
      for (const it of result.items) {
        const k = dupKey(csvKind, it);
        if (existing.has(k) || seen.has(k)) duplicateCount++;
        seen.add(k);
      }
      setCsvImport({ kind: csvKind, fileName: file.name, items: result.items, errors: result.errors, duplicateCount });
    } catch (err: any) {
      alert(err?.message || 'File CSV tidak dapat dibaca.');
    }
  };

  const applyCsvImport = (mode: 'append' | 'replace') => {
    if (!csvImport) return;
    const { kind, items } = csvImport;
    if (kind === 'agreements') {
      const incoming = items as Agreement[];
      setAgreements(prev => {
        if (mode === 'replace') return incoming;
        const keys = new Set(prev.map(i => dupKey(kind, i)));
        return [...prev, ...incoming.filter(i => { const k = dupKey(kind, i); if (keys.has(k)) return false; keys.add(k); return true; })];
      });
    } else {
      const incoming = items as Permit[];
      setPermits(prev => {
        if (mode === 'replace') return incoming;
        const keys = new Set(prev.map(i => dupKey(kind, i)));
        return [...prev, ...incoming.filter(i => { const k = dupKey(kind, i); if (keys.has(k)) return false; keys.add(k); return true; })];
      });
    }
    setCsvImport(null);
  };

  const sortOptions: { value: SortField; label: string }[] = activeTab === 'agreements'
    ? [
        { value: 'endDate', label: 'Tanggal Habis' },
        { value: 'startDate', label: 'Tanggal Terbit' },
        { value: 'partnerName', label: 'Nama Instansi' },
        { value: 'agreementNumber', label: 'No. Perjanjian' },
      ]
    : [
        { value: 'expiryDate', label: 'Tanggal Habis' },
        { value: 'issueDate', label: 'Tanggal Terbit' },
        { value: 'permitName', label: 'Nama Perijinan' },
        { value: 'issuer', label: 'Instansi Penerbit' },
        { value: 'permitNumber', label: 'Nomor Izin' },
      ];

  const filteredItems = useMemo(() => {
    const items = activeTab === 'agreements' ? agreements : permits;
    return items
      .filter(item => {
        const searchStr = activeTab === 'agreements' 
          ? `${(item as Agreement).partnerName} ${(item as Agreement).agreementNumber} ${(item as Agreement).agendaNumber} ${(item as Agreement).subject} ${(item as Agreement).category || ''} ${(item as Agreement).notes || ''}`
          : `${(item as Permit).permitName} ${(item as Permit).permitNumber} ${(item as Permit).issuer} ${(item as Permit).subject} ${(item as Permit).notes || ''}`;
        
        const matchesSearch = searchStr.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilters.includes(item.status);
        
        const matchesCategory = activeTab !== 'agreements' || categoryFilter === 'all' || (item as Agreement).category === categoryFilter;

        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a: any, b: any) => {
        const cmp = String(a[sortField] ?? '').localeCompare(String(b[sortField] ?? ''), 'id', { numeric: true, sensitivity: 'base' });
        return sortOrder === 'asc' ? cmp : -cmp;
      });
  }, [agreements, permits, activeTab, searchTerm, sortField, sortOrder, statusFilters, categoryFilter]);

  return (
    <div className="min-h-screen pb-10 bg-slate-50">
      <header className="bg-indigo-700 text-white shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <i className="fa-solid fa-shield-halved text-xl"></i>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight uppercase">MONITORING PKS RS PKU MUHAMMADIYAH GOMBONG</h1>
              <p className="text-indigo-100 text-[10px] font-medium uppercase tracking-wider">Arsip Digital · v{APP_VERSION}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button 
              onClick={() => { setEditingItem(null); setIsFormOpen(true); }}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1.5 rounded-full font-bold text-xs transition-all flex items-center gap-2 shadow-md shrink-0"
            >
              <i className="fa-solid fa-plus"></i>
              <span>Tambah Baru</span>
            </button>
          </div>
        </div>
        
        <div className="bg-indigo-800/40 backdrop-blur-sm border-t border-white/10">
          <div className="container mx-auto px-4 flex">
            <button 
              onClick={() => setActiveTab('agreements')}
              className={`px-6 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'agreements' ? 'border-emerald-400 text-white bg-white/5' : 'border-transparent text-white/60 hover:text-white'}`}
            >
              <i className="fa-solid fa-file-contract mr-2"></i>
              Agenda Kerjasama
            </button>
            <button 
              onClick={() => setActiveTab('permits')}
              className={`px-6 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'permits' ? 'border-emerald-400 text-white bg-white/5' : 'border-transparent text-white/60 hover:text-white'}`}
            >
              <i className="fa-solid fa-stamp mr-2"></i>
              Register Perijinan
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 mt-6 space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8">
            <Dashboard 
              items={activeTab === 'agreements' ? agreements : permits} 
              activeFilters={statusFilters}
              onFilterToggle={toggleStatusFilter}
              label={activeTab === 'agreements' ? 'Kerjasama' : 'Perijinan'}
            />
          </div>
          <div className="xl:col-span-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
              <div className="bg-indigo-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
                <div className="flex items-center gap-2 text-indigo-700 font-bold uppercase text-[10px] tracking-wider">
                  <i className="fa-solid fa-wand-magic-sparkles"></i>
                  AI Analysis
                </div>
                <button 
                  onClick={handleGetAiInsight}
                  disabled={isAnalyzing || (activeTab === 'agreements' ? agreements.length : permits.length) === 0}
                  className="text-indigo-600 hover:text-indigo-800 text-[10px] font-bold uppercase disabled:opacity-50"
                >
                  {isAnalyzing ? 'Menganalisa...' : 'Analisa AI'}
                </button>
              </div>
              <div className="p-4 flex-grow">
                {!aiInsight ? (
                  <div className="text-center py-4">
                    <p className="text-[11px] text-slate-500 leading-relaxed italic">{aiMessage || 'Gunakan AI untuk mendeteksi resiko jatuh tempo otomatis.'}</p>
                  </div>
                ) : (
                  <div className="space-y-3 animate-in fade-in duration-500">
                    <div>
                      <h4 className="text-[9px] font-bold text-slate-400 uppercase mb-1">Ringkasan</h4>
                      <p className="text-[11px] text-slate-600 leading-tight">{aiInsight.summary}</p>
                    </div>
                    {aiInsight.urgentActions.length > 0 && (
                      <div className="bg-rose-50 p-2 rounded-lg border border-rose-100">
                        <h4 className="text-[9px] font-bold text-rose-500 uppercase mb-1">Mendesak</h4>
                        <ul className="space-y-1">
                          {aiInsight.urgentActions.slice(0, 2).map((action, i) => (
                            <li key={i} className="text-[10px] flex gap-2 text-rose-700 leading-tight">
                              <span className="font-bold">•</span>
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-3 bg-white p-3 rounded-xl shadow-sm border border-slate-200">
          <div className="relative flex-grow">
            <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={activeTab === 'agreements' ? 'Cari nama instansi, no. perjanjian, no. agenda, perihal...' : 'Cari nama perijinan, nomor izin, instansi penerbit...'}
              className="w-full bg-slate-50 border border-slate-200 rounded-full py-2 pl-9 pr-9 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Hapus pencarian"
              >
                <i className="fa-solid fa-circle-xmark"></i>
              </button>
            )}
          </div>

          {activeTab === 'agreements' && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase whitespace-nowrap">Kategori:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-full py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="all">Semua</option>
                {AGREEMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase whitespace-nowrap">Urutkan berdasarkan:</span>
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="bg-slate-50 border border-slate-200 rounded-full py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-full py-2 px-3 text-[10px] font-bold uppercase flex items-center gap-1.5 whitespace-nowrap"
              title="Ubah arah urutan"
            >
              <i className={`fa-solid ${sortOrder === 'asc' ? 'fa-arrow-up-short-wide' : 'fa-arrow-down-wide-short'}`}></i>
              {sortOrder === 'asc' ? 'Naik' : 'Turun'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase ml-2">Filter:</span>
            <div className="flex gap-1.5">
              <button 
                onClick={() => toggleStatusFilter('active')}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${statusFilters.includes('active') ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                Aktif
              </button>
              <button 
                onClick={() => toggleStatusFilter('expiring')}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${statusFilters.includes('expiring') ? 'bg-amber-400 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                Segera
              </button>
              <button 
                onClick={() => toggleStatusFilter('expired')}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${statusFilters.includes('expired') ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                Berakhir
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase">{filteredItems.length} data</span>
            <button onClick={() => { setStatusFilters(['active', 'expiring', 'expired']); setSearchTerm(''); setCategoryFilter('all'); }} className="text-[10px] font-bold text-indigo-600 hover:underline">Tampilkan Semua Data</button>
          </div>
        </div>

        <div className="w-full">
          {activeTab === 'agreements' ? (
            <AgreementTable 
              agreements={filteredItems as Agreement[]} 
              onEdit={(a) => { setEditingItem(a); setIsFormOpen(true); }}
              onDelete={handleDelete}
              sortField={sortField as any}
              sortOrder={sortOrder}
              onSort={(field) => {
                if (field === sortField) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                else { setSortField(field as any); setSortOrder('asc'); }
              }}
            />
          ) : (
            <PermitTable 
              permits={filteredItems as Permit[]} 
              onEdit={(p) => { setEditingItem(p); setIsFormOpen(true); }}
              onDelete={handleDelete}
              sortField={sortField as any}
              sortOrder={sortOrder}
              onSort={(field) => {
                if (field === sortField) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                else { setSortField(field as any); setSortOrder('asc'); }
              }}
            />
          )}
        </div>
        
        <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Excel (semua data):</span>
          <button onClick={handleExportXlsx} disabled={xlsxBusy} className="text-[10px] font-bold text-emerald-700 hover:text-emerald-900 disabled:opacity-40 uppercase tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-file-excel"></i>
            Ekspor Excel
          </button>
          <button onClick={() => xlsxInputRef.current?.click()} disabled={xlsxBusy} className="text-[10px] font-bold text-emerald-700 hover:text-emerald-900 disabled:opacity-40 uppercase tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-file-arrow-up"></i>
            Impor Excel
          </button>
          {xlsxBusy && <span className="text-[10px] text-slate-400 italic">memproses...</span>}
          <input
            ref={xlsxInputRef}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) await handleXlsxFile(file);
            }}
          />
        </div>

        <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase">CSV {tabLabel}:</span>
          <button onClick={handleExportCsv} className="text-[10px] font-bold text-emerald-600 hover:text-emerald-800 uppercase tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-file-csv"></i>
            Ekspor CSV
          </button>
          <button onClick={() => csvInputRef.current?.click()} className="text-[10px] font-bold text-emerald-600 hover:text-emerald-800 uppercase tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-file-arrow-up"></i>
            Impor CSV
          </button>
          <button onClick={handleTemplateCsv} className="text-[10px] font-bold text-slate-500 hover:text-slate-700 uppercase tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-table-list"></i>
            Template CSV
          </button>
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv,text/plain,application/vnd.ms-excel"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) await handleCsvFile(file);
            }}
          />
        </div>

        <div className="flex flex-wrap justify-center gap-6 pt-2">
          <button
            onClick={async () => {
              try { await exportBackup(agreements, permits); }
              catch (e) { alert('Gagal membuat cadangan data.'); }
            }}
            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-widest flex items-center gap-2"
          >
            <i className="fa-solid fa-file-export"></i>
            Cadangkan Data
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-widest flex items-center gap-2"
          >
            <i className="fa-solid fa-file-import"></i>
            Pulihkan Data
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              try {
                const backup = parseBackup(await file.text());
                if (!window.confirm(`Pulihkan ${backup.agreements.length} kerjasama dan ${backup.permits.length} perijinan? Data saat ini akan diganti.`)) return;
                setAgreements(backup.agreements.map(x => ({ ...x, status: agreementStatus(x) })));
                setPermits(backup.permits.map(x => ({ ...x, status: permitStatus(x) })));
              } catch (err) {
                alert('File cadangan tidak valid.');
              }
            }}
          />
          <button
            onClick={async () => {
              if (window.confirm('Bersihkan semua data? Tindakan ini tidak bisa dibatalkan.')) {
                setAgreements([]);
                setPermits([]);
                await clearAll();
              }
            }}
            className="text-[10px] font-bold text-slate-400 hover:text-rose-500 transition-colors uppercase tracking-widest flex items-center gap-2"
          >
            <i className="fa-solid fa-trash-can"></i>
            Reset Database
          </button>
        </div>
        <div className="text-center pb-2">
          <button
            onClick={() => setShowAbout('about')}
            className="text-[10px] text-slate-400 hover:text-indigo-600 tracking-wide"
          >
            Monitoring PKS {VERSION_LABEL} · Riwayat perubahan
          </button>
        </div>
      </main>
      {showAbout && <AboutDialog updated={showAbout === 'updated'} onClose={() => setShowAbout(null)} />}
      {xlsxImport && (
        <ImportXlsxDialog
          fileName={xlsxImport.fileName}
          sheets={xlsxImport.sheets}
          stats={xlsxImport.stats}
          onConfirm={applyXlsxImport}
          onClose={() => setXlsxImport(null)}
        />
      )}
      {csvImport && (
        <ImportCsvDialog
          tabLabel={csvImport.kind === 'agreements' ? 'Kerjasama' : 'Perijinan'}
          fileName={csvImport.fileName}
          validCount={csvImport.items.length}
          duplicateCount={csvImport.duplicateCount}
          errors={csvImport.errors}
          existingCount={csvImport.kind === 'agreements' ? agreements.length : permits.length}
          onAppend={() => applyCsvImport('append')}
          onReplace={() => applyCsvImport('replace')}
          onClose={() => setCsvImport(null)}
        />
      )}


      {isFormOpen && activeTab === 'agreements' && (
        <AgreementForm 
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleAddOrEditAgreement}
          initialData={editingItem as Agreement}
        />
      )}

      {isFormOpen && activeTab === 'permits' && (
        <PermitForm 
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleAddOrEditPermit}
          initialData={editingItem as Permit}
        />
      )}
    </div>
  );
};

export default App;
