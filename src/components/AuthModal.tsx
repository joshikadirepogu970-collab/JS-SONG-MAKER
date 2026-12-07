import React, { useState } from 'react';
import { User, X, Check, Shield, Music, FileText } from 'lucide-react';
import { UserProfile } from '../types';
import { getAllUsers, saveUser, setCurrentUser } from '../utils/storage';

interface AuthModalProps {
  currentUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  currentUser,
  onSelectUser,
  onClose,
}) => {
  const users = getAllUsers();
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customChurch, setCustomChurch] = useState('సెయింట్ మేరీస్ కథోలిక దేవాలయం');

  const handleCreateAndLogin = () => {
    if (!customName.trim() || !customEmail.trim()) {
      alert('దయచేసి పేరు మరియు ఈమెయిల్ ఎంటర్ చేయండి.');
      return;
    }
    const created: UserProfile = {
      id: `user_${Date.now()}`,
      name: customName.trim(),
      email: customEmail.trim(),
      role: 'choir_master',
      churchName: customChurch.trim(),
    };
    saveUser(created);
    setCurrentUser(created);
    onSelectUser(created);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden font-noto">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-red-500" />
            <h3 className="text-base font-bold">యూజర్ లాగిన్ (Login / Switch User)</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase block mb-2">
              ఖాతాను ఎంచుకోండి (Select Account)
            </label>
            <div className="space-y-2">
              {users.map((u) => {
                const isSelected = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => {
                      setCurrentUser(u);
                      onSelectUser(u);
                      onClose();
                    }}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'border-red-600 bg-red-50/70 text-red-950 ring-1 ring-red-500'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{u.churchName}</p>
                    </div>
                    {isSelected && <Check className="w-5 h-5 text-red-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <label className="text-xs font-bold text-slate-700 block mb-2">
              లేదా కొత్త వినియోగదారునిగా సైన్ ఇన్ అవ్వండి
            </label>
            <div className="space-y-2.5 text-xs">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="మీ పేరు (Full Name)..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="మీ ఈమెయిల్ (Email)..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={customChurch}
                onChange={(e) => setCustomChurch(e.target.value)}
                placeholder="చర్చి పేరు (Church Name)..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <button
                onClick={handleCreateAndLogin}
                className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors mt-1 shadow-xs"
              >
                కొత్త ఖాతాతో లాగిన్ అవ్వండి
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
