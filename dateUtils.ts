
export const calculateStatus = (endDate: string, thresholdDays: number = 90): 'active' | 'expiring' | 'expired' => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'expired';
  if (diffDays <= thresholdDays) return 'expiring';
  return 'active';
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
};

export const getDaysRemaining = (endDate: string): number => {
  if (!endDate) return 0;
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = end.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};


// Kategori kerjasama (mengikuti sheet Excel monitoring)
export const AGREEMENT_CATEGORIES = ['Faskes', 'Operasional', 'Institusi Pendidikan'];

// Batas "Akan Habis" mengikuti rumus di Excel: PKS Faskes & Operasional 90 hari,
// PKS Institusi Pendidikan dan Perijinan Sarpras 60 hari.
export const agreementThreshold = (category?: string) => (category === 'Institusi Pendidikan' ? 60 : 90);
export const PERMIT_THRESHOLD = 60;

export const agreementStatus = (a: { endDate: string; category?: string }) =>
  calculateStatus(a.endDate, agreementThreshold(a.category));
export const permitStatus = (p: { expiryDate: string }) =>
  calculateStatus(p.expiryDate, PERMIT_THRESHOLD);
