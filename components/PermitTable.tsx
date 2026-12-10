
import React from 'react';
import { Permit, SortField, SortOrder } from '../types';
import { formatDate, getDaysRemaining } from '../utils/dateUtils';

interface PermitTableProps {
  permits: Permit[];
  onEdit: (permit: Permit) => void;
  onDelete: (id: string) => void;
  sortField: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
}

const PermitTable: React.FC<PermitTableProps> = ({ 
  permits, onEdit, onDelete, sortField, sortOrder, onSort 
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-300 overflow-x-auto w-full">
      <table className="w-full min-w-[1040px] text-center border-collapse text-[11px] table-auto">
        <thead>
          <tr className="bg-slate-100 border-b border-slate-300">
            <th className="px-1 py-2 border-r border-slate-300 font-bold text-slate-700 w-8">No</th>
            <th className="px-2 py-2 border-r border-slate-300 font-bold text-slate-700 whitespace-nowrap">Nomor Izin</th>
            <th className="px-3 py-2 border-r border-slate-300 font-bold text-slate-700 text-left">Nama Instansi</th>
            <th className="px-3 py-2 border-r border-slate-300 font-bold text-slate-700 text-left">Jenis Perijinan</th>
            <th className="px-2 py-2 border-r border-slate-300 font-bold text-slate-700 whitespace-nowrap">Tgl Terbit</th>
            <th className="px-2 py-2 border-r border-slate-300 font-bold text-slate-700 whitespace-nowrap">Tgl Habis</th>
            <th className="px-2 py-2 border-r border-slate-300 font-bold text-slate-700 w-24">Status</th>
            <th className="px-2 py-2 border-r border-slate-300 font-bold text-slate-700 w-12">Sisa</th>
            <th className="px-3 py-2 border-r border-slate-300 font-bold text-slate-700 text-left">Keterangan</th>
            <th className="px-2 py-2 font-bold text-slate-700 w-12">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {permits.length === 0 ? (
            <tr>
              <td colSpan={10} className="px-6 py-10 text-slate-400 italic">Tidak ada data</td>
            </tr>
          ) : (
            permits.map((p, index) => {
              const daysLeft = getDaysRemaining(p.expiryDate);
              let statusBg = "bg-[#22c55e] text-white";
              let statusLabel = "AKTIF";
              
              if (p.status === 'expired') {
                statusBg = "bg-red-600 text-white";
                statusLabel = "HABIS";
              } else if (p.status === 'expiring') {
                statusBg = "bg-yellow-400 text-black";
                statusLabel = "AKAN HABIS";
              }

              return (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-1 py-2 border-r border-slate-200 text-slate-400">{index + 1}</td>
                  <td className="px-2 py-2 border-r border-slate-200 font-mono text-slate-500 whitespace-nowrap">
                    {p.permitNumber || <span className="text-[9px] italic font-semibold text-amber-600">belum diisi</span>}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-200 text-left font-bold text-slate-800 uppercase max-w-[200px] whitespace-normal">
                    {p.issuer}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-200 text-left text-slate-600 whitespace-normal leading-tight">
                    {p.permitName}
                  </td>
                  <td className="px-2 py-2 border-r border-slate-200 whitespace-nowrap">{formatDate(p.issueDate)}</td>
                  <td className="px-2 py-2 border-r border-slate-200 whitespace-nowrap">{formatDate(p.expiryDate)}</td>
                  <td className={`px-2 py-2 border-r border-slate-200 font-bold text-[10px] uppercase ${statusBg}`}>
                    {statusLabel}
                  </td>
                  <td className={`px-2 py-2 border-r border-slate-200 font-bold text-center ${daysLeft < 0 ? 'text-red-600' : 'text-slate-700'}`}>
                    {daysLeft}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-200 text-left text-slate-500 whitespace-normal leading-tight max-w-[220px]">
                    {p.notes}
                  </td>
                  <td className="px-2 py-2">
                    <div className="flex justify-center gap-3">
                      <button onClick={() => onEdit(p)} className="text-blue-500 hover:text-blue-700"><i className="fa-solid fa-edit"></i></button>
                      <button onClick={() => onDelete(p.id)} className="text-red-400 hover:text-red-600"><i className="fa-solid fa-trash-can"></i></button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PermitTable;
