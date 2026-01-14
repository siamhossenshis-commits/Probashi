
import { User, Transaction, UserRole, KYCStatus, TransactionStatus, TransactionType, AppSettings, AppNotification } from '../types';

const DB_KEY = 'probashi_db';
const SETTINGS_KEY = 'probashi_settings';

const initialSettings: AppSettings = {
  appName: "Probashi Bangladesh Exchange",
  logoUrl: "", 
  fbLink: "https://facebook.com/probashibangladeshexchange",
  tgLink: "https://t.me/probashi_exchange",
  waLink: "https://wa.me/8801700000000",
  announcement: "Welcome to Probashi Bangladesh! All deposits are processed within 15 mins.",
  methodDetails: {
    "bKash": [
      { label: "Personal", value: "017XXXXXXXX" },
      { label: "Agent", value: "017YYYYYYYY" }
    ],
    "Nagad": [
      { label: "Personal", value: "017XXXXXXXX" },
      { label: "Agent", value: "017YYYYYYYY" }
    ],
    "Binance": [{ label: "Pay ID", value: "123456789" }],
    "Bank Account": [{ label: "Acc Number", value: "123.456.7890" }]
  },
  methodIcons: {},
  serviceIcons: {},
  offers: []
};

const initialUsers: User[] = [
  {
    id: 'admin_1',
    name: 'Admin Himu',
    email: 'himu4868@gmail.com',
    phone: '01700000000',
    role: UserRole.ADMIN,
    balance: 999999,
    kycStatus: KYCStatus.APPROVED,
    isBlocked: false,
    pin: '1234',
    referralCode: 'PROBASHI69',
    referralPercentage: 10,
    totalReferralEarnings: 0,
    firstTxBonusClaimed: true,
    createdAt: new Date().toISOString(),
  }
];

export const mockDb = {
  load: () => {
    try {
      const data = localStorage.getItem(DB_KEY);
      if (!data) {
        const initial = { users: initialUsers, transactions: [], notifications: [] as AppNotification[] };
        localStorage.setItem(DB_KEY, JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(data);
    } catch (e) {
      return { users: initialUsers, transactions: [], notifications: [] };
    }
  },

  loadSettings: (): AppSettings => {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(initialSettings));
        return initialSettings;
      }
      return JSON.parse(data);
    } catch (e) {
      return initialSettings;
    }
  },

  saveSettings: (settings: AppSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent('settings_updated', { detail: settings }));
  },

  save: (users: User[], transactions: Transaction[], notifications: AppNotification[]) => {
    localStorage.setItem(DB_KEY, JSON.stringify({ users, transactions, notifications }));
  },

  broadcastNotification: (title: string, message: string) => {
    const data = mockDb.load();
    const newNotifs = data.users.filter(u => u.role === UserRole.USER).map(u => ({
      id: Math.random().toString(36).substr(2, 9),
      userId: u.id,
      title,
      message,
      timestamp: new Date().toISOString(),
      isRead: false,
      type: 'alert'
    }));
    data.notifications = [...newNotifs, ...data.notifications];
    mockDb.save(data.users, data.transactions, data.notifications);
  },

  sendEmail: (userId: string, subject: string, body: string) => {
    const data = mockDb.load();
    const newNotification: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      title: subject,
      message: body,
      timestamp: new Date().toISOString(),
      isRead: false,
      type: 'alert'
    };
    data.notifications.unshift(newNotification);
    mockDb.save(data.users, data.transactions, data.notifications);
    window.dispatchEvent(new CustomEvent('system_notification', { detail: newNotification }));
  },

  registerUser: (newUser: User) => {
    const data = mockDb.load();
    data.users.push(newUser);
    mockDb.save(data.users, data.transactions, data.notifications);
    return newUser;
  },

  updateUser: (userId: string, updates: Partial<User>) => {
    const data = mockDb.load();
    const index = data.users.findIndex(u => u.id === userId);
    if (index !== -1) {
      data.users[index] = { ...data.users[index], ...updates };
      mockDb.save(data.users, data.transactions, data.notifications);
      return data.users[index];
    }
    return null;
  },

  adjustBalance: (userId: string, amount: number, note: string) => {
    const data = mockDb.load();
    const user = data.users.find(u => u.id === userId);
    if (user) {
      user.balance += amount;
      mockDb.save(data.users, data.transactions, data.notifications);
      mockDb.sendEmail(userId, 'Balance Update 💰', `Your wallet has been updated. Note: ${note}`);
      return true;
    }
    return false;
  },

  addTransaction: (tx: Transaction) => {
    const data = mockDb.load();
    data.transactions.unshift(tx);
    mockDb.save(data.users, data.transactions, data.notifications);
  },

  approveTransaction: (txId: string) => {
    const data = mockDb.load();
    const txIndex = data.transactions.findIndex(t => t.id === txId);
    if (txIndex !== -1 && data.transactions[txIndex].status === TransactionStatus.PENDING) {
      const tx = data.transactions[txIndex];
      const userIndex = data.users.findIndex(u => u.id === tx.userId);
      
      if (userIndex !== -1) {
        const user = data.users[userIndex];
        
        // Approve Balance
        if (tx.type === TransactionType.ADD_MONEY) {
          user.balance += tx.amount;
          
          // AUTO REFERRAL COMMISSION LOGIC
          if (!user.firstTxBonusClaimed && user.referredBy) {
            const referrer = data.users.find(u => u.referralCode === user.referredBy);
            if (referrer) {
              // Use admin set percentage for referrer
              const commission = (tx.amount * (referrer.referralPercentage || 5)) / 100;
              referrer.balance += commission;
              referrer.totalReferralEarnings += commission;
              mockDb.sendEmail(referrer.id, 'Referral Reward 🎁', `You earned ৳${commission.toLocaleString()} from your friend ${user.name}'s first deposit!`);
            }
            user.firstTxBonusClaimed = true;
          }
        }
        
        data.transactions[txIndex].status = TransactionStatus.APPROVED;
        mockDb.save(data.users, data.transactions, data.notifications);
        mockDb.sendEmail(tx.userId, 'Request Approved ✅', `Your ৳${tx.amount.toLocaleString()} ${tx.type.replace('_', ' ')} was approved.`);
      }
    }
  },

  rejectTransaction: (txId: string) => {
    const data = mockDb.load();
    const txIndex = data.transactions.findIndex(t => t.id === txId);
    if (txIndex !== -1 && data.transactions[txIndex].status === TransactionStatus.PENDING) {
      const tx = data.transactions[txIndex];
      if (tx.type === TransactionType.WITHDRAW || tx.type === TransactionType.SEND_MONEY) {
         const user = data.users.find(u => u.id === tx.userId);
         if (user) user.balance += tx.amount;
      }
      data.transactions[txIndex].status = TransactionStatus.REJECTED;
      mockDb.save(data.users, data.transactions, data.notifications);
      mockDb.sendEmail(tx.userId, 'Request Rejected ❌', `Your ৳${tx.amount.toLocaleString()} request was rejected.`);
    }
  },

  markNotificationsRead: (userId: string) => {
    const data = mockDb.load();
    data.notifications = data.notifications.map(n => n.userId === userId ? { ...n, isRead: true } : n);
    mockDb.save(data.users, data.transactions, data.notifications);
  }
};
