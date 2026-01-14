
import React, { useState } from 'react';
import { User, KYCStatus } from '../types';

interface UtilityViewProps {
  user: User;
  onRefresh: () => void;
}

const BILLERS = [
  { id: 'elec', name: 'Electricity', icon: '⚡', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'water', name: 'Water', icon: '💧', color: 'bg-blue-100 text-blue-700' },
  { id: 'gas', name: 'Gas', icon: '🔥', color: 'bg-orange-100 text-orange-700' },
  { id: 'net', name: 'Internet', icon: '🌐', color: 'bg-purple-100 text-purple-700' },
];

const UtilityView: React.FC<UtilityViewProps> = ({ user, onRefresh }) => {
  const [selectedBiller, setSelectedBiller] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState('');
  const [amount, setAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    // KYC check removed as requested
    const amt = parseFloat(amount);
    if (amt > user.balance) {
      alert("Insufficient wallet balance.");
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      alert("Bill payment request submitted! Please wait for confirmation.");
      setSelectedBiller(null);
      setCustomerId('');
      setAmount('');
      onRefresh();
    }, 2000);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      <div className="text-center">
         <h2 className="text-2xl font-black text-gray-800 tracking-tight">Utility Payments</h2>
         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Pay bills securely from your wallet</p>
      </div>

      {!selectedBiller ? (
        <div className="grid grid-cols-2 gap-4">
          {BILLERS.map(b => (
            <button 
              key={b.id} 
              onClick={() => setSelectedBiller(b.id)}
              className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col items-center gap-4 hover:border-[#0059b3] transition-all active:scale-95"
            >
              <div className={`w-16 h-16 rounded-3xl ${b.color} flex items-center justify-center text-3xl`}>
                {b.icon}
              </div>
              <span className="text-[11px] font-black uppercase tracking-widest">{b.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <button 
            onClick={() => setSelectedBiller(null)}
            className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-[#0059b3] transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Back to Services
          </button>

          <form onSubmit={handlePay} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center gap-4 mb-4">
               <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-2xl">
                 {BILLERS.find(b => b.id === selectedBiller)?.icon}
               </div>
               <div>
                  <h4 className="text-sm font-black text-gray-800 uppercase tracking-tight">{BILLERS.find(b => b.id === selectedBiller)?.name} Payment</h4>
                  <p className="text-[9px] font-bold text-gray-400">Enter details to proceed</p>
               </div>
            </div>

            <div className="space-y-4">
               <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Customer ID / Meter No</label>
                  <input required value={customerId} onChange={e => setCustomerId(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold focus:border-[#0059b3] outline-none" placeholder="Enter ID" />
               </div>
               <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Bill Amount (BDT)</label>
                  <input required type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold focus:border-[#0059b3] outline-none" placeholder="0.00" />
                  <p className="text-[8px] font-bold text-gray-300 ml-1 mt-1">Available: ৳{user.balance.toLocaleString()}</p>
               </div>
            </div>

            <button 
              disabled={isProcessing}
              className={`w-full py-5 rounded-[2rem] bg-[#0059b3] text-white font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all ${isProcessing ? 'opacity-50' : ''}`}
            >
              {isProcessing ? 'Verifying...' : 'Pay Bill Now'}
            </button>
          </form>
        </div>
      )}

      <div className="bg-blue-50/50 p-5 rounded-[2rem] border border-blue-100 flex gap-4">
         <span className="text-xl">🛡️</span>
         <p className="text-[10px] text-[#0059b3] font-bold leading-relaxed">
            All payments are processed securely within 30 minutes. Ensure your Customer ID is correct before submitting.
         </p>
      </div>
    </div>
  );
};

export default UtilityView;
