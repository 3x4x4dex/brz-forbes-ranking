
import React, { useState, useEffect } from 'react';
import { Check, X, CreditCard, Clock, AlertCircle, TrendingDown, Copy, Users, Wallet, ShieldCheck, User } from 'lucide-react';
import { WithdrawRequest, SiteUser } from '../types';
import { supabase } from '../supabaseClient';

interface AdminPanelProps {
  requests: WithdrawRequest[];
  onUpdate: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ requests, onUpdate }) => {
  const [tab, setTab] = useState<'withdraws' | 'users'>('withdraws');
  const [pendingUsers, setPendingUsers] = useState<SiteUser[]>([]);
  const [processingId, setProcessingId] = useState<number | string | null>(null);
  const [copiedId, setCopiedId] = useState<number | string | null>(null);

  const fetchPendingUsers = async () => {
    const { data } = await supabase
      .from('site_users')
      .select('*')
      .eq('status', 'pending');
    setPendingUsers(data || []);
  };

  useEffect(() => {
    if (tab === 'users') fetchPendingUsers();
  }, [tab]);

  const handleWithdraw = async (id: number, status: 'approved' | 'denied') => {
    setProcessingId(id);
    try {
      const { error } = await supabase.from('withdraw_requests').update({ status }).eq('id', id);
      if (error) throw error;
      onUpdate();
    } catch (err) { alert("Erro ao processar."); }
    finally { setProcessingId(null); }
  };

  const handleUserApproval = async (id: string, status: 'approved' | 'denied') => {
    setProcessingId(id);
    try {
      const { error } = await supabase.from('site_users').update({ status }).eq('id', id);
      if (error) throw error;
      fetchPendingUsers();
    } catch (err) { alert("Erro ao processar usuário."); }
    finally { setProcessingId(null); }
  };

  const copyToClipboard = (text: string, id: number | string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Tab Navigation */}
      <div className="flex gap-2 p-1.5 bg-white/5 rounded-2xl w-fit border border-white/5">
        <button 
          onClick={() => setTab('withdraws')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'withdraws' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:text-white'}`}
        >
          <Wallet size={14} /> Saques ({requests.length})
        </button>
        <button 
          onClick={() => setTab('users')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'users' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:text-white'}`}
        >
          <Users size={14} /> Membros ({pendingUsers.length})
        </button>
      </div>

      {tab === 'withdraws' ? (
        <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl">
          <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
            <h3 className="text-lg font-black uppercase tracking-tighter text-white italic">Fila de Saques</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <th className="px-8 py-5">Jogador</th>
                  <th className="px-8 py-5">Chave PIX</th>
                  <th className="px-8 py-5">Valor</th>
                  <th className="px-8 py-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {requests.length === 0 ? (
                  <tr><td colSpan={4} className="px-8 py-20 text-center opacity-30 uppercase text-xs font-bold tracking-widest">Nenhum saque pendente</td></tr>
                ) : (
                  requests.map((req) => (
                    <tr key={req.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                           <User size={14} className="text-emerald-500" />
                           <span className="text-sm font-bold text-white">{req.mta_login}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase">Ref: #{req.id}</span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-white tracking-tight">{req.pix_key}</span>
                          <button onClick={() => copyToClipboard(req.pix_key, req.id)} className={`p-1.5 rounded-lg transition-all ${copiedId === req.id ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-400'}`}>
                            {copiedId === req.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-lg font-black text-emerald-500">R$ {req.amount.toLocaleString()}</td>
                      <td className="px-8 py-6 flex justify-end gap-2">
                        <button disabled={processingId === req.id} onClick={() => handleWithdraw(req.id, 'denied')} className="h-10 w-10 rounded-xl bg-red-500/10 text-red-500 border border-red-500/10 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"><X size={18} /></button>
                        <button disabled={processingId === req.id} onClick={() => handleWithdraw(req.id, 'approved')} className="h-10 px-6 rounded-xl bg-emerald-600 text-white font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-all">Aprovar</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl animate-in fade-in duration-300">
          {/* ... (Approval of Members remains same) */}
          <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
            <h3 className="text-lg font-black uppercase tracking-tighter text-white italic">Aprovação de Membros</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <th className="px-8 py-5">MTA Login</th>
                  <th className="px-8 py-5">Serial</th>
                  <th className="px-8 py-5">E-mail</th>
                  <th className="px-8 py-5 text-right">Decisão</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pendingUsers.length === 0 ? (
                  <tr><td colSpan={4} className="px-8 py-20 text-center opacity-30 uppercase text-xs font-bold tracking-widest">Nenhuma conta pendente</td></tr>
                ) : (
                  pendingUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-8 py-6"><span className="text-sm font-bold text-emerald-400">{user.mta_login}</span></td>
                      <td className="px-8 py-6">
                         <div className="flex items-center gap-2">
                           <span className="font-mono text-slate-500 text-xs truncate max-w-[120px]">{user.mta_serial}</span>
                           <button onClick={() => copyToClipboard(user.mta_serial, user.id)} className="p-1 text-slate-600 hover:text-white transition-colors"><Copy size={12}/></button>
                         </div>
                      </td>
                      <td className="px-8 py-6 text-slate-400 text-sm">{user.email}</td>
                      <td className="px-8 py-6 flex justify-end gap-2">
                        <button disabled={processingId === user.id} onClick={() => handleUserApproval(user.id, 'denied')} className="h-10 w-10 rounded-xl bg-red-500/10 text-red-500 border border-red-500/10 hover:bg-red-500 hover:text-white flex items-center justify-center"><X size={18} /></button>
                        <button disabled={processingId === user.id} onClick={() => handleUserApproval(user.id, 'approved')} className="h-10 px-6 rounded-xl bg-emerald-600 text-white font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-all">Aceitar Jogador</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
