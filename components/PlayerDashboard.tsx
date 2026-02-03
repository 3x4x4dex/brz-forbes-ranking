
import React from 'react';
import { 
  Wallet, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  TrendingUp, 
  Activity,
  ChevronRight
} from 'lucide-react';
import { ClientData, WithdrawRequest, AuthUser } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface PlayerDashboardProps {
  user: AuthUser;
  stats: ClientData | null;
  history: WithdrawRequest[];
}

export const PlayerDashboard: React.FC<PlayerDashboardProps> = ({ user, stats, history }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const totalWithdrawn = history
    .filter(h => h.status === 'approved')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const pendingAmount = history
    .filter(h => h.status === 'pending')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const statsData = [
    { name: 'Aprovados', value: history.filter(h => h.status === 'approved').length },
    { name: 'Pendentes', value: history.filter(h => h.status === 'pending').length },
    { name: 'Negados', value: history.filter(h => h.status === 'denied').length },
  ];

  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Resumo do Jogador */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-[2rem] p-8 shadow-2xl shadow-emerald-900/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
            <Wallet size={120} />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-200/80 mb-2">Saldo em Rus</p>
            <h3 className="text-4xl font-black text-white italic tracking-tighter">
              {formatCurrency(stats?.rus || 0)}
            </h3>
            <div className="mt-6 flex items-center gap-2 text-emerald-200/60 text-xs font-bold uppercase tracking-widest">
              <Activity size={14} />
              Conta Vinculada: {user.mta_login}
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 italic">Performance de Saques</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-black text-white">{history.filter(h => h.status === 'approved').length}</p>
              <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Sucessos</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">{formatCurrency(totalWithdrawn)}</p>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Total Líquido</p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 flex flex-col justify-center items-center">
           <div className="h-24 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie data={statsData} innerRadius={25} outerRadius={35} paddingAngle={5} dataKey="value">
                   {statsData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Pie>
                 <Tooltip />
               </PieChart>
             </ResponsiveContainer>
           </div>
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-2">Distribuição de Status</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Histórico Recente */}
        <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden">
          <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-widest text-white italic">Histórico de Transações</h3>
            <TrendingUp size={16} className="text-emerald-500" />
          </div>
          <div className="p-4 space-y-3">
            {history.length === 0 ? (
              <div className="py-20 text-center opacity-20 uppercase text-[10px] font-black tracking-[0.5em]">Nenhum Saque Registrado</div>
            ) : (
              history.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-white/[0.03] border border-white/5 rounded-2xl hover:bg-white/[0.06] transition-all group">
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                      item.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                      item.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'
                    }`}>
                      {item.status === 'approved' ? <CheckCircle2 size={18} /> : 
                       item.status === 'pending' ? <Clock size={18} /> : <XCircle size={18} />}
                    </div>
                    <div>
                      <p className="text-xs font-black text-white uppercase tracking-tighter">Saque Rus</p>
                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">#{item.id} • PIX</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-white">{formatCurrency(item.amount)}</p>
                    <p className={`text-[9px] font-bold uppercase tracking-widest ${
                      item.status === 'approved' ? 'text-emerald-500' :
                      item.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                    }`}>{item.status}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Analytics Card */}
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 opacity-5">
              <TrendingUp size={160} />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8 italic">Volume em Processamento</h4>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-2">
                  <p className="text-xs font-bold text-slate-400">Total Solicitado</p>
                  <p className="text-xl font-black text-white">{formatCurrency(totalWithdrawn + pendingAmount)}</p>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${(totalWithdrawn / (totalWithdrawn + pendingAmount || 1)) * 100}%` }}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6 pt-4">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                   <p className="text-[9px] font-black text-emerald-500 uppercase mb-1">Taxa de Sucesso</p>
                   <p className="text-xl font-black text-white">
                     {history.length ? Math.round((history.filter(h => h.status === 'approved').length / history.length) * 100) : 0}%
                   </p>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                   <p className="text-[9px] font-black text-yellow-500 uppercase mb-1">Pendente</p>
                   <p className="text-xl font-black text-white">{formatCurrency(pendingAmount)}</p>
                </div>
              </div>

              <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                <p className="text-[10px] font-bold text-emerald-500/70 uppercase tracking-widest text-center italic">
                  As solicitações de saque devem ser realizadas diretamente no servidor MTA.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
