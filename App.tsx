
import React, { useState, useEffect, useCallback } from 'react';
import { User, Transaction, UserRole, KYCStatus, AppSettings, AppNotification } from './types';
import AuthView from './views/Auth';
import UserDashboard from './views/UserDashboard';
import AdminDashboard from './views/AdminDashboard';
import ProfileView from './views/Profile';
import WalletView from './views/Wallet';
import SendMoneyView from './views/SendMoney';
import HistoryView from './views/HistoryView';
import UtilityView from './views/UtilityView';
import TicketingView from './views/TicketingView';
import OffersView from './views/OffersView';
import ReferralView from './views/ReferralView';
import SupportView from './views/SupportView';
import { mockDb } from './services/mockApi';
import { translations, Language } from './translations';
import { Icons } from './constants';

type ViewType = 'home' | 'profile' | 'wallet' | 'admin' | 'history' | 'send' | 'utility' | 'ticketing' | 'offers' | 'referral' | 'support';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<ViewType>('home');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [settings, setSettings] = useState<AppSettings>(mockDb.loadSettings());
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('app_lang') as Language) || 'en';
  });
  const [showInbox, setShowInbox] = useState(false);
  const [toast, setToast] = useState<AppNotification | null>(null);

  const t = (key: keyof typeof translations['en']) => translations[language][key] || key;

  const handleLogout = useCallback(() => {
    localStorage.removeItem('logged_in_user');
    setCurrentUser(null);
    setActiveView('home');
    setShowInbox(false);
  }, []);

  const loadData = useCallback(() => {
    try {
      const data = mockDb.load();
      const s = mockDb.loadSettings();
      setUsers(data.users);
      setTransactions(data.transactions);
      setNotifications(data.notifications);
      setSettings(s);

      const loggedInEmail = localStorage.getItem('logged_in_user');
      if (loggedInEmail) {
        const found = data.users.find(u => u.email === loggedInEmail);
        if (found) {
          if (found.isBlocked) {
            handleLogout();
          } else {
            setCurrentUser(found);
          }
        }
      }
    } catch (e) {
      console.error("Data loading failed", e);
    }
  }, [handleLogout]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); 

    const handleSysNotification = (e: any) => {
      const newNotif = e.detail as AppNotification;
      if (currentUser && newNotif.userId === currentUser.id) {
        setToast(newNotif);
        setTimeout(() => setToast(null), 4000);
        loadData(); 
      }
    };

    window.addEventListener('system_notification', handleSysNotification);
    return () => {
      clearInterval(interval);
      window.removeEventListener('system_notification', handleSysNotification);
    };
  }, [loadData, currentUser]);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'bn' : 'en';
    setLanguage(newLang);
    localStorage.setItem('app_lang', newLang);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('logged_in_user', user.email);
    setActiveView('home');
  };

  const handleNavigate = (view: ViewType) => {
    if (activeView === view) return;
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    if (!currentUser) {
      return <AuthView onLogin={handleLogin} language={language} toggleLanguage={toggleLanguage} />;
    }

    if (activeView === 'admin' && currentUser.role === UserRole.ADMIN) {
      return <AdminDashboard users={users} transactions={transactions} settings={settings} onRefresh={loadData} />;
    }

    switch (activeView) {
      case 'profile': return <ProfileView user={currentUser} onRefresh={loadData} onLogout={handleLogout} />;
      case 'wallet': return <WalletView user={currentUser} transactions={transactions} settings={settings} onRefresh={loadData} />;
      case 'send': return <SendMoneyView user={currentUser} users={users} transactions={transactions} onRefresh={loadData} />;
      case 'history': return <HistoryView user={currentUser} transactions={transactions} settings={settings} isAdminView={false} />;
      case 'utility': return <UtilityView user={currentUser} onRefresh={loadData} />;
      case 'ticketing': return <TicketingView user={currentUser} onRefresh={loadData} />;
      case 'offers': return <OffersView offers={settings.offers} settings={settings} />;
      case 'referral': return <ReferralView user={currentUser} onRefresh={loadData} />;
      case 'support': return <SupportView settings={settings} />;
      case 'home':
      default:
        return (
          <UserDashboard 
            user={currentUser} 
            transactions={transactions} 
            notifications={notifications.filter(n => n.userId === currentUser.id)} 
            settings={settings} 
            onNavigate={handleNavigate} 
            onRefresh={loadData}
            language={language}
          />
        );
    }
  };

  const unreadCount = currentUser ? notifications.filter(n => n.userId === currentUser.id && !n.isRead).length : 0;

  return (
    <div className="min-h-screen bg-[#f3f6fa] flex flex-col max-w-md mx-auto shadow-2xl relative border-x border-gray-100 overflow-hidden">
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 w-[92%] z-[1000] bg-white rounded-[2rem] p-5 shadow-2xl border border-blue-50 flex items-center gap-4 animate-in slide-in-from-top-12">
           <div className={`w-12 h-12 rounded-2xl ${toast.title.includes('Approved') || toast.title.includes('Success') ? 'bg-green-50 text-green-500' : 'bg-blue-50 text-blue-500'} flex items-center justify-center text-2xl shrink-0 shadow-inner`}>
              {toast.title.includes('Approved') || toast.title.includes('Success') ? '✅' : '📩'}
           </div>
           <div className="flex-1 min-w-0">
              <p className="text-[13px] font-black text-gray-800 leading-tight">{toast.title}</p>
              <p className="text-[10px] font-bold text-gray-400 truncate mt-0.5">{toast.message}</p>
           </div>
           <button onClick={() => setToast(null)} className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 transition-all active:scale-90">✕</button>
        </div>
      )}

      <header className="bg-white px-5 py-4 flex items-center justify-between sticky top-0 z-50 border-b border-gray-100/50 backdrop-blur-lg bg-white/80 transition-all duration-300">
        <div className="flex items-center gap-3">
          <div onClick={() => handleNavigate('profile')} className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center overflow-hidden border border-blue-100 shadow-sm cursor-pointer active:scale-90 transition-transform">
            {currentUser?.profilePhoto ? (
              <img src={currentUser.profilePhoto} className="w-full h-full object-cover" alt="avatar" />
            ) : (
              <span className="text-[#0059b3] font-black">{currentUser ? currentUser.name[0] : 'P'}</span>
            )}
          </div>
          <div className="flex flex-col cursor-pointer" onClick={() => handleNavigate('home')}>
            <span className="font-black text-[#0059b3] text-sm uppercase">{settings.appName}</span>
            <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest">{t('verified_gateway')}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {currentUser && (
            <button onClick={() => setShowInbox(true)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50 relative active:scale-90 transition-all">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-[#0059b3]"><path d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" /></svg>
               {unreadCount > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>}
            </button>
          )}
          <button onClick={toggleLanguage} className="h-9 px-3 rounded-xl bg-blue-50 text-[#0059b3] text-[10px] font-black uppercase transition-all active:scale-95">
            {language === 'en' ? 'বাংলা' : 'EN'}
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scroll-smooth">
        {renderContent()}
      </main>

      {currentUser && (
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 py-3 px-6 flex justify-between items-center z-[100] shadow-[0_-10px_30px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
           <NavTab active={activeView === 'home'} onClick={() => handleNavigate('home')} icon={<Icons.Home className="w-6 h-6" />} label={t('home')} />
           <NavTab active={activeView === 'wallet'} onClick={() => handleNavigate('wallet')} icon={<Icons.Wallet className="w-6 h-6" />} label={t('wallet')} />
           <NavTab active={activeView === 'history'} onClick={() => handleNavigate('history')} icon={<Icons.Tickets className="w-6 h-6" />} label={t('history')} />
           <NavTab active={activeView === 'profile'} onClick={() => handleNavigate('profile')} icon={<Icons.User className="w-6 h-6" />} label={t('profile')} />
           {currentUser.role === UserRole.ADMIN && (
             <NavTab active={activeView === 'admin'} onClick={() => handleNavigate('admin')} icon={<Icons.Admin className="w-6 h-6" />} label={t('admin')} />
           )}
        </nav>
      )}

      {showInbox && (
        <div className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm flex items-end justify-center p-4">
           <div className="w-full bg-white rounded-t-[3rem] p-8 pb-12 space-y-6 animate-in slide-in-from-bottom-10 max-h-[85vh] flex flex-col shadow-2xl">
              <div className="flex justify-between items-center">
                 <h2 className="text-xl font-black text-gray-800">Alerts</h2>
                 <button onClick={() => { mockDb.markNotificationsRead(currentUser!.id); setShowInbox(false); loadData(); }} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 active:scale-90 transition-all font-black text-xl">✕</button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-hide">
                 {notifications.filter(n => n.userId === currentUser?.id).length === 0 ? (
                   <div className="flex flex-col items-center justify-center py-20 opacity-20">
                      <span className="text-5xl mb-4">🏜️</span>
                      <p className="text-[10px] font-black uppercase tracking-widest">Empty inbox</p>
                   </div>
                 ) : (
                   notifications.filter(n => n.userId === currentUser?.id).map(n => (
                     <div key={n.id} className={`p-5 rounded-[2rem] border transition-all ${n.isRead ? 'bg-gray-50/50 border-gray-100 opacity-60' : 'bg-blue-50/30 border-blue-100 ring-2 ring-blue-500/5 shadow-sm animate-in zoom-in-95'}`}>
                        <div className="flex items-center justify-between mb-2">
                           <p className="text-[10px] font-black text-[#0059b3] uppercase tracking-widest">{n.title}</p>
                           <span className="text-[8px] font-bold text-gray-300 uppercase">{new Date(n.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <p className="text-xs font-bold text-gray-600 leading-relaxed">{n.message}</p>
                     </div>
                   ))
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const NavTab: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all duration-200 px-3 py-1 rounded-2xl active:scale-90 ${active ? 'text-[#0059b3]' : 'text-gray-300'}`}>
     <div className={`transition-transform duration-200 ${active ? 'scale-110' : 'scale-100'}`}>{icon}</div>
     <span className="text-[8px] font-black uppercase tracking-widest">{label}</span>
     {active && <div className="w-1.5 h-1.5 bg-[#0059b3] rounded-full mt-1 animate-in zoom-in"></div>}
  </button>
);

export default App;
