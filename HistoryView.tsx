
import React, { useState, useMemo } from 'react';
import { User, Transaction, TransactionType, TransactionStatus, AppSettings } from '../types';
import { METHODS, getPaymentIcon } from '../constants';

interface HistoryViewProps {
  user: User;
  transactions: Transaction[];
  settings: AppSettings;
  isAdminView?: boolean;
}

const HistoryView: React.FC<HistoryViewProps> = ({ user, transactions, settings, isAdminView = false }) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterMethod, setFilterMethod] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (!isAdminView && tx.userId !== user.id) return false;
      if (filterType !== 'ALL' && tx.type !== filterType) return false;
      if (filterMethod !== 'ALL' && tx.method !== filterMethod) return false;

      if (startDate) {
        const txDate = new Date(tx.timestamp).getTime();
        const start = new Date(startDate).getTime();
        if (txDate < start) return false;
      }
      if (endDate) {
        const txDate = new Date(tx.timestamp).getTime();
        const end = new Date(endDate).getTime();
        if (txDate > end + 86400000) return false; 
      }

      return true;
    });
  }, [transactions, user.id, isAdminView, filterType, filterMethod, startDate, endDate]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied: ' + text);
  };

  return (
    <div className="p-4 space-y-6 pb-24 animate-in fade-in duration-500">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-xl font-black text-gray-800">Transaction History</h2>
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${showFilters ? 'bg-[#0059b3] text-white shadow-lg shadow-blue-500/20' : 'bg-gray-100 text-gray-400'}`}
        >
          {showFilters ? 'Hide Filters' : 'Filters'}
        </button>
      </div>

      {showFilters && (
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 space-y-4 animate-in slide-in-from-top-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Type</label>
              <select 
                value={filterType} 
                onChange={e => setFilterType(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-[10px] font-bold outline-none"
              >
                <option value="ALL">All Types</option>
                <option value={TransactionType.ADD_MONEY}>Cash In</option>
                <option value={TransactionType.WITHDRAW}>Withdraw</option>
                <option value={TransactionType.SEND_MONEY}>Send Money</option>
              </select>
            </div>
            <div>
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Method</label>
              <select 
                value={filterMethod} 
                onChange={e => setFilterMethod(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-[10px] font-bold outline-none"
              >
                <option value="ALL">All Methods</option>
                {METHODS.map(m => (
                  <option key={m.name} value={m.name}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Start Date</label>
              <input 
                type="date" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-[10px] font-bold outline-none"
              />
            </div>
            <div>
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">End Date</label>
              <input 
                type="date" 
                value={endDate} 
                onChange={e => setEndDate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-[10px] font-bold outline-none"
              />
            </div>
          </div>
          <button 
            onClick={() => {
              setFilterType('ALL');
              setFilterMethod('ALL');
              setStartDate('');
              setEndDate('');
            }}
            className="w-full py-3 rounded-xl bg-gray-100 text-gray-400 text-[10px] font-black uppercase tracking-widest"
          >
            Clear Filters
          </button>
        </div>
      )}

      <div className="space-y-4">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-gray-200 text-gray-400 text-xs italic">
            No transactions match your criteria.
          </div>
        ) : (
          filteredTransactions.map(tx => {
            const isSelf = tx.userId === user.id;
            return (
              <div 
                key={tx.id} 
                className={`p-5 rounded-[2.5rem] flex flex-col border transition-all duration-300 shadow-sm ${
                  isSelf 
                    ? 'bg-white border-blue-100 border-l-[6px] border-l-[#0059b3]' 
                    : 'bg-white border-gray-50 border-l-[6px] border-l-gray-100'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={`w-12 h-12 rounded-2xl bg-gray-50 shadow-sm flex items-center justify-center p-2 shrink-0 border border-gray-100`}>
                       {getPaymentIcon(tx.method, "w-8 h-8", settings.methodIcons)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs font-black text-gray-800 uppercase tracking-tight">
                          {tx.type === TransactionType.ADD_MONEY ? 'Cash In' : tx.type === TransactionType.SEND_MONEY ? 'Sent Money' : 'Withdraw'}
                        </p>
                        {isAdminView && <span className="text-[7px] font-black uppercase px-2 py-0.5 rounded-md bg-blue-50 text-[#0059b3] tracking-tighter truncate max-w-[80px]">{tx.userName}</span>}
                      </div>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter leading-none">
                         {tx.method} • {new Date(tx.timestamp).toLocaleDateString()} {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className={`text-sm font-black ${tx.type === TransactionType.ADD_MONEY ? 'text-[#2ecc71]' : 'text-gray-900'}`}>
                      {tx.type === TransactionType.ADD_MONEY ? '+' : '-'} ৳{tx.amount.toLocaleString()}
                    </p>
                    <span className={`text-[8px] font-black uppercase px-2.5 py-1 rounded-full inline-block mt-1 shadow-sm ${tx.status === TransactionStatus.APPROVED ? 'bg-green-100 text-green-600' : tx.status === TransactionStatus.REJECTED ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                      {tx.status}
                    </span>
                  </div>
                </div>

                {/* Secure Data Section */}
                <div className="grid grid-cols-1 gap-2 pt-3 border-t border-gray-50">
                   <div className="flex items-center justify-between bg-gray-50/50 rounded-2xl px-4 py-3 active:scale-[0.98] transition-all group">
                      <div className="flex flex-col">
                         <span className="text-[7px] font-black text-gray-400 uppercase tracking-[0.2em] mb-0.5">Account / Number</span>
                         <span className="text-[11px] font-black text-gray-700 tracking-tight">{tx.accountNumber}</span>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(tx.accountNumber)}
                        className="p-2 rounded-xl bg-white border border-gray-100 text-gray-400 hover:text-[#0059b3] hover:border-blue-100 transition-all shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                      </button>
                   </div>

                   {tx.transactionId && (
                     <div className="flex items-center justify-between bg-blue-50/30 rounded-2xl px-4 py-3 active:scale-[0.98] transition-all group border border-blue-50">
                        <div className="flex flex-col">
                           <span className="text-[7px] font-black text-[#0059b3]/50 uppercase tracking-[0.2em] mb-0.5">Transaction ID (TrxID)</span>
                           <span className="text-[11px] font-black text-[#0059b3] tracking-tighter">{tx.transactionId}</span>
                        </div>
                        <button 
                          onClick={() => copyToClipboard(tx.transactionId!)}
                          className="p-2 rounded-xl bg-white border border-blue-100 text-[#0059b3] hover:bg-blue-50 transition-all shadow-sm"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        </button>
                     </div>
                   )}
                </div>

                {tx.note && (
                  <div className="mt-3 px-4 py-2 bg-gray-50/50 rounded-xl border border-gray-100/50 italic">
                    <p className="text-[9px] text-gray-500 font-medium">"{tx.note}"</p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default HistoryView;
