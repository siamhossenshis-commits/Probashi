
import React, { useState, useRef, useEffect } from 'react';
import { User, KYCStatus } from '../types';
import { mockDb } from '../services/mockApi';

interface ProfileViewProps {
  user: User;
  onRefresh: () => void;
  onLogout: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onRefresh, onLogout }) => {
  const [front, setFront] = useState<string | null>(user.nidFront || null);
  const [back, setBack] = useState<string | null>(user.nidBack || null);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(user.profilePhoto || null);
  
  const [submitting, setSubmitting] = useState(false);
  
  // Camera State
  const [cameraMode, setCameraMode] = useState<{ active: boolean; target: 'front' | 'back' | 'profile' | null }>({ active: false, target: null });
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraLoading, setIsCameraLoading] = useState(false);

  // Hidden File Inputs Refs
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const profileInputRef = useRef<HTMLInputElement>(null);

  // Preview State
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // PIN Change State
  const [showPinChange, setShowPinChange] = useState(false);
  const [pinStep, setPinStep] = useState<'current' | 'new' | 'confirm'>('current');
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const startCamera = async (target: 'front' | 'back' | 'profile') => {
    setIsCameraLoading(true);
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const facingMode = target === 'profile' ? 'user' : 'environment';
      const constraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      setCameraMode({ active: true, target });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsCameraLoading(false);
        };
      }
    } catch (err) {
      setIsCameraLoading(false);
      console.error("Camera error:", err);
      alert("Camera could not be opened. Check permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraMode({ active: false, target: null });
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d', { alpha: false });
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        if (cameraMode.target === 'profile') {
           context.translate(canvas.width, 0);
           context.scale(-1, 1);
        }
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        
        handleDataUpdate(cameraMode.target!, dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'front' | 'back' | 'profile') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      handleDataUpdate(target, base64String);
      e.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleDataUpdate = (target: 'front' | 'back' | 'profile', data: string) => {
    if (target === 'front') {
      setFront(data);
    } else if (target === 'back') {
      setBack(data);
    } else if (target === 'profile') {
      setProfilePhoto(data);
      mockDb.updateUser(user.id, { profilePhoto: data });
      onRefresh();
    }
  };

  const handlePinKeypad = (num: string | number) => {
    setPinError('');
    if (num === 'C') {
      if (pinStep === 'current') setCurrentPinInput('');
      else if (pinStep === 'new') setNewPinInput('');
      else setConfirmPinInput('');
      return;
    }
    const val = num.toString();
    const activeInput = pinStep === 'current' ? currentPinInput : pinStep === 'new' ? newPinInput : confirmPinInput;
    
    if (activeInput.length < 4) {
      const next = activeInput + val;
      if (pinStep === 'current') {
        setCurrentPinInput(next);
        if (next.length === 4) {
          if (next === user.pin) {
            setTimeout(() => setPinStep('new'), 300);
          } else {
            setPinError('Incorrect Current PIN');
            setTimeout(() => setCurrentPinInput(''), 600);
          }
        }
      } else if (pinStep === 'new') {
        setNewPinInput(next);
        if (next.length === 4) setTimeout(() => setPinStep('confirm'), 300);
      } else if (pinStep === 'confirm') {
        setConfirmPinInput(next);
        if (next.length === 4) {
          if (next === newPinInput) {
            mockDb.updateUser(user.id, { pin: next });
            alert("Security PIN successfully updated!");
            resetPinState();
            onRefresh();
          } else {
            setPinError('PIN mismatch');
            setTimeout(() => setConfirmPinInput(''), 600);
          }
        }
      }
    }
  };

  const resetPinState = () => {
    setShowPinChange(false);
    setPinStep('current');
    setCurrentPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setPinError('');
  };

  const handleSubmitKYC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!front || !back || !profilePhoto) {
      alert("Please provide all documents.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      mockDb.updateUser(user.id, { 
        nidFront: front, 
        nidBack: back, 
        profilePhoto: profilePhoto,
        kycStatus: KYCStatus.PENDING 
      });
      setSubmitting(false);
      onRefresh();
      alert("Documents submitted for review!");
    }, 1200);
  };

  return (
    <div className="p-5 space-y-6 pb-32 animate-in fade-in transition-all">
      <div className="bg-[#0059b3] rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl transition-transform group-active:scale-110"></div>
        <div className="flex flex-col items-center relative z-10 text-center">
          <div className="relative mb-6">
            <div className={`w-32 h-32 rounded-full border-4 border-white/20 shadow-2xl overflow-hidden bg-white/10 flex items-center justify-center backdrop-blur-md`}>
              {profilePhoto ? <img src={profilePhoto} className="w-full h-full object-cover animate-in fade-in duration-300" /> : <span className="text-white font-black text-4xl">{user.name[0]}</span>}
            </div>
            
            {user.kycStatus !== KYCStatus.APPROVED && (
              <div className="absolute bottom-1 right-1 flex gap-2">
                <button onClick={() => startCamera('profile')} className="w-10 h-10 bg-amber-400 text-white rounded-2xl flex items-center justify-center shadow-lg border-2 border-white transition-all active:scale-90">
                  📷
                </button>
                <button onClick={() => profileInputRef.current?.click()} className="w-10 h-10 bg-white text-[#0059b3] rounded-2xl flex items-center justify-center shadow-lg border-2 border-white transition-all active:scale-90">
                  📁
                </button>
                <input type="file" accept="image/*" ref={profileInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'profile')} />
              </div>
            )}
          </div>
          <h2 className="text-2xl font-black tracking-tight">{user.name}</h2>
          <p className="text-[10px] font-black opacity-60 tracking-[0.3em] uppercase mt-1">{user.phone}</p>
        </div>
      </div>

      {/* Security Settings Section */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden">
        <div className="p-7 border-b border-gray-50 bg-gray-50/50">
           <h3 className="text-[12px] font-black text-gray-800 uppercase tracking-widest">Security Settings</h3>
        </div>
        <div className="p-7 space-y-4">
           <button 
             onClick={() => setShowPinChange(true)}
             className="w-full bg-blue-50/50 p-6 rounded-3xl border border-blue-100 flex items-center justify-between group active:scale-[0.98] transition-all"
           >
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-[#0059b3] shadow-sm border border-blue-50 text-xl">🛡️</div>
                 <div className="text-left">
                    <p className="text-sm font-black text-gray-800">Change Wallet PIN</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Update your 4-digit security code</p>
                 </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-blue-500 shadow-sm transition-transform group-hover:translate-x-1">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
              </div>
           </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden">
        <div className="p-7 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
           <div>
              <h3 className="text-[12px] font-black text-gray-800 uppercase tracking-widest">NID Verification</h3>
           </div>
           <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm ${user.kycStatus === KYCStatus.APPROVED ? 'bg-green-100 text-green-600' : user.kycStatus === KYCStatus.PENDING ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'}`}>{user.kycStatus}</span>
        </div>
        
        <div className="p-7 space-y-8">
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-3">
               <label className="text-[9px] font-black text-gray-400 uppercase ml-1">Front Part</label>
               <div className="relative aspect-[4/3] bg-gray-50 border-2 border-dashed rounded-[2rem] flex items-center justify-center overflow-hidden border-gray-200 transition-all active:scale-[0.98]">
                  {front ? (
                    <div className="relative w-full h-full group">
                      <img src={front} className="w-full h-full object-cover animate-in fade-in duration-300" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button onClick={() => setPreviewImage({ url: front, title: 'NID Front' })} className="w-9 h-9 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/30 active:scale-90 transition-all">👁️</button>
                        {user.kycStatus !== KYCStatus.APPROVED && (
                          <button onClick={() => startCamera('front')} className="w-9 h-9 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/30 active:scale-90 transition-all">📷</button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                       <button onClick={() => startCamera('front')} className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center shadow-sm text-blue-500 border border-blue-50 transition-all active:scale-90">📷</button>
                       <button onClick={() => frontInputRef.current?.click()} className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center shadow-sm text-[#0059b3] border border-blue-50 transition-all active:scale-90">📁</button>
                    </div>
                  )}
                  <input type="file" accept="image/*" ref={frontInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'front')} />
               </div>
             </div>

             <div className="space-y-3">
               <label className="text-[9px] font-black text-gray-400 uppercase ml-1">Back Part</label>
               <div className="relative aspect-[4/3] bg-gray-50 border-2 border-dashed rounded-[2rem] flex items-center justify-center overflow-hidden border-gray-200 transition-all active:scale-[0.98]">
                  {back ? (
                    <div className="relative w-full h-full group">
                      <img src={back} className="w-full h-full object-cover animate-in fade-in duration-300" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button onClick={() => setPreviewImage({ url: back, title: 'NID Back' })} className="w-9 h-9 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/30 active:scale-90 transition-all">👁️</button>
                        {user.kycStatus !== KYCStatus.APPROVED && (
                          <button onClick={() => startCamera('back')} className="w-9 h-9 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/30 active:scale-90 transition-all">📷</button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                       <button onClick={() => startCamera('back')} className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center shadow-sm text-blue-500 border border-blue-50 transition-all active:scale-90">📷</button>
                       <button onClick={() => backInputRef.current?.click()} className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center shadow-sm text-[#0059b3] border border-blue-50 transition-all active:scale-90">📁</button>
                    </div>
                  )}
                  <input type="file" accept="image/*" ref={backInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'back')} />
               </div>
             </div>
          </div>

          <div className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-100/50">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                   <div className="w-14 h-14 rounded-2xl border-4 border-white shadow-xl overflow-hidden bg-white">
                     {profilePhoto ? <img src={profilePhoto} className="w-full h-full object-cover animate-in fade-in duration-300" /> : <div className="w-full h-full flex items-center justify-center text-2xl">👤</div>}
                   </div>
                   <div>
                      <h4 className="text-[11px] font-black text-[#0059b3] uppercase">Identity Selfie</h4>
                      <p className="text-[9px] font-bold text-gray-400">Live verification</p>
                   </div>
                </div>
                {user.kycStatus !== KYCStatus.APPROVED && (
                  <div className="flex gap-2">
                     <button onClick={() => startCamera('profile')} className="w-11 h-11 bg-amber-400 text-white rounded-2xl shadow-lg border-2 border-white flex items-center justify-center transition-all active:scale-90">📷</button>
                     <button onClick={() => profileInputRef.current?.click()} className="w-11 h-11 bg-white text-[#0059b3] rounded-2xl shadow-lg border-2 border-white flex items-center justify-center transition-all active:scale-90">📁</button>
                  </div>
                )}
             </div>
          </div>

          {user.kycStatus !== KYCStatus.APPROVED && (
            <button onClick={handleSubmitKYC} disabled={submitting || !front || !back || !profilePhoto} className="w-full py-6 rounded-3xl text-[12px] font-black bg-[#0059b3] text-white uppercase tracking-[0.2em] shadow-2xl active:scale-[0.98] transition-all disabled:opacity-50">
              {submitting ? 'Submitting...' : 'Submit Verification'}
            </button>
          )}
        </div>
      </div>

      <button onClick={onLogout} className="w-full py-6 rounded-[2.5rem] bg-gray-100 text-gray-400 font-black text-[11px] uppercase tracking-[0.3em] active:scale-95 transition-all">Sign Out</button>

      {/* PIN Change Modal */}
      {showPinChange && (
        <div className="fixed inset-0 z-[800] bg-black/80 backdrop-blur-xl flex items-end justify-center p-4 animate-in fade-in duration-300">
           <div className="bg-white rounded-t-[3.5rem] p-10 pb-14 w-full max-w-sm space-y-10 shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
              <div className="text-center space-y-3">
                 <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-2 text-3xl">🔑</div>
                 <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">
                    {pinStep === 'current' ? 'Security Check' : pinStep === 'new' ? 'Set New PIN' : 'Confirm New PIN'}
                 </h3>
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    {pinStep === 'current' ? 'Enter your current 4-digit PIN' : pinStep === 'new' ? 'Create a secure new 4-digit code' : 'Re-enter your new PIN to confirm'}
                 </p>
              </div>

              <div className="flex justify-center gap-5">
                 {[...Array(4)].map((_, i) => {
                    const activeVal = pinStep === 'current' ? currentPinInput : pinStep === 'new' ? newPinInput : confirmPinInput;
                    return (
                       <div key={i} className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ${activeVal.length > i ? 'bg-[#0059b3] border-[#0059b3] scale-125' : 'bg-transparent border-gray-100'}`}></div>
                    );
                 })}
              </div>

              {pinError && <p className="text-center text-red-500 text-[10px] font-black uppercase tracking-widest animate-pulse">{pinError}</p>}

              <div className="grid grid-cols-3 gap-4">
                 {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '✕'].map(n => (
                    <button 
                       key={n} 
                       type="button" 
                       onClick={() => n === '✕' ? resetPinState() : handlePinKeypad(n)}
                       className="h-16 bg-gray-50 border border-gray-100 rounded-3xl text-2xl font-black text-gray-700 active:bg-blue-50 active:text-[#0059b3] active:scale-90 transition-all flex items-center justify-center"
                    >
                       {n}
                    </button>
                 ))}
              </div>

              <button onClick={resetPinState} className="w-full text-center text-[10px] font-black text-gray-300 uppercase tracking-widest pt-2">Cancel Process</button>
           </div>
        </div>
      )}

      {cameraMode.active && (
        <div className="fixed inset-0 z-[600] bg-black flex flex-col items-center justify-center animate-in fade-in duration-300">
           <div className="absolute top-10 left-0 right-0 px-8 flex justify-between items-center z-20">
              <span className="text-white font-black text-sm uppercase tracking-widest">{cameraMode.target === 'profile' ? 'Selfie Verification' : 'NID Scan'}</span>
              <button onClick={stopCamera} className="w-12 h-12 bg-white/10 backdrop-blur-md text-white rounded-2xl flex items-center justify-center text-2xl transition-all active:scale-90">✕</button>
           </div>

           <div className="relative w-full max-w-sm aspect-[3/4] overflow-hidden bg-gray-900 shadow-2xl">
              {isCameraLoading && (
                 <div className="absolute inset-0 z-10 bg-black flex flex-col items-center justify-center">
                    <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                 </div>
              )}
              <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover ${cameraMode.target === 'profile' ? 'scale-x-[-1]' : ''}`} />
              
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                 {cameraMode.target === 'profile' ? (
                   <div className="w-[70%] h-[60%] border-4 border-blue-400/50 rounded-[120px] shadow-[0_0_0_2000px_rgba(0,0,0,0.7)]"></div>
                 ) : (
                   <div className="w-[85%] h-[45%] border-4 border-blue-400/50 rounded-3xl shadow-[0_0_0_2000px_rgba(0,0,0,0.7)]"></div>
                 )}
              </div>
           </div>
           
           <div className="mt-12 flex items-center gap-14 relative z-20">
              <button onClick={stopCamera} className="w-14 h-14 bg-white/5 text-white rounded-full flex items-center justify-center transition-all active:scale-90">✕</button>
              <button onClick={capturePhoto} disabled={isCameraLoading} className="w-20 h-20 bg-white rounded-full p-2 shadow-2xl transition-all active:scale-90 disabled:opacity-50">
                 <div className="w-full h-full bg-white rounded-full border-4 border-gray-100 shadow-inner"></div>
              </button>
              <div className="w-14 h-14"></div>
           </div>
        </div>
      )}

      {previewImage && (
        <div className="fixed inset-0 z-[700] bg-black/95 flex flex-col items-center justify-center p-6 animate-in fade-in transition-all">
           <img src={previewImage.url} className="max-w-full max-h-[75vh] object-contain rounded-3xl shadow-2xl" />
           <div className="mt-8 flex flex-col items-center gap-4">
              <h4 className="text-white/50 text-[10px] font-black uppercase tracking-widest">{previewImage.title}</h4>
              <button onClick={() => setPreviewImage(null)} className="py-4 px-12 bg-white rounded-full text-gray-800 font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 shadow-xl">Close</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default ProfileView;
