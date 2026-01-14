
import React, { useState, useEffect } from 'react';
import { User, UserRole, KYCStatus, AppSettings } from '../types';
import { mockDb } from '../services/mockApi';
import { translations, Language } from '../translations';
import { Icons } from '../constants';

interface AuthViewProps {
  onLogin: (user: User) => void;
  language: Language;
  toggleLanguage: () => void;
}

type AuthMode = 'login' | 'signup' | 'forgot-password' | 'pin-setup' | 'pin-verify';

const AuthView: React.FC<AuthViewProps> = ({ onLogin, language, toggleLanguage }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [isConfirmingPin, setIsConfirmingPin] = useState(false);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState<AppSettings>(mockDb.loadSettings());
  const [tempUser, setTempUser] = useState<User | null>(null);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    setSettings(mockDb.loadSettings());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const db = mockDb.load();

    if (mode === 'login') {
      const user = db.users.find(u => u.email === email);
      if (user) {
        setTempUser(user);
        if (!user.pin) {
          setMode('pin-setup');
        } else {
          setMode('pin-verify');
        }
      } else {
        setError(language === 'en' ? 'Invalid credentials' : 'ভুল ইমেইল বা পাসওয়ার্ড');
      }
    } else if (mode === 'signup') {
      if (db.users.some(u => u.email === email)) {
        setError(language === 'en' ? 'Email already exists' : 'এই ইমেইলটি ইতিমধ্যে ব্যবহৃত হয়েছে');
        return;
      }
      
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        email,
        phone,
        role: UserRole.USER,
        balance: 0,
        kycStatus: KYCStatus.PENDING, // নতুন ইউজার ডিফল্টভাবে পেন্ডিং থাকবে
        isBlocked: false,
        referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        referralPercentage: 5,
        totalReferralEarnings: 0,
        firstTxBonusClaimed: false,
        createdAt: new Date().toISOString(),
      };
      
      // রেজিস্ট্রেশন এবং অ্যাডমিন নোটিফিকেশন
      mockDb.registerUser(newUser);
      
      setTempUser(newUser);
      setMode('pin-setup');
    }
  };

  const handlePinAction = () => {
    if (!tempUser || pin.length < 4) return;
    
    if (mode === 'pin-setup') {
      if (!isConfirmingPin) {
        setFirstPin(pin);
        setPin('');
        setIsConfirmingPin(true);
        setError('');
        return;
      }

      if (pin === firstPin) {
        const updatedUser = mockDb.updateUser(tempUser.id, { pin });
        if (updatedUser) onLogin(updatedUser);
      } else {
        setError(language === 'en' ? 'PINs do not match. Start over.' : 'পিন মেলেনি। আবার চেষ্টা করুন।');
        setPin('');
        setFirstPin('');
        setIsConfirmingPin(false);
      }
    } else if (mode === 'pin-verify') {
      if (tempUser.pin === pin) {
        onLogin(tempUser);
      } else {
        setError(language === 'en' ? 'Incorrect PIN' : 'ভুল পিন');
        setPin('');
      }
    }
  };

  const renderPinPad = () => (
    <div className="space-y-8 animate-in zoom-in-95 duration-500">
      <div className="text-center space-y-2">
        <h3 className="text-xl font-black text-[#0059b3] uppercase tracking-widest">
          {mode === 'pin-setup' 
            ? (isConfirmingPin ? 'Confirm Secure PIN' : 'Set Secure PIN') 
            : 'Enter Wallet PIN'}
        </h3>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest opacity-60">
          {mode === 'pin-setup' 
            ? (isConfirmingPin ? 'Please re-enter your PIN to confirm' : 'Create a 4-digit PIN for security') 
            : `Welcome back, ${tempUser?.name}`}
        </p>
      </div>

      <div className="flex justify-center gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${pin.length > i ? 'bg-[#0059b3] border-[#0059b3] scale-125' : 'bg-transparent border-gray-100'}`}></div>
        ))}
      </div>

      {error && <p className="text-center text-red-500 text-[10px] font-black uppercase px-4">{error}</p>}

      <div className="grid grid-cols-3 gap-4 max-w-[280px] mx-auto">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '✓'].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => {
              if (num === 'C') {
                setPin('');
                setError('');
              }
              else if (num === '✓') handlePinAction();
              else if (pin.length < 4) {
                setPin(p => p + num);
                setError('');
              }
            }}
            className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-xl font-black text-gray-700 active:bg-blue-50 active:text-[#0059b3] active:scale-90 transition-all border border-gray-100 shadow-sm"
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bank-gradient flex flex-col items-center justify-center p-6 text-white max-w-md mx-auto relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-20%] w-96 h-96 bg-blue-400/20 rounded-full blur-[120px]"></div>
      
      <div className="mb-8 text-center z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="w-24 h-24 bg-white rounded-[2.5rem] mx-auto p-1 shadow-2xl mb-4 flex items-center justify-center border border-white/20 overflow-hidden">
           {(!logoError && settings.logoUrl && settings.logoUrl.trim() !== "") ? (
             <img 
               src={settings.logoUrl} 
               alt="App Logo" 
               className="w-full h-full object-contain p-2" 
               onError={() => setLogoError(true)}
             />
           ) : (
             <Icons.AppLogo className="w-full h-full p-2" />
           )}
        </div>
        <h1 className="text-xl font-black uppercase tracking-tighter text-white drop-shadow-md">{settings.appName}</h1>
      </div>

      <div className="w-full bg-white/90 backdrop-blur-xl rounded-[3rem] p-8 shadow-2xl text-gray-800 z-10 relative animate-in slide-in-from-bottom-12 duration-700 min-h-[500px] flex flex-col">
        {mode === 'pin-setup' || mode === 'pin-verify' ? (
          renderPinPad()
        ) : mode === 'forgot-password' ? (
          <form onSubmit={(e) => e.preventDefault()} className="space-y-4 text-center py-10">
             <p className="text-xs font-bold text-gray-500 mb-4">Please contact admin to reset your credentials.</p>
             <button onClick={() => setMode('login')} className="text-xs font-black text-[#0059b3] uppercase tracking-widest">Back to Login</button>
          </form>
        ) : (
          <div className="flex-1 flex flex-col">
            <div className="flex justify-center mb-8">
               <div className="bg-gray-100 p-1 rounded-2xl flex w-full">
                  <button onClick={() => setMode('login')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'login' ? 'bg-white text-[#0059b3] shadow-sm' : 'text-gray-400'}`}>Sign In</button>
                  <button onClick={() => setMode('signup')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'signup' ? 'bg-white text-[#0059b3] shadow-sm' : 'text-gray-400'}`}>Sign Up</button>
               </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="space-y-4">
                  <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-xs font-bold" placeholder="Full Name (as per NID)" />
                  <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-xs font-bold" placeholder="Phone Number" />
                </div>
              )}
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-xs font-bold" placeholder="Email Address" />
              <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-xs font-bold" placeholder="Password" />
              
              {error && <p className="text-red-500 text-[10px] font-black uppercase text-center">{error}</p>}
              
              <button type="submit" className="w-full bg-[#0059b3] text-white font-black py-5 rounded-2xl mt-4 shadow-xl text-[10px] uppercase tracking-[0.2em] active:scale-95 transition-all">
                {mode === 'login' ? 'Continue' : 'Create Account'}
              </button>
              
              {mode === 'login' && (
                <button type="button" onClick={() => setMode('forgot-password')} className="w-full text-center text-[8px] font-black text-gray-400 uppercase tracking-widest mt-4">Forgot Password?</button>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthView;
