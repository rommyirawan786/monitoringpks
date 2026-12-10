
export interface Agreement {
  id: string;
  agendaNumber: string;
  agreementNumber: string;
  subject: string;
  partnerName: string;
  startDate: string;
  endDate: string;
  category?: string;   // Faskes / Operasional / Institusi Pendidikan
  notes?: string;      // Keterangan
  status: 'active' | 'expiring' | 'expired';
}

export interface Permit {
  id: string;
  permitNumber: string;
  permitName: string;
  subject: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  notes?: string;      // Keterangan
  status: 'active' | 'expiring' | 'expired';
}

export type SortField =
  | 'endDate' | 'partnerName' | 'startDate' | 'agreementNumber'
  | 'expiryDate' | 'permitName' | 'issueDate' | 'issuer' | 'permitNumber';
export type SortOrder = 'asc' | 'desc';

export interface AIAnalysisResult {
  summary: string;
  urgentActions: string[];
  recommendations: string;
}

export type AppTab = 'agreements' | 'permits';
