
import React, { useState } from 'react';
import { AppOffer, AppSettings } from '../types';
import { Icons, getPaymentIcon } from '../constants';

interface OffersViewProps {
  offers: AppOffer[];
  settings: AppSettings;
}

const OffersView: React.FC<OffersViewProps> = ({ offers, settings }) => {
  const [selectedOffer, setSelectedOffer] = useState<AppOffer | null>(null);
  const [claiming, setClaiming] = useState(false);

  // Helper function to get offer logo or default
  const getOfferLogo = (title: string, className: string = "w-6 h-6") => {
    const normalized = title.toLowerCase();
    // Check if any of our payment method names are in the title
    const matchingKey = Object.keys(settings.methodIcons).find(k => normalized.includes(k.toLowerCase()));
    
    if (matchingKey) {
      return getPaymentIcon(matchingKey, className, settings.methodIcons);
    }
    // Fallback to default Offers icon if no specific payment method is detected
    return <Icons.Offers className={className} />;
  };

  const handleClaimOffer = (offer: AppOffer) => {
    setClaiming(true);
    // Simulate activation process
    setTimeout(() => {
      navigator.clipboard.writeText(offer.code);
      setClaiming(false);
      alert(`🎉 Congratulations! Offer "${offer.title}" claimed successfully. Promo code ${offer.code} copied to clipboard.`);
      setSelectedOffer(null);
    }, 1200);
  };

  if (offers.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center opacity-40">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-5xl mb-6">🏜️</div>
        <h3 className="text-lg font-black uppercase tracking-widest text-gray-800">No Active Offers</h3>
        <p className="text-[10px] font-bold uppercase mt-2">Check back later for exciting campaigns</p>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-28">
      {/* Header */}
      <div className="px-6 space-y-1">
        <h2 className="text-3xl font-black text-gray-800 tracking-tighter">Exclusive Deals</h2>
        <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em]">Handpicked for our valued members</p>
      </div>

      {/* Featured Carousel Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-6">
          <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Featured Campaigns</h3>
          <div className="flex gap-1.5">
             <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
             <div className="w-1.5 h-1.5 rounded-full bg-gray-200"></div>
             <div className="w-1.5 h-1.5 rounded-full bg-gray-200"></div>
          </div>
        </div>
        
        <div className="flex gap-5 overflow-x-auto px-6 pb-6 snap-x snap-mandatory scrollbar-hide">
          {offers.map((offer) => (
            <div 
              key={offer.id}
              onClick={() => setSelectedOffer(offer)}
              className={`snap-center shrink-0 w-[85%] max-w-[320px] aspect-[16/10] ${offer.color} rounded-[3rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-blue-900/10 active:scale-[0.97] transition-all cursor-pointer group`}
            >
               <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/20 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
               <div className="absolute bottom-[-20%] left-[-10%] w-32 h-32 bg-black/10 rounded-full blur-2xl"></div>

               <div className="relative z-10 h-full flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                     <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-xl overflow-hidden">
                        {getOfferLogo(offer.title, "w-8 h-8 text-white")}
                     </div>
                     <span className="bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border border-white/10">{offer.tag}</span>
                  </div>
                  <div>
                     <h4 className="text-xl font-black tracking-tight leading-tight mb-1">{offer.title}</h4>
                     <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest">Use Code: {offer.code}</p>
                  </div>
               </div>
            </div>
          ))}
        </div>
      </div>

      {/* All Offers Grid */}
      <div className="px-6 space-y-5">
         <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Explore More</h3>
         <div className="grid grid-cols-1 gap-4">
            {offers.map((offer) => (
               <div 
                 key={offer.id}
                 onClick={() => setSelectedOffer(offer)}
                 className="bg-white/80 backdrop-blur-xl p-5 rounded-[2.5rem] border border-white/60 shadow-xl shadow-blue-500/5 flex items-center gap-5 group active:bg-gray-50 transition-all cursor-pointer"
               >
                  <div className={`w-14 h-14 rounded-2xl ${offer.color} flex items-center justify-center text-white shrink-0 shadow-lg overflow-hidden`}>
                     {getOfferLogo(offer.title, "w-7 h-7")}
                  </div>
                  <div className="flex-1 min-w-0">
                     <div className="flex items-center gap-2 mb-0.5">
                        <h5 className="text-[12px] font-black text-gray-800 uppercase tracking-tight truncate">{offer.title}</h5>
                        <div className={`w-1.5 h-1.5 rounded-full ${offer.color.replace('bg-', 'bg-')}`}></div>
                     </div>
                     <p className="text-[10px] text-gray-400 font-bold line-clamp-1">{offer.desc}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-500 group-hover:translate-x-1 transition-transform">
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
                  </div>
               </div>
            ))}
         </div>
      </div>

      {/* Detail Modal */}
      {selectedOffer && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center animate-in fade-in duration-300">
           {/* Backdrop */}
           <div 
             className="absolute inset-0 bg-black/60 backdrop-blur-md"
             onClick={() => !claiming && setSelectedOffer(null)}
           ></div>
           
           {/* Modal Content */}
           <div className="relative w-full max-w-md bg-white rounded-t-[4rem] p-10 space-y-8 shadow-2xl animate-in slide-in-from-bottom-20 duration-500 flex flex-col max-h-[90vh]">
              <div className="w-16 h-1.5 bg-gray-100 rounded-full mx-auto mb-2 shrink-0"></div>
              
              <div className="overflow-y-auto space-y-8 pr-2 -mr-2 scrollbar-hide">
                 <div className="text-center space-y-5">
                    <div className={`w-24 h-24 ${selectedOffer.color} rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl border-4 border-white overflow-hidden transform hover:rotate-3 transition-transform duration-500`}>
                       {getOfferLogo(selectedOffer.title, "w-12 h-12 text-white")}
                    </div>
                    
                    <div className="flex flex-col items-center gap-3">
                       <span className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-[0.2em] text-white ${selectedOffer.color} shadow-lg`}>
                         {selectedOffer.tag}
                       </span>
                       
                       {/* Icon next to title as requested */}
                       <div className="flex items-center justify-center gap-3 pt-1">
                          <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center shadow-sm border border-gray-100 overflow-hidden shrink-0">
                             {getOfferLogo(selectedOffer.title, "w-5 h-5")}
                          </div>
                          <h3 className="text-2xl font-black text-gray-800 tracking-tight leading-tight">
                            {selectedOffer.title}
                          </h3>
                       </div>
                    </div>
                 </div>

                 <div className="bg-gray-50/80 p-7 rounded-[3rem] border border-gray-100 space-y-4 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100/30 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    <h5 className="text-[10px] font-black text-[#0059b3] uppercase tracking-[0.25em] flex items-center gap-2">
                       <span className="w-5 h-5 bg-white rounded-lg flex items-center justify-center shadow-sm">ℹ️</span>
                       Campaign Details
                    </h5>
                    <p className="text-xs text-gray-600 font-bold leading-relaxed">
                       {selectedOffer.desc}
                    </p>
                    <div className="pt-2">
                       <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-2">Terms & Conditions</p>
                       <ul className="space-y-1.5">
                          {['Verified users only', 'Limited time campaign', 'Subject to approval'].map((t, i) => (
                             <li key={i} className="flex items-center gap-2 text-[9px] font-bold text-gray-400">
                                <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                                {t}
                             </li>
                          ))}
                       </ul>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <div className="relative group">
                       <div className="absolute inset-0 bg-blue-100 rounded-3xl blur-2xl opacity-0 group-hover:opacity-40 transition-opacity"></div>
                       <div className="relative bg-white border-2 border-dashed border-blue-100 rounded-[2.5rem] p-8 flex flex-col items-center justify-center gap-1 group-hover:border-blue-300 transition-colors">
                          <span className="text-[9px] font-black text-blue-400 uppercase tracking-[0.4em] mb-1">PROMO CODE</span>
                          <span className="text-3xl font-black text-[#0059b3] tracking-[0.25em] uppercase">{selectedOffer.code}</span>
                       </div>
                    </div>

                    <button 
                      onClick={() => handleClaimOffer(selectedOffer)}
                      disabled={claiming}
                      className={`w-full py-7 rounded-[2.5rem] font-black text-[12px] uppercase tracking-[0.4em] text-white shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-4 ${selectedOffer.color} border-4 border-white/20`}
                    >
                      {claiming ? (
                        <>
                           <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                           Processing...
                        </>
                      ) : (
                        <>
                           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm4.28 10.28a.75.75 0 0 0 0-1.06l-3-3a.75.75 0 1 0-1.06 1.06l1.72 1.72H8.25a.75.75 0 0 0 0 1.5h5.69l-1.72 1.72a.75.75 0 1 0 1.06 1.06l3-3Z" clipRule="evenodd" /></svg>
                           Claim Offer Now
                        </>
                      )}
                    </button>
                 </div>
              </div>

              <button 
                onClick={() => setSelectedOffer(null)}
                className="w-full text-center text-[10px] font-black text-gray-300 uppercase tracking-[0.4em] pt-2 hover:text-gray-500 transition-colors shrink-0"
              >
                Dismiss
              </button>
           </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="px-6">
        <div className="bg-blue-50/40 p-7 rounded-[3rem] border border-blue-100/50 flex items-start gap-4">
           <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-500 shadow-xl border border-blue-50 shrink-0">✨</div>
           <div>
              <p className="text-[11px] font-black text-[#0059b3] uppercase tracking-widest mb-1">Daily Updates</p>
              <p className="text-[10px] font-bold text-gray-400 leading-relaxed">
                 Check daily for exclusive limited-time rewards. High-volume users get automatic access to the "Probashi Gold" tier with 2x cashback.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default OffersView;
