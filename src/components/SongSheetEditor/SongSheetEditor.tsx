import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Bookmark,
  Library,
  Sliders,
  Upload,
  Download,
  Printer,
  FileDown,
  Image as ImageIcon,
  Columns3,
  SplitSquareVertical,
  Maximize2,
  FileText,
  RotateCcw,
  Check,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  Save,
} from 'lucide-react';
import { SongSheetDocument, SongItem, HeadingConfig, SheetLayoutConfig } from '../../types';
import { SheetPreview } from './SheetPreview';
import { SongCard } from './SongCard';
import { HeadingEditorModal } from './HeadingEditorModal';
import { SongLibraryPickerModal } from './SongLibraryPickerModal';
import { LayoutSettingsModal } from './LayoutSettingsModal';
import { exportElementToPdf, exportElementToPng } from '../../utils/pdfExport';
import { exportSongSheetToDocx } from '../../utils/docxExport';
import { importFile } from '../../utils/fileImport';
import { getAllCategories, addCategory, saveSongToLibrary } from '../../utils/storage';
import { Language, TRANSLATIONS } from '../../utils/i18n';

interface SongSheetEditorProps {
  document: SongSheetDocument;
  onSave: (doc: SongSheetDocument) => void;
  categories: string[];
  language?: Language;
  onToggleLanguage?: (lang: Language) => void;
}

export const SongSheetEditor: React.FC<SongSheetEditorProps> = ({
  document: initialDoc,
  onSave,
  categories: initialCategories,
  language = 'te',
  onToggleLanguage,
}) => {
  const t = TRANSLATIONS[language];
  const [doc, setDoc] = useState<SongSheetDocument>({ ...initialDoc });
  const [categories, setCategories] = useState<string[]>(initialCategories);

  // Modals
  const [showHeadingModal, setShowHeadingModal] = useState(false);
  const [showLibraryModal, setShowLibraryModal] = useState(false);
  const [showLayoutModal, setShowLayoutModal] = useState(false);

  // View state
  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split');
  const [zoom, setZoom] = useState<number>(0.85);
  const [isExporting, setIsExporting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize document if initialDoc changes
  useEffect(() => {
    setDoc({ ...initialDoc });
  }, [initialDoc.id]);

  // Notify parent on change (triggering auto-save)
  const updateDocument = (updated: SongSheetDocument) => {
    setDoc(updated);
    onSave(updated);
  };

  const handleTitleChange = (newTitle: string) => {
    updateDocument({ ...doc, title: newTitle });
  };

  // Heading update
  const handleHeadingSave = (newHeading: HeadingConfig) => {
    updateDocument({ ...doc, heading: newHeading });
  };

  // Layout update
  const handleLayoutSave = (newLayout: SheetLayoutConfig) => {
    updateDocument({ ...doc, layout: newLayout });
  };

  // Add new blank song
  const handleAddSong = () => {
    const nextSongNum = doc.songs.length + 1;
    const newSong: SongItem = {
      id: `song_${Date.now()}_${nextSongNum}`,
      songNumber: `${nextSongNum}`,
      category: categories[0] || 'ప్రవేశ గీతం',
      title: '',
      pallavi: '',
      charanams: [
        {
          id: `c_${Date.now()}_1`,
          number: 1,
          text: '',
        },
      ],
    };
    updateDocument({ ...doc, songs: [...doc.songs, newSong] });
  };

  // Insert song from saved library
  const handleInsertFromLibrary = (song: SongItem) => {
    updateDocument({ ...doc, songs: [...doc.songs, song] });
  };

  // Update a single song
  const handleSongChange = (idx: number, updated: SongItem) => {
    const copy = [...doc.songs];
    copy[idx] = updated;
    updateDocument({ ...doc, songs: copy });
  };

  // Move song up
  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const copy = [...doc.songs];
    const temp = copy[idx];
    copy[idx] = copy[idx - 1];
    copy[idx - 1] = temp;
    updateDocument({ ...doc, songs: copy });
  };

  // Move song down
  const handleMoveDown = (idx: number) => {
    if (idx >= doc.songs.length - 1) return;
    const copy = [...doc.songs];
    const temp = copy[idx];
    copy[idx] = copy[idx + 1];
    copy[idx + 1] = temp;
    updateDocument({ ...doc, songs: copy });
  };

  // Delete song
  const handleDeleteSong = (idx: number) => {
    const copy = doc.songs.filter((_, i) => i !== idx);
    updateDocument({ ...doc, songs: copy });
  };

  // Duplicate song
  const handleDuplicateSong = (idx: number) => {
    const original = doc.songs[idx];
    const duplicated: SongItem = {
      ...JSON.parse(JSON.stringify(original)),
      id: `song_${Date.now()}_copy`,
      title: `${original.title} (కాపీ)`,
    };
    const copy = [...doc.songs];
    copy.splice(idx + 1, 0, duplicated);
    updateDocument({ ...doc, songs: copy });
  };

  // Save song to permanent library
  const handleSaveToLibrary = (song: SongItem) => {
    saveSongToLibrary({
      id: `saved_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      songNumber: song.songNumber,
      title: song.title || song.category,
      category: song.category,
      pallavi: song.pallavi,
      charanams: song.charanams.map((c) => ({ number: c.number, text: c.text })),
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setFeedbackMsg({ text: 'పాట లైబ్రరీకి భద్రపరచబడింది!', type: 'success' });
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Handle Add Category
  const handleAddCategory = (newCat: string) => {
    addCategory(newCat);
    setCategories(getAllCategories());
  };

  // Import Word / TXT file
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await importFile(file);
    if (res.success && res.result) {
      if (res.result.songs.length > 0) {
        updateDocument({
          ...doc,
          title: res.result.title || doc.title,
          songs: [...doc.songs, ...res.result.songs],
        });
        setFeedbackMsg({
          text: `${res.result.songs.length} పాటలు విజయవంతంగా దిగుమతి అయ్యాయి!`,
          type: 'success',
        });
      } else {
        setFeedbackMsg({
          text: 'పాటల సాహిత్యం గుర్తించబడలేదు. డాక్యుమెంట్ ఫార్మాట్ సరిచూసుకోండి.',
          type: 'error',
        });
      }
    } else {
      setFeedbackMsg({ text: res.error || 'దిగుమతి విఫలమైంది', type: 'error' });
    }
    setTimeout(() => setFeedbackMsg(null), 4000);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Export PDF
  const handleExportPdf = async () => {
    setIsExporting(true);
    setFeedbackMsg({ text: 'A4 PDF రూపొందించబడుతోంది...', type: 'success' });
    const success = await exportElementToPdf('.a4-page', {
      fileName: doc.title,
      orientation: doc.layout.orientation,
    });
    setIsExporting(false);
    if (success) {
      setFeedbackMsg({ text: 'PDF విజయవంతంగా డౌన్‌లోడ్ అయింది!', type: 'success' });
    } else {
      setFeedbackMsg({ text: 'PDF ఎగుమతి విఫలమైంది', type: 'error' });
    }
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Export Word (.docx)
  const handleExportWord = async () => {
    setIsExporting(true);
    setFeedbackMsg({ text: 'Word (.docx) ఫైల్ తయారుచేయబడుతోంది...', type: 'success' });
    const ok = await exportSongSheetToDocx(doc);
    setIsExporting(false);
    if (ok) {
      setFeedbackMsg({ text: 'Word (.docx) ఫైల్ డౌన్‌లోడ్ అయింది!', type: 'success' });
    } else {
      setFeedbackMsg({ text: 'Word ఎగుమతి విఫలమైంది', type: 'error' });
    }
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Export PNG Image
  const handleExportImage = async () => {
    const firstPage = document.querySelector<HTMLElement>('.a4-page');
    if (!firstPage) return;
    setIsExporting(true);
    await exportElementToPng(firstPage, doc.title);
    setIsExporting(false);
  };

  // Direct Browser Print
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-100 overflow-hidden">
      {/* Top Action Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xs z-10 no-print">
        {/* Document Title input */}
        <div className="flex items-center gap-3 min-w-[240px]">
          <input
            type="text"
            value={doc.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="text-base font-bold text-slate-900 border-b border-transparent hover:border-slate-300 focus:border-red-500 focus:outline-none px-1 py-0.5 font-noto max-w-sm truncate"
            placeholder={t.sheetTitlePlaceholder}
          />
          <span className="text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
            {doc.layout.columns} {t.columnsLabel} · {doc.layout.orientation === 'landscape' ? t.landscape : t.portrait}
          </span>
        </div>

        {/* Feedback message banner */}
        {feedbackMsg && (
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold animate-fade-in ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {feedbackMsg.type === 'success' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* Core Action Buttons: Heading, Add Song, Insert from Lib, Layout */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowHeadingModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-xs transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5 text-red-400" />
            {t.addHeadingBtn}
          </button>

          <button
            onClick={handleAddSong}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addSongBtn}
          </button>

          <button
            onClick={() => setShowLibraryModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg transition-colors"
            title={t.librarySongsBtn}
          >
            <Library className="w-3.5 h-3.5 text-blue-600" />
            {t.librarySongsBtn}
          </button>

          <button
            onClick={() => setShowLayoutModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg transition-colors"
            title={t.layoutBtn}
          >
            <Sliders className="w-3.5 h-3.5 text-slate-600" />
            {t.layoutBtn}
          </button>

          {/* Import DOCX / TXT */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".docx,.txt,.json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg transition-colors"
            title="Import Word or TXT file"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-600" />
            {t.importBtn}
          </button>

          {/* Export Dropdown / Actions */}
          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

          <button
            onClick={handleExportPdf}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-red-700 hover:bg-red-800 text-white rounded-lg shadow-xs transition-colors disabled:opacity-50"
            title="A4 సైజు ప్రింట్-రెడీ PDF డౌన్‌లోడ్ చేసుకోండి"
          >
            <Download className="w-3.5 h-3.5" />
            PDF డౌన్‌లోడ్
          </button>

          <button
            onClick={handleExportWord}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg transition-colors disabled:opacity-50"
            title="Microsoft Word (.docx) ఫైల్ డౌన్‌లోడ్ చేసుకోండి"
          >
            <FileDown className="w-3.5 h-3.5 text-blue-600" />
            Word (.docx)
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg transition-colors"
            title="డైరెక్ట్ ప్రింట్ (Print directly on A4 paper)"
          >
            <Printer className="w-3.5 h-3.5 text-slate-700" />
            ప్రింట్
          </button>

          {onToggleLanguage && (
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-300 ml-1">
              <button
                type="button"
                onClick={() => onToggleLanguage('te')}
                className={`px-2 py-1 text-xs font-bold rounded transition-colors ${
                  language === 'te' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="తెలుగు భాషలోకి మార్చండి"
              >
                తెలుగు
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage('en')}
                className={`px-2 py-1 text-xs font-bold rounded transition-colors ${
                  language === 'en' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Switch to English"
              >
                EN
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sub Toolbar: View Modes, Target Pages & Zoom Controls */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs no-print">
        {/* Left: View mode toggles */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setViewMode('split')}
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              viewMode === 'split' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <SplitSquareVertical className="w-3.5 h-3.5" />
            స్ప్లిట్ వ్యూ (Edit & Preview)
          </button>
          <button
            onClick={() => setViewMode('editor')}
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              viewMode === 'editor' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            ఎడిటర్ మాత్రమే
          </button>
          <button
            onClick={() => setViewMode('preview')}
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              viewMode === 'preview' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            A4 ప్రివ్యూ మాత్రమే
          </button>
        </div>

        {/* Center: Target Pages selector */}
        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">పేజీల సంఖ్య:</span>
          <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => updateDocument({ ...doc, layout: { ...doc.layout, pageTarget: '1' } })}
              className={`px-2.5 py-0.5 rounded text-xs font-bold transition-colors ${
                doc.layout.pageTarget === '1'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              1 పేజీ
            </button>
            <button
              onClick={() => updateDocument({ ...doc, layout: { ...doc.layout, pageTarget: '2' } })}
              className={`px-2.5 py-0.5 rounded text-xs font-bold transition-colors ${
                doc.layout.pageTarget === '2'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              2 పేజీలు (Front & Back)
            </button>
            <button
              onClick={() => updateDocument({ ...doc, layout: { ...doc.layout, pageTarget: 'auto' } })}
              className={`px-2.5 py-0.5 rounded text-xs font-bold transition-colors ${
                doc.layout.pageTarget === 'auto'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              ఆటోమేటిక్
            </button>
          </div>
        </div>

        {/* Right: Zoom controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
            className="p-1 text-slate-500 hover:text-slate-800 bg-white border border-slate-200 rounded"
            title="జూమ్ అవుట్"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-slate-600 w-12 text-center select-none tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
            className="p-1 text-slate-500 hover:text-slate-800 bg-white border border-slate-200 rounded"
            title="జూమ్ ఇన్"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoom(0.85)}
            className="px-2 py-1 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-50"
          >
            Fit A4
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 overflow-hidden flex">
        {/* Left Side: Song Editor List */}
        {(viewMode === 'split' || viewMode === 'editor') && (
          <div
            className={`${
              viewMode === 'split' ? 'w-full lg:w-1/2' : 'w-full max-w-4xl mx-auto'
            } h-full overflow-y-auto p-4 space-y-4 border-r border-slate-200 no-print`}
          >
            {/* Header Summary Info Box */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  ప్రస్తుత శీర్షిక (Header)
                </span>
                <h3 className="text-sm font-bold text-slate-900 font-noto">
                  {doc.heading.mainHeading || '(శీర్షిక లేదు - Add Heading క్లిక్ చేయండి)'}
                </h3>
                <p className="text-xs text-slate-500 font-noto">
                  {doc.heading.subtitle || doc.heading.churchName || ''}
                </p>
              </div>
              <button
                onClick={() => setShowHeadingModal(true)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
              >
                మార్చు (Edit)
              </button>
            </div>

            {/* Song Cards */}
            <div className="space-y-4">
              {doc.songs.map((song, idx) => (
                <SongCard
                  key={song.id || idx}
                  song={song}
                  index={idx}
                  totalSongs={doc.songs.length}
                  categories={categories}
                  onChange={(updated) => handleSongChange(idx, updated)}
                  onMoveUp={() => handleMoveUp(idx)}
                  onMoveDown={() => handleMoveDown(idx)}
                  onDelete={() => handleDeleteSong(idx)}
                  onDuplicate={() => handleDuplicateSong(idx)}
                  onSaveToLibrary={handleSaveToLibrary}
                  onAddCategory={handleAddCategory}
                />
              ))}

              {doc.songs.length === 0 && (
                <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300 p-8 space-y-3">
                  <p className="text-sm font-bold text-slate-700 font-noto">
                    ఈ పత్రంలో ఇంకా పాటలు లేవు!
                  </p>
                  <p className="text-xs text-slate-500 font-noto max-w-sm mx-auto">
                    కొత్త పాటను ఎంటర్ చేయడానికి క్రింది బటన్ నొక్కండి లేదా సేవ్ చేసిన పాటల నిధి నుండి ఎంచుకోండి.
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      onClick={handleAddSong}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-xs"
                    >
                      + మొదటి పాటను చేర్చండి
                    </button>
                    <button
                      onClick={() => setShowLibraryModal(true)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg shadow-xs"
                    >
                      లైబ్రరీ నుండి తెచ్చుకోండి
                    </button>
                  </div>
                </div>
              )}

              {doc.songs.length > 0 && (
                <div className="flex items-center justify-center pt-2 pb-6">
                  <button
                    onClick={handleAddSong}
                    className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    మరొక పాటను చేర్చండి (Add Next Song)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right Side: Live A4 Document Preview */}
        {(viewMode === 'split' || viewMode === 'preview') && (
          <div
            className={`${
              viewMode === 'split' ? 'w-full lg:w-1/2' : 'w-full'
            } h-full overflow-auto p-4 sm:p-8 flex justify-center bg-slate-200/80 printable-area`}
          >
            <div className="max-w-full">
              <SheetPreview document={doc} zoom={zoom} language={language} />
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showHeadingModal && (
        <HeadingEditorModal
          heading={doc.heading}
          onSave={handleHeadingSave}
          onClose={() => setShowHeadingModal(false)}
        />
      )}

      {showLibraryModal && (
        <SongLibraryPickerModal
          onSelectSong={handleInsertFromLibrary}
          onClose={() => setShowLibraryModal(false)}
        />
      )}

      {showLayoutModal && (
        <LayoutSettingsModal
          layout={doc.layout}
          onSave={handleLayoutSave}
          onClose={() => setShowLayoutModal(false)}
        />
      )}
    </div>
  );
};
