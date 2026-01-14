
import React, { useState, useMemo } from 'react';
import { User, Transaction, KYCStatus, TransactionStatus, AppSettings, UserRole, TransactionType, AppOffer, PaymentDetail } from '../types';
import { mockDb } from '../services/mockApi';
import { METHODS } from '../constants';

interface AdminDashboardProps {
  users: User[];
  transactions: Transaction[];
  settings: AppSettings;
  onRefresh: () => void;
}

type AdminTab = 'insights' | 'users' | 'requests' | 'offers' | 'settings' | 'broadcast';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, transactions, settings, onRefresh }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('insights');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Modals/Overlays
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [editingOffer, setEditingOffer] = useState<Partial<AppOffer> | null>(null);
  const [broadcastForm, setBroadcastForm] = useState({ title: '', message: '' });

  // Data Selectors
  const pendingKYC = useMemo(() => users.filter(u => u.role === UserRole.USER && u.kycStatus === KYCStatus.PENDING), [users]);
  const pendingTx = useMemo(() => transactions.filter(t => t.status === TransactionStatus.PENDING), [transactions]);
  const totalBalance = useMemo(() => users.reduce((acc, curr) => acc + curr.balance, 0), [users]);
  
  const todayVolume = useMemo(() => transactions
    .filter(t => t.status === TransactionStatus.APPROVED && new Date(t.timestamp).toDateString() === new Date().toDateString())
    .reduce((acc, curr) => acc + curr.amount, 0), [transactions]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => 
      u.role !== UserRole.ADMIN && 
      (u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.phone.includes(searchQuery))
    );
  }, [users, searchQuery]);

  const handleTxAction = (txId: string, approve: boolean) => {
    setIsUpdating(true);
    if (approve) mockDb.approveTransaction(txId);
    else mockDb.rejectTransaction(txId);
    setTimeout(() => {
      setIsUpdating(false);
      setSelectedTx(null);
      onRefresh();
    }, 400);
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastForm.title || !broadcastForm.message) return;
    setIsUpdating(true);
    mockDb.broadcastNotification(broadcastForm.title, broadcastForm.message);
    setTimeout(() => {
      setIsUpdating(false);
      setBroadcastForm({ title: '', message: '' });
      alert("Broadcast message sent to all users!");
    }, 400);
  };

  const handleUpdateSetting = (key: keyof AppSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    mockDb.saveSettings(newSettings);
    onRefresh();
  };

  const handleUpdateMethodDetail = (methodName: string, detailIdx: number, field: 'label' | 'value', newValue: string) => {
    const newSettings = { ...settings };
    newSettings.methodDetails[methodName][detailIdx][field] = newValue;
    mockDb.saveSettings(newSettings);
    onRefresh();
  };

  const handleAddMethodDetail = (methodName: string) => {
    const newSettings = { ...settings };
    newSettings.methodDetails[methodName].push({ label: 'New', value: '' });
    mockDb.saveSettings(newSettings);
    onRefresh();
  };

  const handleRemoveMethodDetail = (methodName: string, detailIdx: number) => {
    if (settings.methodDetails[methodName].length <= 1) return;
    const newSettings = { ...settings };
    newSettings.methodDetails[methodName].splice(detailIdx, 1);
    mockDb.saveSettings(newSettings);
    onRefresh();
  };

  const handleSaveOffer = () => {
    if (!editingOffer?.title || !editingOffer?.code) return;
    const newSettings = { ...settings };
    if (editingOffer.id) {
      newSettings.offers = newSettings.offers.map(o => o.id === editingOffer.id ? (editingOffer as AppOffer) : o);
    } else {
      const newOffer: AppOffer = {
        ...editingOffer as AppOffer,
        id: Math.random().toString(36).substr(2, 9),
        color: editingOffer.color || 'bg-blue-500'
      };
      newSettings.offers = [newOffer, ...newSettings.offers];
    }
    mockDb.saveSettings(newSettings);
    setEditingOffer(null);
    onRefresh();
  };

  return (
    <div className="p-4 space-y-6 pb-28 animate-in fade-in">
      {/* Admin Header Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide sticky top-0 z-40 bg-[#f3f6fa]/95 backdrop-blur-sm -mx-4 px-4 pt-2">
         <AdminNavBtn active={activeTab === 'insights'} onClick={() => setActiveTab('insights')} icon="📈" label="Insights" />
         <AdminNavBtn active={activeTab === 'requests'} onClick={() => setActiveTab('requests')} icon="⚡" label={`Queue (${pendingTx.length})`} />
         <AdminNavBtn active={activeTab === 'offers'} onClick={() => setActiveTab('offers')} icon="🎁" label="Offers" />
         <AdminNavBtn active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon="👥" label="Users" />
         <AdminNavBtn active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon="⚙️" label="Setup" />
         <AdminNavBtn active={activeTab === 'broadcast'} onClick={() => setActiveTab('broadcast')} icon="📢" label="Broadcast" />
      </div>

      {activeTab === 'insights' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-2">
           <div className="grid grid-cols-2 gap-4">
              <InsightCard label="Total User Bal" value={`৳${totalBalance.toLocaleString()}`} icon="💰" color="bg-blue-50 text-blue-600" />
              <InsightCard label="Today's Volume" value={`৳${todayVolume.toLocaleString()}`} icon="📊" color="bg-green-50 text-green-600" />
              <InsightCard label="Total Users" value={users.length.toString()} icon="👤" color="bg-purple-50 text-purple-600" />
              <InsightCard label="Pending Tx" value={pendingTx.length.toString()} icon="⏳" color="bg-amber-50 text-amber-600" />
           </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-2">
           <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest px-2">Pending Transactions</h3>
           {pendingTx.length === 0 ? <EmptyQueue label="No pending transactions" /> : 
             pendingTx.map(t => (
               <div key={t.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                     <div className="flex gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${t.type === TransactionType.ADD_MONEY ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`}>
                           {t.type === TransactionType.ADD_MONEY ? '📥' : '📤'}
                        </div>
                        <div>
                           <p className="text-xs font-black text-gray-800">{t.userName}</p>
                           <p className="text-[9px] font-bold text-gray-400 uppercase">{t.method} • {t.type.replace('_', ' ')}</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <p className="text-sm font-black text-[#0059b3]">৳{t.amount.toLocaleString()}</p>
                        <p className="text-[8px] font-bold text-gray-300 uppercase">{t.accountNumber}</p>
                     </div>
                  </div>
                  {t.transactionId && (
                    <div className="bg-gray-50 p-3 rounded-xl text-[10px] font-bold text-gray-500">
                       TrxID: <span className="text-[#0059b3] font-black">{t.transactionId}</span>
                    </div>
                  )}
                  <div className="flex gap-2">
                     <button onClick={() => handleTxAction(t.id, false)} className="flex-1 py-3 bg-red-50 text-red-500 text-[9px] font-black uppercase rounded-xl">Reject</button>
                     <button onClick={() => handleTxAction(t.id, true)} className="flex-1 py-3 bg-[#0059b3] text-white text-[9px] font-black uppercase rounded-xl">Approve</button>
                  </div>
               </div>
             ))
           }
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-2">
           <input 
             type="text" 
             placeholder="Search by name or phone..." 
             value={searchQuery} 
             onChange={e => setSearchQuery(e.target.value)}
             className="w-full bg-white border-none rounded-2xl p-4 text-xs font-bold shadow-sm outline-none ring-1 ring-gray-100 focus:ring-[#0059b3]"
           />
           <div className="space-y-3">
              {filteredUsers.map(u => (
                <div key={u.id} onClick={() => setSelectedUser(u)} className="bg-white p-4 rounded-3xl border border-gray-100 flex items-center justify-between cursor-pointer active:scale-95 transition-all">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center font-black text-[#0059b3]">
                         {u.name[0]}
                      </div>
                      <div>
                         <p className="text-[11px] font-black text-gray-800">{u.name}</p>
                         <p className="text-[8px] font-bold text-gray-400 uppercase">৳{u.balance.toLocaleString()} • {u.phone}</p>
                      </div>
                   </div>
                   <div className="text-[8px] font-black uppercase px-2 py-1 bg-blue-50 text-blue-600 rounded-lg">
                      {u.referralPercentage}% Comm
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-2">
           <div className="bg-white p-6 rounded-[2.5rem] shadow-sm space-y-6">
              <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest border-b border-gray-50 pb-4">General Setup</h3>
              
              <div className="space-y-4">
                 <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase ml-1">App Name</label>
                    <input 
                      type="text" 
                      value={settings.appName} 
                      onChange={e => handleUpdateSetting('appName', e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-xl p-4 text-xs font-bold mt-1 outline-none focus:ring-1 focus:ring-[#0059b3]"
                    />
                 </div>
                 <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase ml-1">Notice / Announcement</label>
                    <textarea 
                      value={settings.announcement} 
                      onChange={e => handleUpdateSetting('announcement', e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-xl p-4 text-xs font-bold mt-1 outline-none focus:ring-1 focus:ring-[#0059b3] h-24"
                    />
                 </div>
              </div>
           </div>

           <div className="bg-white p-6 rounded-[2.5rem] shadow-sm space-y-8">
              <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest border-b border-gray-50 pb-4">Payment Methods (Personal/Agent)</h3>
              {(Object.entries(settings.methodDetails) as [string, PaymentDetail[]][]).map(([methodName, details]) => (
                <div key={methodName} className="space-y-4 p-4 border border-gray-50 rounded-3xl bg-gray-50/30">
                   <div className="flex justify-between items-center">
                      <p className="text-[10px] font-black text-[#0059b3] uppercase tracking-widest">{methodName}</p>
                      <button 
                        onClick={() => handleAddMethodDetail(methodName)}
                        className="text-[8px] font-black bg-[#0059b3] text-white px-3 py-1.5 rounded-lg uppercase"
                      >
                         + Add New Row
                      </button>
                   </div>
                   <div className="space-y-3">
                      {details.map((detail, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                           <input 
                             type="text" 
                             value={detail.label} 
                             onChange={e => handleUpdateMethodDetail(methodName, idx, 'label', e.target.value)}
                             className="w-24 bg-white border border-gray-100 rounded-xl p-3 text-[10px] font-black outline-none focus:ring-1 focus:ring-[#0059b3]"
                             placeholder="Label"
                           />
                           <input 
                             type="text" 
                             value={detail.value} 
                             onChange={e => handleUpdateMethodDetail(methodName, idx, 'value', e.target.value)}
                             className="flex-1 bg-white border border-gray-100 rounded-xl p-3 text-[10px] font-black outline-none focus:ring-1 focus:ring-[#0059b3]"
                             placeholder="Number/Value"
                           />
                           <button 
                             onClick={() => handleRemoveMethodDetail(methodName, idx)}
                             className="text-red-400 p-2"
                           >
                              ✕
                           </button>
                        </div>
                      ))}
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'broadcast' && (
        <form onSubmit={handleBroadcast} className="bg-white p-8 rounded-[2.5rem] shadow-sm space-y-6 animate-in slide-in-from-bottom-2">
           <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest border-b border-gray-50 pb-4">Send Alert to All Users</h3>
           <div className="space-y-4">
              <input 
                required
                type="text" 
                placeholder="Notification Title" 
                value={broadcastForm.title}
                onChange={e => setBroadcastForm({...broadcastForm, title: e.target.value})}
                className="w-full bg-gray-50 border-none rounded-xl p-4 text-xs font-bold outline-none focus:ring-1 focus:ring-[#0059b3]"
              />
              <textarea 
                required
                placeholder="Message Content..." 
                value={broadcastForm.message}
                onChange={e => setBroadcastForm({...broadcastForm, message: e.target.value})}
                className="w-full bg-gray-50 border-none rounded-xl p-4 text-xs font-bold outline-none focus:ring-1 focus:ring-[#0059b3] h-32"
              />
              <button 
                type="submit" 
                disabled={isUpdating}
                className="w-full py-5 bg-[#0059b3] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl active:scale-95 disabled:opacity-50"
              >
                {isUpdating ? 'Sending...' : 'Broadcast Now'}
              </button>
           </div>
        </form>
      )}

      {activeTab === 'offers' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-2">
           <button 
             onClick={() => setEditingOffer({ title: '', desc: '', tag: 'Active', code: '', color: 'bg-blue-500' })}
             className="w-full py-4 bg-white border border-dashed border-[#0059b3] text-[#0059b3] rounded-2xl text-[10px] font-black uppercase tracking-widest"
           >
             + Add New Offer
           </button>

           <div className="space-y-4">
              {settings.offers.map(offer => (
                <div key={offer.id} className="bg-white p-5 rounded-[2rem] shadow-sm flex items-center justify-between border border-gray-50">
                   <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 ${offer.color} rounded-2xl flex items-center justify-center text-white text-xl`}>🎁</div>
                      <div>
                         <p className="text-xs font-black text-gray-800">{offer.title}</p>
                         <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{offer.code}</p>
                      </div>
                   </div>
                   <div className="flex gap-2">
                      <button onClick={() => setEditingOffer(offer)} className="p-2 text-blue-500">✏️</button>
                      <button onClick={() => {
                        const newOffers = settings.offers.filter(o => o.id !== offer.id);
                        handleUpdateSetting('offers', newOffers);
                      }} className="p-2 text-red-500">🗑️</button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {/* User Edit Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-[500] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
           <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 space-y-6 shadow-2xl relative">
              <button onClick={() => setSelectedUser(null)} className="absolute top-6 right-6 text-gray-300 hover:text-gray-500">✕</button>
              
              <div className="text-center">
                 <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3 text-2xl">👤</div>
                 <h3 className="text-lg font-black text-gray-800">{selectedUser.name}</h3>
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{selectedUser.phone}</p>
              </div>

              <div className="space-y-4">
                 <div className="bg-gray-50 p-4 rounded-2xl space-y-3">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Wallet Control</p>
                    <div className="flex items-center justify-between">
                       <span className="text-xs font-bold">Balance: ৳{selectedUser.balance.toLocaleString()}</span>
                       <button onClick={() => {
                          const amt = prompt("Enter amount to add (use minus to deduct):");
                          if(amt) {
                            mockDb.adjustBalance(selectedUser.id, parseFloat(amt), "Admin Manual Adjustment");
                            setSelectedUser(null);
                            onRefresh();
                          }
                       }} className="text-[9px] font-black text-[#0059b3] uppercase">Edit</button>
                    </div>
                 </div>

                 <div className="bg-blue-50 p-4 rounded-2xl space-y-3">
                    <p className="text-[9px] font-black text-[#0059b3] uppercase tracking-widest">Commission Settings</p>
                    <div className="flex items-center gap-2">
                       <input 
                         type="number" 
                         value={selectedUser.referralPercentage} 
                         onChange={e => {
                            const val = parseFloat(e.target.value);
                            mockDb.updateUser(selectedUser.id, { referralPercentage: val });
                            setSelectedUser({...selectedUser, referralPercentage: val});
                            onRefresh();
                         }}
                         className="flex-1 bg-white border-none rounded-xl p-3 text-xs font-black outline-none"
                       />
                       <span className="text-xs font-black text-blue-600">%</span>
                    </div>
                 </div>

                 <button 
                   onClick={() => {
                     mockDb.updateUser(selectedUser.id, { isBlocked: !selectedUser.isBlocked });
                     setSelectedUser(null);
                     onRefresh();
                   }}
                   className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest ${selectedUser.isBlocked ? 'bg-green-100 text-green-600' : 'bg-red-50 text-red-600'}`}
                 >
                   {selectedUser.isBlocked ? 'Unblock User' : 'Block User Account'}
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Offer Edit Modal */}
      {editingOffer && (
        <div className="fixed inset-0 z-[500] bg-black/60 backdrop-blur-md flex items-center justify-center p-6">
           <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 space-y-5 shadow-2xl">
              <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest mb-2">Offer Details</h3>
              <input placeholder="Offer Title" value={editingOffer.title} onChange={e => setEditingOffer({...editingOffer, title: e.target.value})} className="w-full bg-gray-50 p-4 rounded-xl text-xs font-bold outline-none" />
              <input placeholder="Offer Description" value={editingOffer.desc} onChange={e => setEditingOffer({...editingOffer, desc: e.target.value})} className="w-full bg-gray-50 p-4 rounded-xl text-xs font-bold outline-none" />
              <div className="flex gap-2">
                <input placeholder="Promo Code" value={editingOffer.code} onChange={e => setEditingOffer({...editingOffer, code: e.target.value})} className="flex-1 bg-gray-50 p-4 rounded-xl text-xs font-bold outline-none" />
                <input placeholder="Tag (e.g. Active)" value={editingOffer.tag} onChange={e => setEditingOffer({...editingOffer, tag: e.target.value})} className="flex-1 bg-gray-50 p-4 rounded-xl text-xs font-bold outline-none" />
              </div>
              <div className="flex gap-2">
                 <button onClick={() => setEditingOffer(null)} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-xl text-[10px] font-black uppercase">Cancel</button>
                 <button onClick={handleSaveOffer} className="flex-1 py-4 bg-[#0059b3] text-white rounded-xl text-[10px] font-black uppercase">Save Offer</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const AdminNavBtn: React.FC<{ active: boolean, onClick: () => void, icon: string, label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`px-5 py-3 rounded-2xl text-[10px] font-black uppercase transition-all whitespace-nowrap flex items-center gap-2 ${active ? 'bg-[#0059b3] text-white shadow-lg' : 'bg-white text-gray-400'}`}
  >
     <span>{icon}</span>
     <span>{label}</span>
  </button>
);

const InsightCard: React.FC<{ label: string, value: string, icon: string, color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col gap-1">
     <div className={`w-8 h-8 ${color} rounded-xl flex items-center justify-center text-sm mb-1`}>{icon}</div>
     <p className="text-[8px] font-black text-gray-400 uppercase">{label}</p>
     <p className="text-lg font-black text-gray-800">{value}</p>
  </div>
);

const EmptyQueue: React.FC<{ label: string }> = ({ label }) => (
  <div className="py-12 bg-gray-50/50 rounded-[2rem] border border-dashed border-gray-200 flex flex-col items-center justify-center opacity-40">
     <p className="text-[10px] font-black uppercase">{label}</p>
  </div>
);

export default AdminDashboard;
