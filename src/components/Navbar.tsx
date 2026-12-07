import React from 'react';
import {
  FileText,
  Music,
  FolderOpen,
  Library,
  Bookmark,
  LayoutTemplate,
  Settings,
  Shield,
  User,
  CheckCircle2,
  Clock,
  Globe,
} from 'lucide-react';
import { UserProfile } from '../types';
import { Language, TRANSLATIONS } from '../utils/i18n';

export type NavTab =
  | 'dashboard'
  | 'create_sheet'
  | 'add_doc'
  | 'my_documents'
  | 'saved_songs'
  | 'my_headings'
  | 'templates'
  | 'settings'
  | 'admin';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  currentUser: UserProfile;
  onOpenAuth: () => void;
  saveStatus: 'saved' | 'saving' | 'idle';
  language: Language;
  onToggleLanguage: (lang: Language) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  currentUser,
  onOpenAuth,
  saveStatus,
  language,
  onToggleLanguage,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-white shadow-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-2.5 text-left focus:outline-none group"
            >
              <div className="w-9 h-9 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-sm font-bold tracking-wider">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap block leading-tight">
                  {t.appName}
                </span>
                <span className="text-[11px] text-slate-400 font-medium block -mt-0.5 whitespace-nowrap">
                  {t.appSubtitle}
                </span>
              </div>
            </button>
          </div>

          {/* Zone 2: Navigation Links (single line) */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto py-1">
            <button
              onClick={() => onSelectTab('dashboard')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'dashboard'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {t.dashboard}
            </button>

            <button
              onClick={() => onSelectTab('create_sheet')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'create_sheet'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'text-red-300 hover:text-white hover:bg-red-900/40'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              {t.createSheet}
            </button>

            <button
              onClick={() => onSelectTab('add_doc')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'add_doc'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {t.addDoc}
            </button>

            <button
              onClick={() => onSelectTab('my_documents')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'my_documents'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              {t.myDocuments}
            </button>

            <button
              onClick={() => onSelectTab('saved_songs')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'saved_songs'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Library className="w-3.5 h-3.5" />
              {t.savedSongs}
            </button>

            <button
              onClick={() => onSelectTab('my_headings')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'my_headings'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {t.myHeadings}
            </button>

            <button
              onClick={() => onSelectTab('templates')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'templates'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              {t.templates}
            </button>

            <button
              onClick={() => onSelectTab('settings')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              {t.settings}
            </button>

            {currentUser.role === 'admin' && (
              <button
                onClick={() => onSelectTab('admin')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  activeTab === 'admin'
                    ? 'bg-amber-600 text-white'
                    : 'text-amber-300 hover:text-white hover:bg-amber-900/40'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                {t.adminPanel}
              </button>
            )}
          </nav>

          {/* Zone 3: Language Toggle, Save Status, User Profile */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Language Change Option Button */}
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700 shadow-xs">
              <div className="px-1.5 text-slate-400 flex items-center">
                <Globe className="w-3.5 h-3.5" />
              </div>
              <button
                onClick={() => onToggleLanguage('te')}
                className={`px-2 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap ${
                  language === 'te'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="తెలుగు భాషను ఎంచుకోండి"
              >
                తెలుగు
              </button>
              <button
                onClick={() => onToggleLanguage('en')}
                className={`px-2 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Switch to English"
              >
                English
              </button>
            </div>

            {saveStatus === 'saving' && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-amber-300 bg-amber-950/60 px-2.5 py-1 rounded border border-amber-800/50">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>{t.saving}</span>
              </div>
            )}
            {saveStatus === 'saved' && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-800/50">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.saved}</span>
              </div>
            )}

            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors whitespace-nowrap"
              title={t.switchUser}
            >
              <div className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-slate-300">
                <User className="w-3.5 h-3.5" />
              </div>
              <span className="hidden sm:inline max-w-[130px] truncate">{currentUser.name}</span>
            </button>
          </div>
        </div>

        {/* Mobile secondary tab strip */}
        <div className="flex lg:hidden overflow-x-auto py-2 gap-1 border-t border-slate-800 scrollbar-none items-center">
          <button
            onClick={() => onSelectTab('dashboard')}
            className={`px-2.5 py-1 text-xs rounded whitespace-nowrap ${
              activeTab === 'dashboard' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            {t.dashboard}
          </button>
          <button
            onClick={() => onSelectTab('create_sheet')}
            className={`px-2.5 py-1 text-xs rounded whitespace-nowrap ${
              activeTab === 'create_sheet' ? 'bg-red-600 text-white' : 'text-red-300'
            }`}
          >
            {t.createSheet}
          </button>
          <button
            onClick={() => onSelectTab('add_doc')}
            className={`px-2.5 py-1 text-xs rounded whitespace-nowrap ${
              activeTab === 'add_doc' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            {t.addDoc}
          </button>
          <button
            onClick={() => onSelectTab('my_documents')}
            className={`px-2.5 py-1 text-xs rounded whitespace-nowrap ${
              activeTab === 'my_documents' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            {t.myDocuments}
          </button>
          <button
            onClick={() => onSelectTab('saved_songs')}
            className={`px-2.5 py-1 text-xs rounded whitespace-nowrap ${
              activeTab === 'saved_songs' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            {t.savedSongs}
          </button>
          <button
            onClick={() => onSelectTab('my_headings')}
            className={`px-2.5 py-1 text-xs rounded whitespace-nowrap ${
              activeTab === 'my_headings' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            {t.myHeadings}
          </button>
          <button
            onClick={() => onSelectTab('templates')}
            className={`px-2.5 py-1 text-xs rounded whitespace-nowrap ${
              activeTab === 'templates' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            {t.templates}
          </button>
          <button
            onClick={() => onSelectTab('settings')}
            className={`px-2.5 py-1 text-xs rounded whitespace-nowrap ${
              activeTab === 'settings' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            {t.settings}
          </button>
        </div>
      </div>
    </header>
  );
};
