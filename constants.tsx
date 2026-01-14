import React from 'react';

export const THEME = {
  primary: '#0059b3',
  secondary: '#2ecc71',
  danger: '#e74c3c',
  warning: '#f39c12',
};

export const Icons = {
  AppLogo: ({ className }: { className?: string }) => (
    <svg viewBox="0 0 512 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{stopColor:'#0059b3', stopOpacity:1}} />
          <stop offset="100%" style={{stopColor:'#003d7a', stopOpacity:1}} />
        </linearGradient>
      </defs>
      <circle cx="256" cy="256" r="240" fill="url(#logoGrad)" />
      <path d="M256 120L100 210v30h312v-30L256 120z" fill="white" />
      <rect x="130" y="260" width="30" height="100" rx="5" fill="white" fillOpacity="0.9" />
      <rect x="195" y="260" width="30" height="100" rx="5" fill="white" fillOpacity="0.9" />
      <rect x="287" y="260" width="30" height="100" rx="5" fill="white" fillOpacity="0.9" />
      <rect x="352" y="260" width="30" height="100" rx="5" fill="white" fillOpacity="0.9" />
      <path d="M90 380h332v30H90z" fill="white" />
      <circle cx="256" cy="210" r="15" fill="#f39c12" />
    </svg>
  ),
  Home: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
      <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.432z" />
    </svg>
  ),
  Wallet: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M2.25 2.25a.75.75 0 000 1.5h1.386c.17 0 .315.113.367.27l2.235 6.707a2.75 2.75 0 002.536 1.898h12.75a.75.75 0 000-1.5H8.774a1.25 1.25 0 01-1.153-.863L5.387 3.77a1.868 1.868 0 00-1.75-1.52H2.25z" />
      <path d="M18.75 16.5a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25zM12 16.5a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25zM5.25 16.5a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25z" />
    </svg>
  ),
  User: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
    </svg>
  ),
  Admin: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3A5.25 5.25 0 0012 1.5zm-3.75 8.25v-3a3.75 3.75 0 117.5 0v3H8.25z" clipRule="evenodd" />
    </svg>
  ),
  Send: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
    </svg>
  ),
  AddMoney: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 7.5a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
      <path fillRule="evenodd" d="M1.5 4.875C1.5 3.839 2.34 3 3.375 3h17.25c1.035 0 1.875.84 1.875 1.875v14.25c0 1.036-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 19.125V4.875zM11.25 12a3 3 0 116 0 3 3 0 01-6 0zM5.25 6a.75.75 0 000 1.5h.008a.75.75 0 000-1.5H5.25zm.375 10.125a.75.75 0 100 1.5h12.75a.75.75 0 100-1.5H5.625z" clipRule="evenodd" />
    </svg>
  ),
  Withdraw: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M4.5 3.75a3 3 0 00-3 3v.75h21v-.75a3 3 0 00-3-3h-15z" />
      <path fillRule="evenodd" d="M22.5 9.75h-21v7.5a3 3 0 003 3h15a3 3 0 003-3v-7.5zm-18 3.75a.75.75 0 01.75-.75h6a.75.75 0 010 1.5h-6a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3z" clipRule="evenodd" />
    </svg>
  ),
  Utility: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M12.97 3.97a.75.75 0 011.06 0l7.5 7.5a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 11-1.06-1.06l6.22-6.22H3a.75.75 0 010-1.5h16.19l-6.22-6.22a.75.75 0 010-1.06z" clipRule="evenodd" />
    </svg>
  ),
  Tickets: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67c0-1.03-.513-2.011-1.353-2.604l-7.5-5.313a2.25 2.25 0 00-2.594 0L2.853 6.066A3.01 3.01 0 001.5 8.67z" />
      <path d="M16.5 13.25a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zM12 13.25a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zM7.5 13.25a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5z" />
    </svg>
  ),
  Offers: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M9.375 3a1.875 1.875 0 000 3.75h1.875v4.5H3.375A1.875 1.875 0 011.5 9.375v-.75a1.875 1.875 0 011.875-1.875h1.875V3c0-1.035.84-1.875 1.875-1.875h.75A1.875 1.875 0 019.375 3zM12.75 3a1.875 1.875 0 011.875-1.875h.75A1.875 1.875 0 0117.25 3v3.75h1.875a1.875 1.875 0 011.875 1.875v.75a1.875 1.875 0 01-1.875 1.875H12.75V3zM3 12.75a1.875 1.875 0 00-1.875 1.875v.75c0 1.035.84 1.875 1.875 1.875h8.25v-4.5H3zM12.75 12.75v4.5h8.25a1.875 1.875 0 001.875-1.875v-.75a1.875 1.875 0 00-1.875-1.875h-8.25zM9.375 18.75a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zM18.375 18.75a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0z" />
    </svg>
  ),
  Refer: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0zM14.25 8.625a3.375 3.375 0 116.75 0 3.375 3.375 0 01-6.75 0zM1.5 19.125a7.125 7.125 0 0114.25 0v.003l-.001.119a.75.75 0 01-.363.63 13.067 13.067 0 01-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 01-.364-.63l-.001-.122zM17.25 19.128l-.001.144a2.25 2.25 0 01-.896 1.82 11.73 11.73 0 005.147-1.964.75.75 0 00.301-.54V18.33a7.124 7.124 0 00-4.551-6.606 5.625 5.625 0 010 7.404z" />
    </svg>
  ),
  Support: ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M4.804 21.644A6.707 6.707 0 006 21.75a6.721 6.721 0 003.583-1.029c.774.182 1.584.279 2.417.279 5.322 0 9.75-3.97 9.75-9 0-5.03-4.428-9-9.75-9s-9.75 3.97-9.75 9c0 2.409 1.025 4.587 2.674 6.192.232.226.277.428.178.715l-.756 2.13a.75.75 0 00.913.977zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
    </svg>
  ),
  BKash: ({ className }: { className?: string }) => (
    <svg viewBox="0 0 512 512" className={className} xmlns="http://www.w3.org/2000/svg">
       <defs>
         <linearGradient id="bkashGradPremiumAccurate" x1="0%" y1="0%" x2="100%" y2="100%">
           <stop offset="0%" style={{stopColor:'#E2136E', stopOpacity:1}} />
           <stop offset="100%" style={{stopColor:'#AF0D54', stopOpacity:1}} />
         </linearGradient>
       </defs>
       <rect width="512" height="512" rx="100" fill="url(#bkashGradPremiumAccurate)" />
       <path d="M120 256c0-75.1 60.9-136 136-136s136 60.9 136 136-60.9 136-136 136-136-60.9-136-136zm201.3-43.1c0-11.4-9.3-20.7-20.7-20.7h-89.2c-11.4 0-20.7 9.3-20.7 20.7v2.3c0 11.4 9.3 20.7 20.7 20.7h89.2c11.4 0 20.7-9.3 20.7-20.7v-2.3z" fill="white" fillOpacity="0.2"/>
       <g transform="translate(140, 140) scale(0.45)">
          <path d="M256 0C114.6 0 0 114.6 0 256s114.6 256 256 256s256-114.6 256-256S397.4 0 256 0zm106.3 351.1c-14.7 15.6-34.9 24.9-57.1 24.9H206.8c-22.2 0-42.4-9.3-57.1-24.9-14.7-15.6-23.9-36.8-23.9-60.1V221c0-23.3 9.2-44.5 23.9-60.1 14.7-15.6 34.9-24.9 57.1-24.9h98.4c22.2 0 42.4 9.3 57.1 24.9 14.7 15.6 23.9 36.8 23.9 60.1v70c0 23.3-9.2 44.5-23.9 60.1z" fill="white"/>
       </g>
    </svg>
  ),
  Nagad: ({ className }: { className?: string }) => (
    <svg viewBox="0 0 512 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="nagadGradNew" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{stopColor:'#F6921E', stopOpacity:1}} />
          <stop offset="100%" style={{stopColor:'#ED1C24', stopOpacity:1}} />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="100" fill="url(#nagadGradNew)" />
      <circle cx="256" cy="256" r="160" fill="none" stroke="white" strokeWidth="45" />
      <circle cx="256" cy="256" r="60" fill="white" />
    </svg>
  ),
  Binance: ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#F3BA2F" />
      <path d="M12 5.5L14.5 8L12 10.5L9.5 8L12 5.5ZM18.5 12L16 14.5L13.5 12L16 9.5L18.5 12ZM12 18.5L9.5 16L12 13.5L14.5 16L12 18.5ZM5.5 12L8 9.5L10.5 12L8 14.5L5.5 12ZM12 11L13 12L12 13L11 12L12 11Z" fill="black" />
    </svg>
  ),
  BankAccount: ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#0059b3" />
      <path d="M12 5L4 9V10H20V9L12 5Z" fill="white" />
      <rect x="5" y="11" width="2" height="6" rx="0.5" fill="white" fillOpacity="0.8" />
      <rect x="9" y="11" width="2" height="6" rx="0.5" fill="white" fillOpacity="0.8" />
      <rect x="13" y="11" width="2" height="6" rx="0.5" fill="white" fillOpacity="0.8" />
      <rect x="17" y="11" width="2" height="6" rx="0.5" fill="white" fillOpacity="0.8" />
      <path d="M3 18H21V20H3V18Z" fill="white" />
    </svg>
  ),
  Transfer: ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#3498db" />
      <path d="M7 10L10 7M10 7L13 10M10 7V17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 14L14 17M14 17L11 14M14 17V7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

export const METHODS = [
  { name: 'bKash', Icon: Icons.BKash },
  { name: 'Nagad', Icon: Icons.Nagad },
  { name: 'Binance', Icon: Icons.Binance },
  { name: 'Bank Account', Icon: Icons.BankAccount },
];

export const getPaymentIcon = (method: string, className: string = "w-6 h-6", methodIcons?: Record<string, string>) => {
  const normalized = method.toLowerCase();
  
  if (normalized.includes('bkash')) return <Icons.BKash className={className} />;
  
  if (methodIcons) {
    const matchingKey = Object.keys(methodIcons).find(k => normalized.includes(k.toLowerCase()));
    const iconUrl = matchingKey ? methodIcons[matchingKey] : null;
    
    if (iconUrl) {
      return (
        <div className={`${className} bg-white flex items-center justify-center p-0.5 overflow-hidden rounded-xl shadow-sm`}>
           <img 
             src={iconUrl} 
             className="w-full h-full object-contain" 
             alt={method}
             onError={(e) => {
               (e.target as HTMLImageElement).style.display = 'none';
               const parent = (e.target as HTMLImageElement).parentElement;
               if (parent) parent.innerHTML = '<span class="text-[8px] font-black uppercase text-gray-300">Err</span>';
             }}
           />
        </div>
      );
    }
  }

  if (normalized.includes('nagad')) return <Icons.Nagad className={className} />;
  if (normalized.includes('binance')) return <Icons.Binance className={className} />;
  if (normalized.includes('bank')) return <Icons.BankAccount className={className} />;
  if (normalized.includes('transfer') || normalized.includes('wallet')) return <Icons.Transfer className={className} />;
  return <Icons.Wallet className={className} />;
};