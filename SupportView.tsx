
import React from 'react';
import { AppSettings } from '../types';

interface SupportViewProps {
  settings: AppSettings;
}

const SupportView: React.FC<SupportViewProps> = ({ settings }) => {
  return (
    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
         <div className="w-20 h-20 bg-blue-50 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner border border-blue-100">
            <span className="text-4xl">💬</span>
         </div>
         <h2 className="text-2xl font-black text-gray-800 tracking-tight">Help & Support</h2>
         <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">We are here 24/7 for you</p>
      </div>

      <div className="grid gap-4">
        {/* WhatsApp Support */}
        <a 
          href={settings.waLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center gap-5 hover:border-[#25D366] transition-all active:scale-95 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#25D366]/10 flex items-center justify-center text-[#25D366] text-3xl transition-transform group-hover:scale-110">
             <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.393 0 12.031c0 2.122.54 4.193 1.564 6.03l-1.66 6.062 6.204-1.627A11.753 11.753 0 0012.05 24c6.632 0 12.028-5.391 12.031-12.031a11.815 11.815 0 00-3.528-8.503"/></svg>
          </div>
          <div>
            <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">WhatsApp</h3>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Instant Messaging</p>
          </div>
          <div className="ml-auto">
             <span className="text-[8px] font-black bg-[#25D366] text-white px-3 py-1 rounded-full uppercase">Online</span>
          </div>
        </a>

        {/* Telegram Support */}
        <a 
          href={settings.tgLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center gap-5 hover:border-[#0088cc] transition-all active:scale-95 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#0088cc]/10 flex items-center justify-center text-[#0088cc] text-3xl transition-transform group-hover:scale-110">
             <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24"><path d="M11.944 0C5.347 0 0 5.347 0 11.944c0 6.597 5.347 11.944 11.944 11.944 6.597 0 11.944-5.347 11.944-11.944C23.888 5.347 18.541 0 11.944 0zm5.404 8.047l-1.85 8.707c-.139.616-.505.766-1.018.479l-2.825-2.083-1.362 1.311c-.151.151-.278.278-.57.278l.202-2.868 5.222-4.717c.227-.202-.049-.313-.351-.111l-6.453 4.061-2.778-.868c-.604-.19-.616-.604.126-.894l10.852-4.187c.502-.182.941.118.806.911z"/></svg>
          </div>
          <div>
            <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">Telegram</h3>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Community Channel</p>
          </div>
          <div className="ml-auto">
             <span className="text-[8px] font-black bg-[#0088cc] text-white px-3 py-1 rounded-full uppercase">Join</span>
          </div>
        </a>

        {/* Facebook Support */}
        <a 
          href={settings.fbLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center gap-5 hover:border-[#1877F2] transition-all active:scale-95 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#1877F2]/10 flex items-center justify-center text-[#1877F2] text-3xl transition-transform group-hover:scale-110">
             <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
          </div>
          <div>
            <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">Facebook</h3>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Official Page</p>
          </div>
          <div className="ml-auto">
             <span className="text-[8px] font-black bg-[#1877F2] text-white px-3 py-1 rounded-full uppercase">Like</span>
          </div>
        </a>
      </div>

      <div className="bg-gray-50/50 p-6 rounded-[2.5rem] border border-gray-100 italic">
         <p className="text-[9px] text-gray-400 font-bold leading-relaxed text-center">
            If you encounter any issues with transactions, please provide your Transaction ID when contacting support for faster resolution.
         </p>
      </div>
    </div>
  );
};

export default SupportView;
