
import React, { useState } from 'react';
import { User, Transaction, AppSettings, AppNotification, KYCStatus } from '../types';
import { Icons } from '../constants';
import { translations, Language } from '../translations';

interface UserDashboardProps {
  user: User;
  transactions: Transaction[];
  notifications: AppNotification[];
  settings: AppSettings;
  onNavigate: (view: any) => void;
  onRefresh: () => void;
  language: Language;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user, settings, onNavigate, language }) => {
  const [showBalance, setShowBalance] = useState(false);
  const t = (key: keyof typeof translations['en']) => translations[language][key] || key;

  return (
    <div className="p-4 space-y-6 animate-in fade-in pb-10">
      {settings.announcement && (
        <div className="bg-[#0059b3]/5 border border-[#0059b3]/10 rounded-2xl p-3 overflow-hidden shadow-sm">
           <p className="text-[10px] font-black text-[#0059b3] whitespace-nowrap animate-marquee">
             {settings.announcement} &nbsp; • &nbsp; {settings.announcement}
           </p>
        </div>
      )}

      {/* Pending Approval Banner */}
      {user.kycStatus === KYCStatus.PENDING && (
        <div className="bg-amber-50 border border-amber-100 rounded-[2rem] p-4 flex items-center gap-4 animate-in slide-in-from-top-4">
           <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm border border-amber-50 animate-pulse">⏳</div>
           <div>
              <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Account Under Review</p>
              <p className="text-[8px] font-bold text-amber-500/70 uppercase">Full access will be available soon</p>
           </div>
           <button onClick={() => onNavigate('support')} className="ml-auto text-[8px] font-black bg-white px-3 py-1.5 rounded-lg border border-amber-100 text-amber-600 uppercase">Support</button>
        </div>
      )}

      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div onClick={() => onNavigate('profile')} className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#0059b3] font-black text-xl border border-gray-100 cursor-pointer active:scale-90 transition-transform">
            {user.profilePhoto ? <img src={user.profilePhoto} className="w-full h-full object-cover rounded-2xl" /> : user.name[0]}
          </div>
          <div>
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{t('greeting')},</p>
            <h2 className="text-lg font-black text-gray-800 tracking-tight">{user.name}</h2>
          </div>
        </div>
        <div className="flex gap-2">
           <button onClick={() => onNavigate('support')} className="p-2.5 rounded-xl bg-white border border-gray-100 text-gray-400 shadow-sm transition-all active:scale-90">
              <Icons.Support className="w-5 h-5" />
           </button>
           <button onClick={() => onNavigate('profile')} className="p-2.5 rounded-xl bg-white border border-gray-100 text-[#0059b3] shadow-sm transition-all active:scale-90">
              <Icons.User className="w-5 h-5" />
           </button>
        </div>
      </div>

      <div 
        onClick={() => setShowBalance(!showBalance)}
        className="w-full bg-[#0059b3] rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-900/20 relative overflow-hidden transition-all active:scale-[0.98] cursor-pointer group"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10 group-active:scale-110 transition-transform duration-500"></div>
        <div className="relative z-10 flex flex-col items-center">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-2">Main Balance</p>
          <div className="flex items-center gap-3">
             <span className="text-4xl font-black tracking-tighter">
               {showBalance ? `৳${user.balance.toLocaleString()}` : '৳ • • • •'}
             </span>
          </div>
          <span className="text-[8px] font-black uppercase mt-4 tracking-widest bg-white/10 px-5 py-2 rounded-full border border-white/10 shadow-inner group-active:bg-white/20 transition-colors">
            {showBalance ? 'Hide' : 'Tap to View'}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Quick Services</h3>
        <div className="grid grid-cols-4 gap-4">
           <ActionBtn icon={<Icons.AddMoney className="w-6 h-6" />} label="Deposit" color="bg-blue-50 text-blue-600" onClick={() => onNavigate('wallet')} />
           <ActionBtn icon={<Icons.Withdraw className="w-6 h-6" />} label="Withdraw" color="bg-green-50 text-green-600" onClick={() => onNavigate('wallet')} />
           <ActionBtn icon={<Icons.Send className="w-6 h-6" />} label="Send" color="bg-purple-50 text-purple-600" onClick={() => onNavigate('send')} />
           <ActionBtn icon={<Icons.Utility className="w-6 h-6" />} label="Utility" color="bg-orange-50 text-orange-600" onClick={() => onNavigate('utility')} />
           
           <ActionBtn icon={<Icons.Offers className="w-6 h-6" />} label="Offers" color="bg-pink-50 text-pink-600" onClick={() => onNavigate('offers')} />
           <ActionBtn icon={<Icons.Refer className="w-6 h-6" />} label="Referral" color="bg-amber-50 text-amber-600" onClick={() => onNavigate('referral')} />
           <ActionBtn icon={<Icons.Tickets className="w-6 h-6" />} label="Tickets" color="bg-cyan-50 text-cyan-600" onClick={() => onNavigate('ticketing')} />
           <ActionBtn icon={<Icons.Support className="w-6 h-6" />} label="Support" color="bg-gray-50 text-gray-600" onClick={() => onNavigate('support')} />
        </div>
      </div>

      <div onClick={() => onNavigate('referral')} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer transition-all active:scale-[0.98] group">
         <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 text-2xl border border-amber-100 shadow-inner group-hover:rotate-6 transition-transform">🎁</div>
            <div>
               <p className="text-xs font-black text-gray-800">Refer & Earn Bonus</p>
               <p className="text-[9px] font-bold text-gray-400 uppercase">Code: {user.referralCode}</p>
            </div>
         </div>
         <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-amber-50 group-hover:text-amber-500 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
         </div>
      </div>
    </div>
  );
};

const ActionBtn: React.FC<{ icon: React.ReactNode; label: string; color: string; onClick: () => void }> = ({ icon, label, color, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-2 group">
    <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center shadow-sm border border-white transition-all duration-200 group-active:scale-90 group-active:opacity-80 group-hover:shadow-md`}>
      {icon}
    </div>
    <span className="text-[8px] font-black text-gray-500 uppercase tracking-tighter text-center transition-opacity group-active:opacity-70">{label}</span>
  </button>
);

export default UserDashboard;
