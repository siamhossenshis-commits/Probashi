
import React, { useState, useMemo } from 'react';
import { User } from '../types';
import { mockDb } from '../services/mockApi';

interface ReferralViewProps {
  user: User;
  onRefresh: () => void;
}

const ReferralView: React.FC<ReferralViewProps> = ({ user, onRefresh }) => {
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);

  const referralStats = useMemo(() => {
    const db = mockDb.load();
    const referredUsers = db.users.filter(u => u.referredBy === user.referralCode);
    return {
      count: referredUsers.length,
      earnings: user.totalReferralEarnings || 0,
      referred: referredUsers
    };
  }, [user.referralCode, user.totalReferralEarnings]);

  const referralLink = `${window.location.origin}/signup?ref=${user.referralCode}`;
  const shareText = `Join me on Probashi Bangladesh Exchange and earn bonuses! Use my code: ${user.referralCode}`;

  const copyToClipboard = (text: string, type: 'code' | 'link') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Probashi Bangladesh Exchange',
          text: shareText,
          url: referralLink,
        });
      } catch (err) {
        console.log('Share failed', err);
      }
    } else {
      copyToClipboard(referralLink, 'link');
    }
  };

  const shareToWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + referralLink)}`;
    window.open(url, '_blank');
  };

  const shareToFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`;
    window.open(url, '_blank');
  };

  const shareToTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(referralLink)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className="text-center space-y-2">
         <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto shadow-inner border border-amber-100">
            <span className="text-4xl">🏆</span>
         </div>
         <h2 className="text-2xl font-black text-gray-800 tracking-tight">Reward Center</h2>
         <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Referral Hub & Earnings</p>
      </div>

      {/* Main Stats Card */}
      <div className="bg-gradient-to-br from-[#0059b3] to-[#003d7a] p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-[-20%] right-[-20%] w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
        <div className="relative z-10 flex flex-col items-center gap-6">
           <div className="text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-2">Total Commissions</p>
              <h3 className="text-5xl font-black tracking-tighter">৳{referralStats.earnings.toLocaleString()}</h3>
           </div>
           
           <div className="w-full h-[1px] bg-white/10"></div>
           
           <div className="grid grid-cols-2 w-full gap-4">
              <div className="text-center border-r border-white/10">
                 <p className="text-2xl font-black">{referralStats.count}</p>
                 <p className="text-[8px] font-black uppercase tracking-widest text-white/40">Active Friends</p>
              </div>
              <div className="text-center">
                 <p className="text-2xl font-black">{user.referralPercentage}%</p>
                 <p className="text-[8px] font-black uppercase tracking-widest text-white/40">Bonus Rate</p>
              </div>
           </div>
        </div>
      </div>

      {/* Sharing Controls */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Spread the Word</h4>
        <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
           <div className="flex items-center gap-3">
              <div className="flex-1 min-w-0 bg-gray-50 border border-gray-100 rounded-2xl p-4">
                 <p className="text-[9px] font-black text-gray-300 uppercase mb-1">Invite Code</p>
                 <p className="text-sm font-black text-gray-800 tracking-widest uppercase">{user.referralCode}</p>
              </div>
              <button 
                onClick={() => copyToClipboard(user.referralCode, 'code')}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${copiedType === 'code' ? 'bg-[#2ecc71] text-white' : 'bg-[#0059b3] text-white shadow-lg active:scale-90'}`}
              >
                {copiedType === 'code' ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" /></svg>
                )}
              </button>
           </div>
           
           <div className="flex flex-col gap-3">
              <button 
                onClick={handleNativeShare}
                className={`w-full py-5 rounded-2xl flex items-center justify-center gap-3 transition-all ${copiedType === 'link' ? 'bg-[#2ecc71] text-white' : 'bg-[#0059b3] text-white shadow-xl shadow-blue-500/20 active:scale-[0.98]'}`}
              >
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" /></svg>
                 <span className="text-[10px] font-black uppercase tracking-widest">{copiedType === 'link' ? 'Link Copied!' : 'Share with Friends'}</span>
              </button>

              <div className="flex justify-between gap-3">
                 <ShareButton 
                   onClick={shareToWhatsApp} 
                   bgColor="bg-[#25D366]" 
                   icon={<svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.393 0 12.031c0 2.122.54 4.193 1.564 6.03l-1.66 6.062 6.204-1.627A11.753 11.753 0 0012.05 24c6.632 0 12.028-5.391 12.031-12.031a11.815 11.815 0 00-3.528-8.503"/></svg>} 
                   label="WhatsApp" 
                 />
                 <ShareButton 
                   onClick={shareToFacebook} 
                   bgColor="bg-[#1877F2]" 
                   icon={<svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>} 
                   label="Facebook" 
                 />
                 <ShareButton 
                   onClick={shareToTwitter} 
                   bgColor="bg-[#000000]" 
                   icon={<svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.134l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>} 
                   label="X / Twitter" 
                 />
              </div>
           </div>
        </div>
      </div>

      {/* Referral Activity */}
      <div className="space-y-4">
         <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Friend Activity</h4>
         <div className="space-y-3">
            {referralStats.referred.length === 0 ? (
               <div className="bg-white p-10 rounded-[2.5rem] border border-dashed border-gray-200 text-center flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-xl grayscale opacity-50">👥</div>
                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No friends referred yet</p>
               </div>
            ) : (
               referralStats.referred.map(r => (
                  <div key={r.id} className="bg-white p-4 rounded-3xl border border-gray-100 flex items-center justify-between shadow-sm">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center font-black text-[#0059b3] text-sm">{r.name[0]}</div>
                        <div>
                           <p className="text-xs font-black text-gray-800">{r.name}</p>
                           <p className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter">Member since {new Date(r.createdAt).toLocaleDateString()}</p>
                        </div>
                     </div>
                     <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${r.firstTxBonusClaimed ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                        {r.firstTxBonusClaimed ? 'Active' : 'Pending'}
                     </span>
                  </div>
               ))
            )}
         </div>
      </div>

      {/* Educational Footer */}
      <div className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-100">
         <h5 className="text-[10px] font-black text-[#0059b3] uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="text-lg">💡</span> How it Works
         </h5>
         <div className="space-y-5">
            <HowItWorksStep step="1" title="Share link" desc="Send your unique invite link to your friends." />
            <HowItWorksStep step="2" title="Friend Joins" desc="Your friend signs up using your invite code." />
            <HowItWorksStep step="3" title="Earn Commission" desc={`You receive ${user.referralPercentage}% bonus on their first deposit!`} />
         </div>
      </div>
    </div>
  );
};

const ShareButton: React.FC<{ onClick: () => void; bgColor: string; icon: React.ReactNode; label: string }> = ({ onClick, bgColor, icon, label }) => (
  <button 
    onClick={onClick} 
    className={`flex-1 ${bgColor} text-white p-4 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all active:scale-95 shadow-lg shadow-black/5`}
  >
    {icon}
    <span className="text-[7px] font-black uppercase tracking-tighter opacity-80">{label}</span>
  </button>
);

const HowItWorksStep: React.FC<{ step: string; title: string; desc: string }> = ({ step, title, desc }) => (
  <div className="flex gap-4">
    <div className="w-6 h-6 rounded-full bg-[#0059b3] text-white flex items-center justify-center text-[10px] font-black shrink-0">{step}</div>
    <div>
       <p className="text-[11px] font-black text-gray-800 uppercase tracking-tight">{title}</p>
       <p className="text-[10px] text-[#0059b3]/60 font-medium leading-relaxed">{desc}</p>
    </div>
  </div>
);

export default ReferralView;
