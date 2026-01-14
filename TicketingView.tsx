
import React, { useState } from 'react';
import { User } from '../types';

const TicketingView: React.FC<{ user: User; onRefresh: () => void }> = ({ user, onRefresh }) => {
  const [tab, setTab] = useState<'bus' | 'air' | 'train'>('bus');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Searching for available " + tab + " trips from " + from + " to " + to + "...");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
         <h2 className="text-2xl font-black text-gray-800 tracking-tight">Travel & Tickets</h2>
         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Book your next journey instantly</p>
      </div>

      <div className="bg-white p-2 rounded-full border border-gray-100 shadow-sm flex overflow-hidden">
         {['bus', 'air', 'train'].map((t) => (
           <button 
            key={t}
            onClick={() => setTab(t as any)}
            className={`flex-1 py-3 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${tab === t ? 'bg-[#0059b3] text-white shadow-lg' : 'text-gray-300'}`}
           >
             {t}
           </button>
         ))}
      </div>

      <form onSubmit={handleSearch} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
         <div className="space-y-4">
            <div className="relative">
               <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Origin</label>
               <input required value={from} onChange={e => setFrom(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs font-bold focus:border-[#0059b3] outline-none" placeholder="e.g. Dhaka" />
               <div className="absolute right-4 top-10 text-gray-200">📍</div>
            </div>

            <div className="flex justify-center -my-3 relative z-10">
               <button type="button" onClick={() => { const temp = from; setFrom(to); setTo(temp); }} className="w-10 h-10 bg-white border border-gray-100 rounded-full flex items-center justify-center shadow-md text-[#0059b3] hover:scale-110 active:rotate-180 transition-all">
                  ⇅
               </button>
            </div>

            <div className="relative">
               <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Destination</label>
               <input required value={to} onChange={e => setTo(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs font-bold focus:border-[#0059b3] outline-none" placeholder="e.g. Cox's Bazar" />
               <div className="absolute right-4 top-10 text-gray-200">🏁</div>
            </div>

            <div>
               <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Travel Date</label>
               <input required type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs font-bold focus:border-[#0059b3] outline-none" />
            </div>
         </div>

         <button className="w-full py-5 rounded-[2rem] bg-[#0059b3] text-white font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">
            Search Available {tab} trips
         </button>
      </form>

      <div className="space-y-3">
         <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Recent Searches</h4>
         <div className="bg-white p-5 rounded-[2rem] border border-gray-100 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
               <span className="text-xl">🚌</span>
               <div>
                  <p className="text-xs font-black text-gray-800">Dhaka to Sylhet</p>
                  <p className="text-[8px] font-bold text-gray-400 uppercase">Search date: Today</p>
               </div>
            </div>
            <button className="text-[9px] font-black text-[#0059b3] uppercase border border-blue-50 px-3 py-1.5 rounded-xl">Re-book</button>
         </div>
      </div>
    </div>
  );
};

export default TicketingView;
