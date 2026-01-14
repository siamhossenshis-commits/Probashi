
import React, { useState } from 'react';
import { User, Transaction, TransactionType, TransactionStatus, KYCStatus, AppSettings } from '../types';
import { mockDb } from '../services/mockApi';
import { METHODS, getPaymentIcon } from '../constants';

interface WalletViewProps {
  user: User;
  transactions: Transaction[];
  settings: AppSettings;
  onRefresh: () => void;
}

const WalletView: React.FC<WalletViewProps> = ({ user, transactions, settings, onRefresh }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.ADD_MONEY);
  const [method, setMethod] = useState(METHODS[0].name);
  const [amount, setAmount] = useState('');
  const [account, setAccount] = useState('');
  const [trxId, setTrxId] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // KYC requirement removed as requested
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return alert("Invalid amount");
    if (type === TransactionType.WITHDRAW && amt > user.balance) return alert("Insufficient balance");
    
    setShowPinModal(true);
  };

  const confirmTransaction = () => {
    if (pin !== user.pin) {
      alert("Incorrect PIN!");
      setPin('');
      return;
    }

    setLoading(true);
    setShowPinModal(false);
    
    setTimeout(() => {
      const amt = parseFloat(amount);
      const newTx: Transaction = {
        id: Math.random().toString(36).substr(2, 9),
        userId: user.id,
        userName: user.name,
        type,
        method,
        amount: amt,
        accountNumber: account,
        transactionId: trxId,
        status: TransactionStatus.PENDING,
        timestamp: new Date().toISOString()
      };

      if (type === TransactionType.WITHDRAW) {
        mockDb.updateUser(user.id, { balance: user.balance - amt });
      }

      mockDb.addTransaction(newTx);
      setLoading(false);
      setAmount('');
      setAccount('');
      setTrxId('');
      setPin('');
      onRefresh();
      alert("Submitted! Please wait for admin approval.");
    }, 1000);
  };

  const methodDetails = settings.methodDetails[method] || [];

  return (
    <div className="p-5 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      {/* KYC Warning - Optional Info */}
      {user.kycStatus !== KYCStatus.APPROVED && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-4 flex items-center gap-3">
           <span className="text-xl">⚠️</span>
           <p className="text-[9px] font-black text-amber-700 uppercase tracking-widest">KYC Unverified: You can still transact, but verification is recommended for higher limits.</p>
        </div>
      )}

      {/* Premium Tabbed Interface */}
      <div className="bg-white/80 backdrop-blur-2xl p-1.5 rounded-[2.5rem] border border-white/50 flex shadow-2xl shadow-blue-500/5">
        <button 
          onClick={() => setType(TransactionType.ADD_MONEY)} 
          className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${type === TransactionType.ADD_MONEY ? 'bg-[#0059b3] text-white shadow-xl shadow-blue-900/20' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Add Money
        </button>
        <button 
          onClick={() => setType(TransactionType.WITHDRAW)} 
          className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${type === TransactionType.WITHDRAW ? 'bg-[#0059b3] text-white shadow-xl shadow-blue-900/20' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" /></svg>
          Withdraw
        </button>
      </div>

      <form onSubmit={handleInitialSubmit} className="space-y-8">
        {/* Method Selection Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Select Method</h4>
            <span className="text-[8px] font-bold text-blue-500 uppercase">Step 1 of 2</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {METHODS.map(m => (
              <button 
                key={m.name} 
                type="button" 
                onClick={() => setMethod(m.name)} 
                className={`p-6 border-2 rounded-[2.5rem] flex flex-col items-center gap-4 transition-all relative overflow-hidden group shadow-sm ${method === m.name ? 'border-[#0059b3] bg-blue-50/30 ring-4 ring-blue-500/5' : 'border-white bg-white/70 hover:border-blue-100 hover:bg-white'}`}
              >
                <div className="w-14 h-14 flex items-center justify-center transform group-active:scale-90 transition-transform">
                   {getPaymentIcon(m.name, "w-full h-full rounded-2xl shadow-md", settings.methodIcons)}
                </div>
                <span className={`text-[11px] font-black uppercase tracking-tight ${method === m.name ? 'text-[#0059b3]' : 'text-gray-400'}`}>{m.name}</span>
                {method === m.name && (
                  <div className="absolute top-3 right-3 w-4 h-4 bg-[#0059b3] rounded-full flex items-center justify-center animate-in zoom-in">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="white" className="w-2.5 h-2.5"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Details Container */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-[#0059b3] to-[#003d7a] p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
             <div className="absolute top-[-30%] right-[-10%] w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all"></div>
             
             <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3 group-hover:rotate-0 transition-transform">
                     {getPaymentIcon(method, "w-8 h-8", settings.methodIcons)}
                  </div>
                  <div>
                    <h5 className="text-[12px] font-black uppercase tracking-widest">{method} {type === TransactionType.ADD_MONEY ? 'Payment Info' : 'Cash Out Info'}</h5>
                    <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest mt-0.5">Please {type === TransactionType.ADD_MONEY ? 'Send Money to' : 'Withdraw from'} these accounts</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {methodDetails.length === 0 ? (
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                       <p className="text-[10px] font-black text-white/40 uppercase">No details available for this method</p>
                    </div>
                  ) : (
                    methodDetails.map((detail, idx) => (
                      <div key={idx} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-5 flex items-center justify-between group/item hover:bg-white/15 transition-all">
                        <div className="space-y-1">
                          <p className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em]">{detail.label}</p>
                          <p className="text-base font-black tracking-tight">{detail.value}</p>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => { navigator.clipboard.writeText(detail.value); alert('Number Copied!'); }} 
                          className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white text-white hover:text-[#0059b3] active:scale-90 transition-all border border-white/10"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" /></svg>
                        </button>
                      </div>
                    ))
                  )}
                </div>
             </div>
          </div>

          {/* Form Inputs */}
          <div className="space-y-5 px-1">
             <div className="flex items-center justify-between px-2">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Transaction Details</h4>
                <span className="text-[8px] font-bold text-blue-500 uppercase">Step 2 of 2</span>
             </div>

             <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#0059b3] transition-colors">
                   <span className="text-xl font-black">৳</span>
                </div>
                <input 
                  required 
                  type="number" 
                  value={amount} 
                  onChange={e => setAmount(e.target.value)} 
                  className="w-full bg-white border-2 border-white rounded-[2.5rem] pl-14 pr-20 py-7 text-3xl font-black focus:border-[#0059b3] outline-none transition-all shadow-xl shadow-blue-500/5 placeholder:text-gray-200" 
                  placeholder="0.00" 
                />
                <span className="absolute right-8 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300 uppercase tracking-widest">BDT</span>
             </div>

             <div className="space-y-4">
                <div className="relative">
                   <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" /></svg>
                   </div>
                   <input 
                    required 
                    type="text" 
                    value={account} 
                    onChange={e => setAccount(e.target.value)} 
                    className="w-full bg-white border-2 border-white rounded-3xl pl-14 pr-6 py-5 text-sm font-bold focus:border-[#0059b3] outline-none shadow-xl shadow-blue-500/5" 
                    placeholder={type === TransactionType.ADD_MONEY ? "Sender Number" : "Recipient Number"} 
                   />
                </div>

                {type === TransactionType.ADD_MONEY && (
                  <div className="relative animate-in slide-in-from-top-4">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300">
                       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.375c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" /></svg>
                    </div>
                    <input 
                      type="text" 
                      value={trxId} 
                      onChange={e => setTrxId(e.target.value)} 
                      className="w-full bg-white border-2 border-white rounded-3xl pl-14 pr-6 py-5 text-sm font-bold focus:border-[#0059b3] outline-none shadow-xl shadow-blue-500/5" 
                      placeholder="TrxID / Transaction ID" 
                    />
                  </div>
                )}
             </div>
          </div>
        </div>

        <button 
          disabled={loading} 
          className={`w-full py-6 rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.3em] transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3 border-4 border-white/20 ${loading ? 'bg-gray-400' : 'bg-[#2ecc71] text-white hover:bg-[#27ae60]'}`}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Processing Request
            </>
          ) : `Confirm ${type === TransactionType.ADD_MONEY ? 'Deposit' : 'Withdrawal'}`}
        </button>
      </form>

      {/* Helper Information */}
      <div className="bg-white/40 p-6 rounded-[2.5rem] border border-white/60 flex items-start gap-4">
         <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-[#0059b3]"><path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" /></svg>
         </div>
         <p className="text-[9px] text-gray-400 font-bold leading-relaxed">
            All transaction requests are processed manually for maximum security. Typical processing time is 5-15 minutes. Ensure your TrxID is correct to avoid delays.
         </p>
      </div>

      {/* PIN Verification Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-xl flex items-end justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-t-[3.5rem] p-10 pb-14 w-full max-w-sm space-y-10 shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
            <div className="text-center space-y-2">
               <div className="w-16 h-16 bg-blue-50 rounded-[1.5rem] flex items-center justify-center mx-auto mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8 text-[#0059b3]"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>
               </div>
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Wallet Security PIN</h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Enter PIN to authorize ৳{parseFloat(amount).toLocaleString()}</p>
            </div>
            
            <div className="flex justify-center gap-5">
               {[...Array(4)].map((_, i) => (
                 <div key={i} className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ${pin.length > i ? 'bg-[#0059b3] border-[#0059b3] scale-125' : 'bg-transparent border-gray-100'}`}></div>
               ))}
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '✓'].map(n => (
                <button 
                  key={n} 
                  type="button" 
                  onClick={() => {
                    if (n === 'C') setPin('');
                    else if (n === '✓') confirmTransaction();
                    else if (pin.length < 4) setPin(p => p + n);
                  }} 
                  className="h-16 bg-gray-50 border border-gray-100 rounded-3xl text-2xl font-black text-gray-700 active:bg-blue-50 active:text-[#0059b3] active:scale-90 transition-all flex items-center justify-center"
                >
                  {n === '✓' ? <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-6 h-6 text-green-500"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg> : n}
                </button>
              ))}
            </div>

            <button onClick={() => setShowPinModal(false)} className="w-full py-2 text-[10px] font-black text-gray-300 hover:text-gray-500 uppercase tracking-[0.4em] transition-colors">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletView;
