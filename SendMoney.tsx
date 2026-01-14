
import React, { useState, useMemo } from 'react';
import { User, Transaction, TransactionType, TransactionStatus, KYCStatus } from '../types';
import { mockDb } from '../services/mockApi';

interface SendMoneyViewProps {
  user: User;
  users: User[];
  transactions: Transaction[];
  onRefresh: () => void;
}

const SendMoneyView: React.FC<SendMoneyViewProps> = ({ user, users, transactions, onRefresh }) => {
  const [recipientQuery, setRecipientQuery] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRecipientList, setShowRecipientList] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');

  const selectedRecipient = useMemo(() => {
    return users.find(u => u.id !== user.id && (u.email === recipientQuery || u.phone === recipientQuery));
  }, [recipientQuery, users, user.id]);

  const filteredRecipients = useMemo(() => {
    if (!recipientQuery || selectedRecipient) return [];
    return users.filter(u => u.id !== user.id && (u.name.toLowerCase().includes(recipientQuery.toLowerCase()) || u.phone.includes(recipientQuery))).slice(0, 5);
  }, [recipientQuery, users, user.id, selectedRecipient]);

  const handleInitialSend = (e: React.FormEvent) => {
    e.preventDefault();
    // KYC requirement removed as requested
    if (!selectedRecipient) return alert("Select a recipient.");
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return alert("Invalid amount");
    if (amt > user.balance) return alert("Insufficient balance");
    
    setShowPinModal(true);
  };

  const confirmSend = () => {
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
        recipientId: selectedRecipient!.id,
        recipientName: selectedRecipient!.name,
        type: TransactionType.SEND_MONEY,
        method: 'Wallet Transfer',
        amount: amt,
        accountNumber: selectedRecipient!.phone,
        status: TransactionStatus.PENDING,
        timestamp: new Date().toISOString(),
        note: note
      };

      mockDb.addTransaction(newTx);
      setLoading(false);
      setAmount('');
      setRecipientQuery('');
      setNote('');
      setPin('');
      onRefresh();
      alert("Sent successfully! Awaiting admin approval.");
    }, 1000);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      {/* KYC Warning Banner */}
      {user.kycStatus !== KYCStatus.APPROVED && (
        <div className="bg-amber-50 border border-amber-200 rounded-[2rem] p-4 text-center">
           <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest leading-relaxed">
             Notice: Sending money without KYC verification is allowed, but high-volume transactions may require approval delay.
           </p>
        </div>
      )}

      <div className="text-center">
         <h2 className="text-2xl font-black text-gray-800 tracking-tight">Send Money</h2>
         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Secure Wallet Transfer</p>
      </div>

      <div className="space-y-6">
        <div className="relative">
          <input type="text" value={recipientQuery} onChange={e => { setRecipientQuery(e.target.value); setShowRecipientList(true); }} 
            className="w-full bg-white/70 backdrop-blur-md border-2 border-white/40 rounded-3xl p-5 text-sm font-bold focus:border-[#0059b3] shadow-xl outline-none" placeholder="Enter phone or email..." />
          
          {showRecipientList && filteredRecipients.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white/90 backdrop-blur-2xl rounded-3xl mt-2 shadow-2xl z-20 overflow-hidden border border-white/40">
              {filteredRecipients.map(r => (
                <button key={r.id} onClick={() => { setRecipientQuery(r.phone); setShowRecipientList(false); }} className="w-full p-4 flex items-center gap-3 hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 text-left">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center font-black text-[#0059b3]">{r.name[0]}</div>
                  <div><p className="text-xs font-black">{r.name}</p><p className="text-[9px] text-gray-400 font-bold uppercase">{r.phone}</p></div>
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleInitialSend} className="space-y-6">
          {selectedRecipient && (
            <div className="bg-gradient-to-r from-[#0059b3] to-[#0074e8] p-5 rounded-[2rem] text-white flex items-center gap-4 animate-in zoom-in-95 shadow-xl">
               <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl">👤</div>
               <div className="flex-1 min-w-0">
                  <p className="text-[9px] font-black text-white/60 uppercase tracking-widest mb-1">To</p>
                  <p className="text-sm font-black truncate">{selectedRecipient.name}</p>
               </div>
               <button type="button" onClick={() => setRecipientQuery('')} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">×</button>
            </div>
          )}

          <div className="space-y-4">
            <input required type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-white/60 backdrop-blur-md border-2 border-white/40 rounded-[2rem] p-6 text-3xl font-black focus:border-[#0059b3] outline-none shadow-xl" placeholder="0.00" />
            <input type="text" value={note} onChange={e => setNote(e.target.value)} className="w-full bg-white/60 border-2 border-white/40 rounded-3xl p-5 text-sm font-bold outline-none shadow-xl" placeholder="Add a note (optional)" />
          </div>

          <button disabled={loading || !selectedRecipient} className="w-full py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.25em] bg-[#0059b3] text-white shadow-xl active:scale-95 disabled:opacity-50 transition-all">
            {loading ? 'Sending...' : 'Send Now'}
          </button>
        </form>
      </div>

      {showPinModal && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-2xl rounded-[3rem] p-8 w-full max-w-sm space-y-8 shadow-2xl animate-in zoom-in-95">
            <div className="text-center">
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Wallet PIN</h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Finalize your transfer</p>
            </div>
            <div className="flex justify-center gap-4">
               {[...Array(4)].map((_, i) => (
                 <div key={i} className={`w-4 h-4 rounded-full border-2 transition-all ${pin.length > i ? 'bg-[#0059b3] border-[#0059b3] scale-125' : 'bg-transparent border-gray-100'}`}></div>
               ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '✓'].map(n => (
                <button key={n} type="button" onClick={() => {
                  if (n === 'C') setPin('');
                  else if (n === '✓') confirmSend();
                  else if (pin.length < 4) setPin(p => p + n);
                }} className="h-14 bg-white/50 border border-white/20 rounded-2xl text-xl font-black text-gray-700 active:bg-blue-50 transition-all">{n}</button>
              ))}
            </div>
            <button onClick={() => setShowPinModal(false)} className="w-full py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SendMoneyView;
