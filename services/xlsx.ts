import { Agreement, Permit } from '../types';
import { agreementStatus, permitStatus } from '../utils/dateUtils';
import { analyzeSheet, SheetImport } from './csv';

// exceljs dimuat hanya saat dibutuhkan agar aplikasi tetap cepat dibuka
async function loadExcelJS(): Promise<any> {
  const mod: any = await import('exceljs');
  return mod.default ?? mod;
}

const pad = (n: number) => String(n).padStart(2, '0');

function cellText(v: any): string {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return `${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}-${pad(v.getUTCDate())}`;
  if (typeof v === 'object') {
    if (Array.isArray(v.richText)) return v.richText.map((t: any) => t.text).join('');
    if ('result' in v) return cellText(v.result);
    if ('text' in v) return cellText(v.text);
    return '';
  }
  return String(v);
}

// ---------- Impor ----------
// Membaca semua sheet. Sheet dikenali dari namanya (format ekspor aplikasi
// maupun file Excel monitoring asli), sheet lain dilewati.
export async function readXlsx(buf: ArrayBuffer): Promise<SheetImport[]> {
  const ExcelJS = await loadExcelJS();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);

  const out: SheetImport[] = [];
  for (const ws of wb.worksheets) {
    // sheet yang jelas bukan target (mis. data pegawai) dilewati tanpa dibaca isinya
    if (/\b(asuransi|sip|str|spk|rkk|pegawai)\b/i.test(ws.name)) {
      out.push(analyzeSheet(ws.name, []));
      continue;
    }
    const cols = Math.min(ws.columnCount || 1, 40);
    const rowCount = Math.min(ws.rowCount || 0, 5000);
    const rows: string[][] = [];
    for (let r = 1; r <= rowCount; r++) {
      const row = ws.getRow(r);
      const vals: string[] = [];
      for (let c = 1; c <= cols; c++) vals.push(cellText(row.getCell(c).value));
      rows.push(vals);
    }
    out.push(analyzeSheet(ws.name, rows));
  }
  return out;
}

// ---------- Ekspor ----------
const toUTCDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const daysLeft = (iso: string) => Math.round((toUTCDate(iso).getTime() - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000);
const STATUS_TEXT = { active: 'AKTIF', expiring: 'AKAN HABIS', expired: 'HABIS' } as const;

function styleSheet(ws: any, headers: string[], widths: number[], dateCols: number[]) {
  const head = ws.getRow(1);
  head.height = 26;
  head.eachCell((cell: any) => {
    cell.font = { name: 'Arial', bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4338CA' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  });
  widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  ws.eachRow((row: any, rn: number) => {
    if (rn === 1) return;
    row.eachCell({ includeEmpty: true }, (cell: any) => {
      cell.font = { name: 'Arial', size: 10 };
      cell.alignment = { vertical: 'top', wrapText: true };
    });
    dateCols.forEach(c => { row.getCell(c).numFmt = 'dd mmm yyyy'; row.getCell(c).alignment = { vertical: 'top', horizontal: 'center' }; });
  });
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
}

export async function buildXlsx(agreements: Agreement[], permits: Permit[]): Promise<Uint8Array> {
  const ExcelJS = await loadExcelJS();
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Monitoring PKS';

  // Sheet Kerjasama. Status & Sisa Hari berupa rumus agar hidup saat dibuka di Excel
  const wa = wb.addWorksheet('Kerjasama');
  const ah = ['No', 'No Agenda', 'No Perjanjian', 'Nama Instansi', 'Perihal', 'Kategori', 'Tanggal Terbit', 'Tanggal Habis', 'Status', 'Sisa Hari', 'Keterangan'];
  wa.addRow(ah);
  agreements.forEach((a, i) => {
    const r = i + 2;
    wa.addRow([
      i + 1, a.agendaNumber, a.agreementNumber, a.partnerName, a.subject || '', a.category || '',
      toUTCDate(a.startDate), toUTCDate(a.endDate),
      { formula: `IF(H${r}="","PROSES",IF(TODAY()>H${r},"HABIS",IF(H${r}-TODAY()<=IF(F${r}="Institusi Pendidikan",60,90),"AKAN HABIS","AKTIF")))`, result: STATUS_TEXT[agreementStatus(a)] },
      { formula: `IF(H${r}="","",H${r}-TODAY())`, result: daysLeft(a.endDate) },
      a.notes || '',
    ]);
  });
  styleSheet(wa, ah, [6, 16, 22, 38, 40, 20, 15, 15, 14, 11, 40], [7, 8]);

  // Sheet Perijinan
  const wp = wb.addWorksheet('Perijinan');
  const ph = ['No', 'Nomor Izin', 'Nama Perijinan', 'Instansi Penerbit', 'Tanggal Terbit', 'Tanggal Habis', 'Status', 'Sisa Hari', 'Keterangan'];
  wp.addRow(ph);
  permits.forEach((p, i) => {
    const r = i + 2;
    wp.addRow([
      i + 1, p.permitNumber, p.permitName, p.issuer,
      toUTCDate(p.issueDate), toUTCDate(p.expiryDate),
      { formula: `IF(F${r}="","PROSES",IF(TODAY()>F${r},"HABIS",IF(F${r}-TODAY()<=60,"AKAN HABIS","AKTIF")))`, result: STATUS_TEXT[permitStatus(p)] },
      { formula: `IF(F${r}="","",F${r}-TODAY())`, result: daysLeft(p.expiryDate) },
      p.notes || '',
    ]);
  });
  styleSheet(wp, ph, [6, 22, 44, 36, 15, 15, 14, 11, 40], [5, 6]);

  const buf = await wb.xlsx.writeBuffer();
  return new Uint8Array(buf as ArrayBuffer);
}
