import React, { useState, useRef } from 'react';
import {
  Shield,
  Users,
  Tag,
  Database,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Check,
  Type,
  AlertTriangle,
} from 'lucide-react';
import { UserProfile, AppSettings } from '../../types';
import {
  getAllUsers,
  saveUser,
  deleteUser,
  getAllCategories,
  addCategory,
  deleteCategory,
  exportEntireDatabaseJson,
  importEntireDatabaseJson,
  getAppSettings,
  saveAppSettings,
} from '../../utils/storage';
import { INITIAL_SONG_SHEETS, INITIAL_SAVED_SONGS } from '../../utils/seedData';

export const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>(getAllUsers());
  const [categories, setCategories] = useState<string[]>(getAllCategories());
  const [newCat, setNewCat] = useState('');
  const [settings, setSettings] = useState<AppSettings>(getAppSettings());

  // User modal
  const [newUser, setNewUser] = useState<UserProfile>({
    id: `user_${Date.now()}`,
    name: '',
    email: '',
    role: 'choir_master',
    churchName: settings.defaultChurchName || 'సెయింట్ మేరీస్ కథోలిక దేవాలయం',
  });
  const [showAddUser, setShowAddUser] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showMsg = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleCreateUser = () => {
    if (!newUser.name.trim() || !newUser.email.trim()) {
      alert('దయచేసి పేరు మరియు ఈమెయిల్ ఎంటర్ చేయండి.');
      return;
    }
    saveUser(newUser);
    setUsers(getAllUsers());
    setShowAddUser(false);
    setNewUser({
      id: `user_${Date.now()}`,
      name: '',
      email: '',
      role: 'choir_master',
      churchName: settings.defaultChurchName,
    });
    showMsg('కొత్త యూజర్ విజయవంతంగా సృష్టించబడ్డారు!');
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('ఈ యూజర్‌ను తొలగించాలనుకుంటున్నారా?')) {
      deleteUser(id);
      setUsers(getAllUsers());
      showMsg('యూజర్ తొలగించబడ్డారు.');
    }
  };

  const handleAddCat = () => {
    if (newCat.trim()) {
      addCategory(newCat.trim());
      setCategories(getAllCategories());
      setNewCat('');
      showMsg('కొత్త కేటగిరీ చేర్చబడింది!');
    }
  };

  const handleDeleteCat = (cat: string) => {
    if (confirm(`'${cat}' కేటగిరీని తొలగించాలనుకుంటున్నారా?`)) {
      deleteCategory(cat);
      setCategories(getAllCategories());
      showMsg('కేటగిరీ తొలగించబడింది.');
    }
  };

  // Full Database Backup
  const handleExportBackup = () => {
    const jsonStr = exportEntireDatabaseJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `js_songmaker_full_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showMsg('పూర్తి డేటాబేస్ బ్యాకప్ డౌన్‌లోడ్ అయింది!');
  };

  // Restore Database Backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const ok = importEntireDatabaseJson(content);
      if (ok) {
        setUsers(getAllUsers());
        setCategories(getAllCategories());
        setSettings(getAppSettings());
        showMsg('డేటాబేస్ విజయవంతంగా పునరుద్ధరించబడింది (Restored)!');
        window.location.reload();
      } else {
        alert('బ్యాకప్ ఫైల్ చెల్లదు.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSaveSettings = () => {
    saveAppSettings(settings);
    showMsg('వెబ్‌సైట్ సెట్టింగ్స్ భద్రపరచబడ్డాయి!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-noto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 uppercase">
            <Shield className="w-3.5 h-3.5 text-amber-600" />
            <span>సిస్టమ్ నిర్వహణ</span>
            <span>·</span>
            <span>Admin Console</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            JS SONG MAKER – అడ్మిన్ డాష్‌బోర్డ్
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            వినియోగదారులు, పాటల కేటగిరీలు, ఫాంట్లు మరియు డేటాబేస్ బ్యాకప్‌లను నిర్వహించండి.
          </p>
        </div>

        {feedback && (
          <div className="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-lg flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module 1: Manage Users */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-red-600" />
              <h2 className="text-base font-bold text-slate-900">వినియోగదారుల నిర్వహణ (Manage Users)</h2>
            </div>
            <button
              onClick={() => setShowAddUser(true)}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              కొత్త యూజర్
            </button>
          </div>

          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {users.map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-900">{u.name}</p>
                  <p className="text-[11px] text-slate-500">{u.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-slate-100 text-slate-700">
                    {u.role}
                  </span>
                  {u.role !== 'admin' && (
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Module 2: Song Categories */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-red-600" />
            <h2 className="text-base font-bold text-slate-900">పాటల కేటగిరీలు (Song Categories)</h2>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="కొత్త కేటగిరీ పేరు (ఉదా: ఆరాధన గీతం)..."
              className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
            />
            <button
              onClick={handleAddCat}
              className="px-3.5 py-1.5 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              చేర్చు
            </button>
          </div>

          <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pt-1">
            {categories.map((cat) => (
              <span
                key={cat}
                className="flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 font-medium"
              >
                <span>{cat}</span>
                <button
                  onClick={() => handleDeleteCat(cat)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Module 3: Website Settings */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Type className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">డిఫాల్ట్ చర్చి & ఫాంట్ అమరికలు</h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">డిఫాల్ట్ చర్చి పేరు (Default Church Name)</label>
              <input
                type="text"
                value={settings.defaultChurchName}
                onChange={(e) => setSettings({ ...settings, defaultChurchName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">డిఫాల్ట్ తెలుగు ఫాంట్</label>
                <select
                  value={settings.defaultFontFamily}
                  onChange={(e) => setSettings({ ...settings, defaultFontFamily: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                >
                  <option value="Noto Sans Telugu">నోటో సాన్స్ తెలుగు (Noto Sans Telugu)</option>
                  <option value="Ramabhadra">రామభద్ర (Ramabhadra)</option>
                  <option value="Mandali">మండలి (Mandali)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">డిఫాల్ట్ కాలమ్స్</label>
                <select
                  value={settings.defaultColumns}
                  onChange={(e) => setSettings({ ...settings, defaultColumns: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                >
                  <option value={3}>3 కాలమ్స్ (A4 Landscape - Church Standard)</option>
                  <option value={2}>2 కాలమ్స్</option>
                  <option value={1}>1 కాలమ్</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors text-xs shadow-xs"
            >
              సెట్టింగ్స్ భద్రపరుచు (Save Settings)
            </button>
          </div>
        </div>

        {/* Module 4: Storage, Backups & Restore */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">స్టోరేజ్ & బ్యాకప్ (Storage & Backups)</h2>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            మీరు తయారుచేసిన అన్ని పాటల పత్రాలు, లైబ్రరీ పాటలు, మరియు హెడ్డింగ్స్‌ను సురక్షితంగా మీ కంప్యూటర్‌లోకి JSON ఫైల్ రూపంలో బ్యాకప్ చేసుకోండి.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={handleExportBackup}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors text-xs shadow-xs"
            >
              <Download className="w-4 h-4" />
              పూర్తి బ్యాకప్ డౌన్‌లోడ్ (Backup Database)
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportBackup}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold rounded-xl transition-colors text-xs shadow-xs"
            >
              <Upload className="w-4 h-4 text-blue-600" />
              బ్యాకప్ పునరుద్ధరణ (Restore from Backup)
            </button>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-noto">కొత్త వినియోగదారుని చేర్చండి</h3>
            <div className="space-y-3 text-xs font-noto">
              <div>
                <label className="font-bold text-slate-700 block mb-1">పేరు</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="ఉదా: బ్రదర్ డేవిడ్"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">ఈమెయిల్</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="choir@church.org"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">పాత్ర (Role)</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="choir_master">గాయక బృందం లీడర్ (Choir Master)</option>
                  <option value="editor">పారిష్ సెక్రటరీ / ఎడిటర్</option>
                  <option value="member">సభ్యుడు (Member)</option>
                  <option value="admin">అడ్మిన్ (Admin)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowAddUser(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                రద్దు
              </button>
              <button
                onClick={handleCreateUser}
                className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-xs"
              >
                చేర్చు
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
