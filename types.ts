
export interface ClientData {
  id: string | number;
  user?: string;
  rus?: number;
  job?: string;
  total_wealth: number;
}

export interface WithdrawRequest {
  id: number;
  amount: number;
  pix_key: string;
  mta_login: string; // Adicionado para vincular ao usuário
  status: 'pending' | 'approved' | 'denied';
  created_at?: string;
}

export interface SiteUser {
  id: string;
  mta_login: string;
  mta_serial: string;
  email: string;
  status: 'pending' | 'approved' | 'denied';
  created_at: string;
}

export interface EconomicReport {
  summary: string;
  topTrend: string;
  inequalityScore: string;
}

export interface AuthUser {
  id?: string;
  email: string;
  role: string;
  mta_login?: string;
  status?: string;
}
