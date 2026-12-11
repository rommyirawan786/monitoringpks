import { Agreement, Permit } from '../types';
import { agreementStatus, permitStatus, AGREEMENT_CATEGORIES } from '../utils/dateUtils';

export type CsvKind = 'agreements' | 'permits';

// ---------- Parser & penulis CSV ----------
function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const counts: Record<string, number> = { ';': 0, ',': 0, '\t': 0 };
  let inQuotes = false;
  for (const ch of firstLine) {
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes && ch in counts) counts[ch]++;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export function parseCSV(raw: string): string[][] {
  const text = raw.replace(/^\uFEFF/, '');
  const delim = detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell); cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      rows.push(row); row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim() !== ''));
}

// Titik koma + BOM UTF-8 agar langsung terbaca benar di Excel Indonesia
export function toCSV(rows: string[][]): string {
  const esc = (v: string) => /[";\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  return '\uFEFF' + rows.map(r => r.map(c => esc(c ?? '')).join(';')).join('\r\n') + '\r\n';
}

// Excel "CSV UTF-8" normal; "CSV (ANSI)" dibaca ulang sebagai Windows-1252
export function decodeCsvBytes(buf: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder('windows-1252').decode(buf);
  }
}

// ---------- Kolom ----------
const AGREEMENT_HEADERS = ['No Agenda', 'No Perjanjian', 'Nama Instansi', 'Perihal', 'Kategori', 'Tanggal Terbit', 'Tanggal Habis', 'Keterangan', 'Status'];
const PERMIT_HEADERS = ['Nomor Izin', 'Nama Perijinan', 'Instansi Penerbit', 'Perihal', 'Tanggal Terbit', 'Tanggal Habis', 'Keterangan', 'Status'];

const STATUS_LABEL = { active: 'Aktif', expiring: 'Akan Habis', expired: 'Habis' } as const;

export function agreementsToRows(items: Agreement[]): string[][] {
  return [
    AGREEMENT_HEADERS,
    ...items.map(a => [a.agendaNumber, a.agreementNumber, a.partnerName, a.subject || '', a.category || '', a.startDate, a.endDate, a.notes || '', STATUS_LABEL[agreementStatus(a)]]),
  ];
}

export function permitsToRows(items: Permit[]): string[][] {
  return [
    PERMIT_HEADERS,
    ...items.map(p => [p.permitNumber, p.permitName, p.issuer, p.subject || '', p.issueDate, p.expiryDate, p.notes || '', STATUS_LABEL[permitStatus(p)]]),
  ];
}

export function templateRows(kind: CsvKind): string[][] {
  return kind === 'agreements'
    ? [AGREEMENT_HEADERS.slice(0, 8), ['001/PKS/2024', 'PKS/123/2024', 'PT Contoh Sehat', 'Kerjasama layanan laboratorium', 'Operasional', '2024-01-01', '2026-12-31', 'Sedang proses perpanjangan']]
    : [PERMIT_HEADERS.slice(0, 7), ['503/123/BPPT', 'Izin Operasional RS', 'DPMPTSP Kebumen', '', '2023-01-10', '2028-01-09', 'Kondisi Baik']];
}

// ---------- Tanggal ----------
const MONTHS: Record<string, number> = {
  januari: 1, jan: 1, februari: 2, feb: 2, maret: 3, mar: 3, april: 4, apr: 4, mei: 5,
  juni: 6, jun: 6, juli: 7, jul: 7, agustus: 8, agu: 8, agt: 8, aug: 8, september: 9, sep: 9, sept: 9,
  oktober: 10, okt: 10, oct: 10, november: 11, novermber: 11, nopember: 11, nov: 11, nop: 11, desember: 12, des: 12, dec: 12,
};

function buildISO(y: number, m: number, d: number): string | null {
  if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}

export function parseDateLoose(input: string): string | null {
  const s = (input || '').trim();
  if (!s) return null;
  let m: RegExpMatchArray | null;

  if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T\s].*)?$/))) return buildISO(+m[1], +m[2], +m[3]);

  // dd/mm/yyyy (urutan Indonesia: hari dulu)
  if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/))) {
    let y = +m[3];
    if (m[3].length === 2) y += 2000;
    return buildISO(y, +m[2], +m[1]);
  }

  // 1 Januari 2024
  if ((m = s.match(/^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})$/))) {
    const mon = MONTHS[m[2].toLowerCase()];
    return mon ? buildISO(+m[3], mon, +m[1]) : null;
  }

  // nomor seri tanggal Excel
  if (/^\d{5}$/.test(s)) {
    const dt = new Date(Date.UTC(1899, 11, 30) + Number(s) * 86400000);
    return dt.toISOString().slice(0, 10);
  }
  return null;
}

// ---------- Pemetaan kolom ----------
const norm = (h: string) => h.toLowerCase().replace(/[^a-z0-9]/g, '');

const ALIASES: Record<CsvKind, Record<string, string[]>> = {
  agreements: {
    agendaNumber: ['noagenda', 'nomoragenda', 'agenda'],
    agreementNumber: ['noperjanjian', 'nomorperjanjian', 'nopks', 'nomorpks', 'perjanjian'],
    partnerName: ['namainstansi', 'instansi', 'mitra', 'namamitra', 'partner', 'partnername'],
    subject: ['perihal', 'jenisperihal', 'jenis', 'subject', 'jenisperizinanperjanjian', 'jenisperizinan'],
    startDate: ['tanggalterbit', 'tglterbit', 'tanggalmulai', 'tglmulai', 'mulai', 'startdate'],
    endDate: ['tanggalhabis', 'tglhabis', 'tanggalberakhir', 'tglberakhir', 'berakhir', 'habis', 'enddate'],
    category: ['kategori', 'category'],
    notes: ['keterangan', 'catatan', 'notes'],
    extension: ['perpanjangan'],
  },
  permits: {
    permitNumber: ['nomorizin', 'noizin', 'nomor', 'nomorperijinan', 'noperijinan'],
    permitName: ['namaperijinan', 'namaperizinan', 'namaizin', 'jenisperijinan', 'jenisperizinan', 'jenisperizinanperjanjian', 'perijinan', 'perizinan', 'izin'],
    issuer: ['instansipenerbit', 'penerbit', 'instansi', 'namainstansi'],
    subject: ['perihal', 'subject'],
    issueDate: ['tanggalterbit', 'tglterbit', 'terbit', 'issuedate'],
    expiryDate: ['tanggalhabis', 'tglhabis', 'tanggalberakhir', 'tglberakhir', 'berakhir', 'habis', 'expirydate'],
    notes: ['keterangan', 'catatan', 'notes'],
  },
};

export interface CsvImportResult<T> {
  items: T[];
  errors: string[];   // pesan per baris yang tidak valid
  totalRows: number;
}

function normCategory(v: string): string {
  const k = v.toLowerCase().replace(/[^a-z]/g, '');
  if (!k) return '';
  if (k.includes('faskes') || k.includes('fasilitas')) return 'Faskes';
  if (k.includes('operasional')) return 'Operasional';
  if (k.includes('pendidikan') || k.includes('institusi')) return 'Institusi Pendidikan';
  return AGREEMENT_CATEGORIES.find(c => c.toLowerCase() === v.trim().toLowerCase()) || v.trim();
}

const newId = () => Math.random().toString(36).substr(2, 9);

export interface ImportOptions {
  headerRow?: number;        // nomor baris (1-based) tempat judul kolom berada, default 1
  defaultCategory?: string;  // kategori bila kolom Kategori tidak ada (mis. dari nama sheet)
}

export function importRows(kind: CsvKind, rows: string[][], opts: ImportOptions = {}): CsvImportResult<Agreement | Permit> {
  const headerRow = opts.headerRow ?? 1;
  if (rows.length < 2) throw new Error('File CSV kosong atau hanya berisi judul kolom.');

  const header = rows[0].map(norm);
  const map: Record<string, number> = {};
  for (const [field, names] of Object.entries(ALIASES[kind])) {
    const idx = header.findIndex(h => names.includes(h));
    if (idx >= 0) map[field] = idx;
  }

  const required = kind === 'agreements' ? ['partnerName', 'startDate', 'endDate'] : ['permitName', 'issueDate', 'expiryDate'];
  const labels: Record<string, string> = {
    partnerName: 'Nama Instansi', startDate: 'Tanggal Terbit', endDate: 'Tanggal Habis',
    permitName: 'Nama Perijinan', issueDate: 'Tanggal Terbit', expiryDate: 'Tanggal Habis',
  };
  const missing = required.filter(f => map[f] === undefined);
  if (missing.length) {
    throw new Error(`Kolom wajib tidak ditemukan: ${missing.map(f => labels[f]).join(', ')}. Pastikan file untuk tab yang benar (Kerjasama / Perijinan).`);
  }

  const get = (r: string[], f: string) => (map[f] !== undefined ? (r[map[f]] ?? '').replace(/\s*[\r\n]+\s*/g, ' / ').trim() : '');
  const items: (Agreement | Permit)[] = [];
  const errors: string[] = [];

  rows.slice(1).forEach((r, i) => {
    const line = headerRow + 1 + i; // nomor baris di Excel
    // lewati baris kosong / judul bagian (mis. "SARPRAS") yang tidak punya nama, tanggal, maupun jenis
    const nameKey = kind === 'agreements' ? 'partnerName' : 'permitName';
    const sKey = kind === 'agreements' ? 'startDate' : 'issueDate';
    const eKey = kind === 'agreements' ? 'endDate' : 'expiryDate';
    const nameKey2 = kind === 'agreements' ? 'partnerName' : 'issuer';
    if (!get(r, nameKey) && !get(r, nameKey2) && !get(r, sKey) && !get(r, eKey) && !get(r, 'subject')) return;
    if (kind === 'agreements') {
      const partnerName = get(r, 'partnerName');
      const startDate = parseDateLoose(get(r, 'startDate'));
      const endDate = parseDateLoose(get(r, 'endDate'));
      if (!partnerName) return errors.push(`Baris ${line}: Nama Instansi kosong`), undefined;
      if (!startDate) return errors.push(`Baris ${line}: Tanggal Terbit tidak valid ("${get(r, 'startDate')}")`), undefined;
      if (!endDate) return errors.push(`Baris ${line}: Tanggal Habis tidak valid ("${get(r, 'endDate')}")`), undefined;
      const category = normCategory(get(r, 'category')) || opts.defaultCategory || '';
      const ext = get(r, 'extension');
      const notes = [get(r, 'notes'), ext ? `Perpanjangan: ${ext}` : ''].filter(Boolean).join(' | ');
      items.push({
        id: newId(), agendaNumber: get(r, 'agendaNumber'), agreementNumber: get(r, 'agreementNumber'),
        partnerName, subject: get(r, 'subject'), startDate, endDate, category, notes,
        status: agreementStatus({ endDate, category }),
      } as Agreement);
    } else {
      const permitName = get(r, 'permitName');
      const issueDate = parseDateLoose(get(r, 'issueDate'));
      const expiryDate = parseDateLoose(get(r, 'expiryDate'));
      if (!permitName) return errors.push(`Baris ${line}: Nama Perijinan kosong`), undefined;
      if (!issueDate) return errors.push(`Baris ${line}: Tanggal Terbit tidak valid ("${get(r, 'issueDate')}")`), undefined;
      if (!expiryDate) return errors.push(`Baris ${line}: Tanggal Habis tidak valid ("${get(r, 'expiryDate')}")`), undefined;
      items.push({
        id: newId(), permitNumber: get(r, 'permitNumber'), permitName, issuer: get(r, 'issuer'),
        subject: get(r, 'subject'), issueDate, expiryDate, notes: get(r, 'notes'),
        status: permitStatus({ expiryDate }),
      } as Permit);
    }
  });

  return { items, errors, totalRows: rows.length - 1 };
}

// Kunci untuk mendeteksi data ganda saat mode "Tambahkan"
export function dupKey(kind: CsvKind, item: Agreement | Permit): string {
  const k = kind === 'agreements'
    ? (() => { const a = item as Agreement; return [a.agreementNumber, a.partnerName, a.subject, a.startDate, a.endDate]; })()
    : (() => { const p = item as Permit; return [p.permitNumber, p.issuer, p.permitName, p.issueDate, p.expiryDate]; })();
  return k.map(x => (x || '').trim().toLowerCase()).join('|');
}


// ---------- Deteksi struktur sheet Excel ----------
const REQUIRED_FIELDS: Record<CsvKind, string[]> = {
  agreements: ['partnerName', 'startDate', 'endDate'],
  permits: ['permitName', 'issueDate', 'expiryDate'],
};

// Cari baris judul kolom di beberapa baris teratas (judul dokumen sering ada di atasnya)
export function detectHeaderRow(kind: CsvKind, rows: string[][]): number {
  for (let i = 0; i < Math.min(rows.length, 15); i++) {
    const header = rows[i].map(norm);
    const hits = REQUIRED_FIELDS[kind].filter(f => header.some(h => ALIASES[kind][f].includes(h))).length;
    if (hits === REQUIRED_FIELDS[kind].length) return i;
  }
  return -1;
}

export interface SheetGuess { kind: CsvKind | null; category: string; reason?: string }

export function classifySheet(name: string, firstRows: string[][]): SheetGuess {
  const n = name.trim();
  if (/\b(asuransi|sip|str|spk|rkk|pegawai)\b/i.test(n)) {
    return { kind: null, category: '', reason: 'Bukan data kerjasama/perijinan (dilewati)' };
  }
  if (/(perijinan|perizinan|sarpras)/i.test(n) && !/pks/i.test(n)) return { kind: 'permits', category: '' };
  if (/(pks|kerjasama|mou|perjanjian)/i.test(n)) {
    let category = '';
    if (/faskes/i.test(n)) category = 'Faskes';
    else if (/operasional/i.test(n)) category = 'Operasional';
    else if (/(pendid|institusi)/i.test(n)) category = 'Institusi Pendidikan';
    return { kind: 'agreements', category };
  }
  // nama sheet tidak dikenal: tebak dari judul kolom
  const flat = firstRows.slice(0, 15).flat().map(norm);
  if (flat.includes('nomorizin') || flat.includes('instansipenerbit')) return { kind: 'permits', category: '' };
  if (flat.includes('noperjanjian') || flat.includes('nomorperjanjian') || flat.includes('kategori')) return { kind: 'agreements', category: '' };
  return { kind: null, category: '', reason: 'Nama sheet tidak dikenali (dilewati)' };
}

export interface SheetImport {
  sheetName: string;
  kind: CsvKind | null;
  category: string;
  items: (Agreement | Permit)[];
  errors: string[];
  skipReason?: string;
}

// Murni (tanpa library): matriks teks satu sheet -> hasil impor
export function analyzeSheet(sheetName: string, rows: string[][]): SheetImport {
  const guess = classifySheet(sheetName, rows);
  const base: SheetImport = { sheetName, kind: guess.kind, category: guess.category, items: [], errors: [] };
  if (!guess.kind) return { ...base, skipReason: guess.reason };
  const h = detectHeaderRow(guess.kind, rows);
  if (h < 0) {
    return { ...base, kind: null, skipReason: 'Judul kolom wajib tidak ditemukan (dilewati)' };
  }
  try {
    const res = importRows(guess.kind, rows.slice(h), { headerRow: h + 1, defaultCategory: guess.category });
    return { ...base, items: res.items, errors: res.errors };
  } catch (e: any) {
    return { ...base, kind: null, skipReason: e?.message || 'Sheet tidak dapat dibaca (dilewati)' };
  }
}
