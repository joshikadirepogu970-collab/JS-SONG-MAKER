import React from 'react';
import {
  FileText,
  Music,
  FolderOpen,
  Library,
  Bookmark,
  LayoutTemplate,
  Settings,
  Plus,
  Printer,
  Download,
  Copy,
  Trash2,
  Calendar,
  Eye,
  Check,
} from 'lucide-react';
import { AppDocument, SongSheetDocument } from '../types';
import { NavTab } from './Navbar';
import { Language, TRANSLATIONS } from '../utils/i18n';

interface DashboardProps {
  documents: AppDocument[];
  totalSavedSongsCount: number;
  onNavigate: (tab: NavTab) => void;
  onOpenDocument: (doc: AppDocument) => void;
  onCreateNewSheet: () => void;
  onCreateNewGeneralDoc: () => void;
  onDeleteDocument: (id: string) => void;
  onDuplicateDocument: (id: string) => void;
  onExportPdf: (doc: AppDocument) => void;
  language: Language;
}

export const Dashboard: React.FC<DashboardProps> = ({
  documents,
  totalSavedSongsCount,
  onNavigate,
  onOpenDocument,
  onCreateNewSheet,
  onCreateNewGeneralDoc,
  onDeleteDocument,
  onDuplicateDocument,
  onExportPdf,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const songSheetsCount = documents.filter((d) => d.type === 'song_sheet').length;
  const generalDocsCount = documents.filter((d) => d.type === 'general_doc').length;
  const recentDocuments = [...documents]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  // Find Feast Day sheet for quick highlight
  const feastDayDoc = documents.find((d) => d.id === 'sheet_feast_day') || documents[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-300">
            <span>{t.churchHymnEditor}</span>
            <span>·</span>
            <span>{t.printReady}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-noto">
            {t.appBannerTitle}
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl font-noto leading-relaxed">
            {t.appBannerSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={onCreateNewSheet}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl shadow-md transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            {t.createNewSheet}
          </button>
          <button
            onClick={onCreateNewGeneralDoc}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-xl border border-slate-600 transition-colors text-sm"
          >
            <FileText className="w-4 h-4" />
            {t.createNewGeneralDoc}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{t.allDocs}</span>
            <FolderOpen className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">{documents.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">{t.allDocsSub}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{t.songSheets}</span>
            <Music className="w-4 h-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-red-700 mt-2 tabular-nums">{songSheetsCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">{t.songSheetsSub}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{t.savedSongsCount}</span>
            <Library className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-700 mt-2 tabular-nums">{totalSavedSongsCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">{t.savedSongsSub}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{t.generalDocs}</span>
            <FileText className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-700 mt-2 tabular-nums">{generalDocsCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">{t.generalDocsSub}</p>
        </div>
      </div>

      {/* Featured Template Spotlight: The exact format requested by user */}
      {feastDayDoc && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-red-700 uppercase tracking-wide">
                <span>ప్రత్యేక పండుగ పాటల పత్రం (Featured Mass Sheet)</span>
                <span>·</span>
                <span>2-పేజీల ప్రింట్ ఫార్మాట్</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 font-noto mt-1">
                {feastDayDoc.title}
              </h2>
              <p className="text-xs text-slate-500 font-noto mt-0.5">
                పరిశుద్ధ మరియ తల్లి జన్మదిన పండుగ దివ్యబలి పూజ పాటలు - 3 కాలమ్స్ బాక్స్ లేఅవుట్ (Front & Back)
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => onOpenDocument(feastDayDoc)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                ఎడిట్ & ప్రివ్యూ (Open)
              </button>
              <button
                onClick={() => onExportPdf(feastDayDoc)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-medium rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                PDF డౌన్‌లోడ్
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-slate-300 rounded-lg p-3 bg-slate-50/50">
                <span className="text-[11px] font-bold text-red-700 uppercase block mb-1">కాలమ్ 1</span>
                <p className="text-xs font-bold text-slate-900 font-noto">పరిశుద్ధ మరియ తల్లి జన్మదిన పండుగ...</p>
                <p className="text-[11px] text-slate-600 font-noto mt-1">1. ప్రవేశ గీతం: సరిగమలా సరిగమలా......</p>
              </div>
              <div className="border border-slate-300 rounded-lg p-3 bg-slate-50/50">
                <span className="text-[11px] font-bold text-red-700 uppercase block mb-1">కాలమ్ 2</span>
                <p className="text-xs font-bold text-slate-900 font-noto">2. పశ్చాత్తాప గీతం</p>
                <p className="text-[11px] text-slate-600 font-noto mt-1">మన్నించుమా ప్రభూ కరుణించుమా...</p>
                <p className="text-xs font-bold text-slate-900 font-noto mt-2">3. గ్లోరియా గీతం</p>
                <p className="text-[11px] text-slate-600 font-noto mt-0.5">మహోన్నతమున దేవునికి మహిమ...</p>
              </div>
              <div className="border border-slate-300 rounded-lg p-3 bg-slate-50/50">
                <span className="text-[11px] font-bold text-red-700 uppercase block mb-1">కాలమ్ 3 & పేజీ 2</span>
                <p className="text-xs font-bold text-slate-900 font-noto">4. అనుక్రమ గీతం · 5. అల్లెలూయా</p>
                <p className="text-[11px] text-slate-600 font-noto mt-1">
                  అర్పణ, హోసన్నా, పరలోక జపం, సత్ప్రసాద, అంతిమ గీతం
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Options Grid (7 Key Modules) */}
      <div>
        <h2 className="text-base font-bold text-slate-900 tracking-tight mb-4 flex items-center gap-2">
          <span>ప్రధాన విభాగాలు (Main Options)</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={onCreateNewSheet}
            className="flex flex-col text-left p-5 bg-white rounded-xl border border-slate-200 hover:border-red-400 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center mb-3 group-hover:bg-red-600 group-hover:text-white transition-colors">
              <Music className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-noto">1. Create Song Sheet</h3>
            <p className="text-xs text-slate-500 font-noto mt-1 leading-relaxed">
              చర్చి పాటల పత్రం తయారుచేయండి. సాకి, పల్లవి, చరణాలు, హెడ్డింగ్ మరియు 3-కాలమ్స్ లేఅవుట్.
            </p>
          </button>

          <button
            onClick={onCreateNewGeneralDoc}
            className="flex flex-col text-left p-5 bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-noto">2. Add Document</h3>
            <p className="text-xs text-slate-500 font-noto mt-1 leading-relaxed">
              సాధారణ టైప్ చేసిన డాక్యుమెంట్స్. రిచ్ టెక్స్ట్ ఎడిటర్, టేబుల్స్, పేజీ మార్జిన్స్ మరియు ఫాంట్స్.
            </p>
          </button>

          <button
            onClick={() => onNavigate('my_documents')}
            className="flex flex-col text-left p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-400 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mb-3 group-hover:bg-slate-800 group-hover:text-white transition-colors">
              <FolderOpen className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-noto">3. My Documents</h3>
            <p className="text-xs text-slate-500 font-noto mt-1 leading-relaxed">
              మీరు రూపొందించిన అన్ని డాక్యుమెంట్స్ మరియు పాటల పత్రాల జాబితా. ఎడిట్, కాపీ లేదా ప్రింట్.
            </p>
          </button>

          <button
            onClick={() => onNavigate('saved_songs')}
            className="flex flex-col text-left p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Library className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-noto">4. My Saved Songs</h3>
            <p className="text-xs text-slate-500 font-noto mt-1 leading-relaxed">
              శాశ్వత పాటల లైబ్రరీ. కేటగిరీల వారీగా వెతకండి, కొత్త పాటలు చేర్చండి లేదా పాటల పత్రంలోకి ఎక్కించండి.
            </p>
          </button>

          <button
            onClick={() => onNavigate('my_headings')}
            className="flex flex-col text-left p-5 bg-white rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Bookmark className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-noto">5. My Headings</h3>
            <p className="text-xs text-slate-500 font-noto mt-1 leading-relaxed">
              చర్చి హెడ్డింగ్స్ లైబ్రరీ. పండుగలు, ఆదివారం పూజలకు హెడ్డింగ్స్ నిల్వ చేసుకొని ఒకే క్లిక్‌తో వాడండి.
            </p>
          </button>

          <button
            onClick={() => onNavigate('templates')}
            className="flex flex-col text-left p-5 bg-white rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <LayoutTemplate className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-noto">6. Templates</h3>
            <p className="text-xs text-slate-500 font-noto mt-1 leading-relaxed">
              ముందుగా సిద్ధం చేసిన చర్చి లేఅవుట్లు. 3-కాలమ్స్ లాండ్‌స్కేప్, పోర్ట్రెయిట్ బుక్‌లెట్, 1-పేజీ షీట్.
            </p>
          </button>

          <button
            onClick={() => onNavigate('settings')}
            className="flex flex-col text-left p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-400 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center mb-3 group-hover:bg-slate-700 group-hover:text-white transition-colors">
              <Settings className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-noto">7. Settings</h3>
            <p className="text-xs text-slate-500 font-noto mt-1 leading-relaxed">
              చర్చి పేరు, డిఫాల్ట్ తెలుగు ఫాంట్, పేపర్ మార్జిన్లు మరియు ప్రింట్ అమరికలు.
            </p>
          </button>
        </div>
      </div>

      {/* Recently Created Documents Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">ఇటీవల తయారుచేసిన పత్రాలు (Recently Created Documents)</h2>
          </div>
          <button
            onClick={() => onNavigate('my_documents')}
            className="text-xs font-semibold text-red-600 hover:text-red-700"
          >
            అన్నీ చూడండి ({documents.length})
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {recentDocuments.map((doc) => {
            const isSongSheet = doc.type === 'song_sheet';
            const songsCount = isSongSheet ? (doc as SongSheetDocument).songs.length : 0;
            return (
              <div
                key={doc.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      isSongSheet ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                    }`}
                  >
                    {isSongSheet ? <Music className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                  </div>
                  <div>
                    <button
                      onClick={() => onOpenDocument(doc)}
                      className="text-sm font-semibold text-slate-900 hover:text-red-600 font-noto text-left"
                    >
                      {doc.title || 'Untitled Document'}
                    </button>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-noto mt-0.5">
                      <span>{isSongSheet ? `పాటల పత్రం (${songsCount} పాటలు)` : 'సాధారణ డాక్యుమెంట్'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(doc.updatedAt).toLocaleDateString('te-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onOpenDocument(doc)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                    title="ఎడిట్ చేయండి"
                  >
                    ఎడిట్
                  </button>
                  <button
                    onClick={() => onDuplicateDocument(doc.id)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md transition-colors"
                    title="కాపీ / Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onExportPdf(doc)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors"
                    title="PDF డౌన్‌లోడ్"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteDocument(doc.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md transition-colors"
                    title="తొలగించు (Delete)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
