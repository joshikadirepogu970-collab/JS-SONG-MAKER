/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  AppDocument,
  SongSheetDocument,
  GeneralDocument,
  UserProfile,
} from './types';
import {
  initializeStorage,
  getAllDocuments,
  saveDocument,
  deleteDocument,
  duplicateDocument,
  getCurrentUser,
  getAllSavedSongs,
  getAllCategories,
  getAppSettings,
} from './utils/storage';
import { exportElementToPdf } from './utils/pdfExport';
import { exportSongSheetToDocx, exportGeneralDocToDocx } from './utils/docxExport';
import { Navbar, NavTab } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { SongSheetEditor } from './components/SongSheetEditor/SongSheetEditor';
import { NormalDocEditor } from './components/NormalDocEditor/NormalDocEditor';
import { SongLibrary } from './components/SongLibrary/SongLibrary';
import { HeadingsLibrary } from './components/HeadingsLibrary/HeadingsLibrary';
import { TemplatesView } from './components/TemplatesView/TemplatesView';
import { MyDocuments } from './components/MyDocuments/MyDocuments';
import { AdminPanel } from './components/AdminPanel/AdminPanel';
import { SettingsView } from './components/SettingsView/SettingsView';
import { AuthModal } from './components/AuthModal';
import { Language } from './utils/i18n';

export default function App() {
  // Initialize data in localStorage
  useEffect(() => {
    initializeStorage();
  }, []);

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('js_songmaker_lang');
    return saved === 'en' || saved === 'te' ? saved : 'te';
  });

  const handleToggleLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('js_songmaker_lang', lang);
  };

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [currentUser, setCurrentUser] = useState<UserProfile>(getCurrentUser());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('saved');

  // Documents state
  const [documents, setDocuments] = useState<AppDocument[]>(getAllDocuments());
  const [currentDoc, setCurrentDoc] = useState<AppDocument | null>(() => {
    const docs = getAllDocuments();
    return docs.find((d) => d.id === 'sheet_feast_day') || docs[0] || null;
  });

  const categories = getAllCategories();
  const savedSongs = getAllSavedSongs();
  const settings = getAppSettings();

  // Auto-save debounce timer
  const autoSaveTimerRef = useRef<any>(null);

  const refreshDocuments = () => {
    setDocuments(getAllDocuments());
  };

  // Handles updating active document and auto-saving
  const handleDocumentChange = (updated: AppDocument) => {
    setCurrentDoc(updated);
    setSaveStatus('saving');

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      saveDocument(updated);
      refreshDocuments();
      setSaveStatus('saved');
    }, 800);
  };

  // Create new Song Sheet
  const handleCreateNewSheet = () => {
    const newSheet: SongSheetDocument = {
      id: `sheet_${Date.now()}`,
      title: 'కొత్త దివ్య పూజా పాటల పత్రం',
      type: 'song_sheet',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser.id,
      heading: {
        mainHeading: 'ఆదివారం దివ్య పూజా బలి పాటలు',
        subtitle: settings.defaultChurchName || 'సెయింట్ మేరీస్ కథోలిక దేవాలయం',
        date: '',
        churchName: settings.defaultChurchName || 'సెయింట్ మేరీస్ కథోలిక దేవాలయం',
        festivalName: '',
        fontSize: 13,
        isBold: true,
        isUnderline: false,
        alignment: 'center',
        textColor: '#b91c1c',
        categoryColor: '#b91c1c',
        showBorder: true,
        borderStyle: 'solid',
        borderColor: '#000000',
        headerPosition: 'col1_box',
      },
      layout: {
        orientation: settings.defaultOrientation || 'landscape',
        paperSize: 'a4',
        columns: settings.defaultColumns || 3,
        fontFamily: settings.defaultFontFamily || 'Noto Sans Telugu',
        baseFontSize: 10.5,
        lineHeight: 1.25,
        songSpacing: 8,
        numberSpace: 2,
        columnGap: 10,
        pageMargin: 8,
        columnBorder: true,
        borderWidth: 1,
        borderColor: '#000000',
        categoryColor: '#b91c1c',
        showSongTitleUnderline: false,
        showSongTitleBold: true,
        showCategoryBadge: false,
        pageTarget: '2',
        twoSidedPrint: true,
      },
      songs: [
        {
          id: `song_${Date.now()}_1`,
          songNumber: '1',
          category: 'ప్రవేశ గీతం',
          title: 'ప్రవేశ గీతం',
          pallavi: '',
          charanams: [{ id: `c_1`, number: 1, text: '' }],
        },
      ],
    };

    saveDocument(newSheet);
    refreshDocuments();
    setCurrentDoc(newSheet);
    setActiveTab('create_sheet');
  };

  // Create new General Document
  const handleCreateNewGeneralDoc = () => {
    const newDoc: GeneralDocument = {
      id: `gen_doc_${Date.now()}`,
      title: 'కొత్త డాక్యుమెంట్ (New Document)',
      type: 'general_doc',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser.id,
      contentHtml: `
        <h2 style="text-align:center; color:#0f172a; font-weight:bold;">${settings.defaultChurchName || 'సెయింట్ మేరీస్ కథోలిక దేవాలయం'}</h2>
        <p style="text-align:center; color:#64748b; font-size:12px;">తేదీ: ${new Date().toLocaleDateString('te-IN')}</p>
        <hr style="border:0; border-top:1px solid #cbd5e1; margin:15px 0;">
        <p>ఇక్కడ మీ డాక్యుమెంట్ వివరాలను టైప్ చేయడం ప్రారంభించండి...</p>
      `,
      paperSize: 'a4',
      orientation: 'portrait',
      pageMargin: 15,
      headerText: settings.defaultChurchName,
      footerText: 'JS SONG MAKER - చర్చి పత్రాల సృష్టికర్త',
      showPageNumbers: true,
      fontFamily: settings.defaultFontFamily || 'Noto Sans Telugu',
      fontSize: 12,
    };

    saveDocument(newDoc);
    refreshDocuments();
    setCurrentDoc(newDoc);
    setActiveTab('add_doc');
  };

  // Open existing document
  const handleOpenDocument = (doc: AppDocument) => {
    setCurrentDoc(doc);
    if (doc.type === 'song_sheet') {
      setActiveTab('create_sheet');
    } else {
      setActiveTab('add_doc');
    }
  };

  // Duplicate document
  const handleDuplicateDoc = (id: string) => {
    const copy = duplicateDocument(id);
    if (copy) {
      refreshDocuments();
      alert('డాక్యుమెంట్ కాపీ సృష్టించబడింది!');
    }
  };

  // Delete document
  const handleDeleteDoc = (id: string) => {
    if (confirm('ఈ డాక్యుమెంట్‌ను శాశ్వతంగా తొలగించాలనుకుంటున్నారా?')) {
      deleteDocument(id);
      refreshDocuments();
      if (currentDoc?.id === id) {
        const remaining = getAllDocuments();
        setCurrentDoc(remaining[0] || null);
      }
    }
  };

  // Export PDF
  const handleExportPdf = async (doc: AppDocument) => {
    if (doc.type === 'song_sheet') {
      setCurrentDoc(doc);
      setActiveTab('create_sheet');
      setTimeout(() => {
        exportElementToPdf('.a4-page', {
          fileName: doc.title,
          orientation: (doc as SongSheetDocument).layout.orientation,
        });
      }, 300);
    } else {
      exportGeneralDocToDocx(doc as GeneralDocument);
    }
  };

  // Export Word (.docx)
  const handleExportWord = async (doc: AppDocument) => {
    if (doc.type === 'song_sheet') {
      await exportSongSheetToDocx(doc as SongSheetDocument);
    } else {
      await exportGeneralDocToDocx(doc as GeneralDocument);
    }
  };

  // Use Template
  const handleUseTemplate = (templateDoc: SongSheetDocument) => {
    const copy: SongSheetDocument = {
      ...JSON.parse(JSON.stringify(templateDoc)),
      id: `sheet_${Date.now()}`,
      title: `${templateDoc.title} (నూతన పత్రం)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser.id,
      isTemplate: false,
    };
    saveDocument(copy);
    refreshDocuments();
    setCurrentDoc(copy);
    setActiveTab('create_sheet');
  };

  // Restore previous snapshot version
  const handleRestoreVersion = (snapshot: AppDocument) => {
    saveDocument(snapshot);
    refreshDocuments();
    setCurrentDoc(snapshot);
    if (snapshot.type === 'song_sheet') {
      setActiveTab('create_sheet');
    } else {
      setActiveTab('add_doc');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-noto text-slate-900 selection:bg-red-100 selection:text-red-900">
      {/* Top Bar Navigation */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuth={() => setShowAuthModal(true)}
        saveStatus={saveStatus}
        language={language}
        onToggleLanguage={handleToggleLanguage}
      />

      {/* Main Viewport Router */}
      <main className="flex-1 overflow-x-hidden">
        {activeTab === 'dashboard' && (
          <Dashboard
            documents={documents}
            totalSavedSongsCount={savedSongs.length}
            onNavigate={setActiveTab}
            onOpenDocument={handleOpenDocument}
            onCreateNewSheet={handleCreateNewSheet}
            onCreateNewGeneralDoc={handleCreateNewGeneralDoc}
            onDeleteDocument={handleDeleteDoc}
            onDuplicateDocument={handleDuplicateDoc}
            onExportPdf={handleExportPdf}
            language={language}
          />
        )}

        {activeTab === 'create_sheet' && (
          currentDoc && currentDoc.type === 'song_sheet' ? (
            <SongSheetEditor
              document={currentDoc as SongSheetDocument}
              onSave={handleDocumentChange}
              categories={categories}
              language={language}
              onToggleLanguage={handleToggleLanguage}
            />
          ) : (
            <div className="text-center py-24">
              <button
                onClick={handleCreateNewSheet}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md"
              >
                + నూతన పాటల పత్రం ప్రారంభించండి
              </button>
            </div>
          )
        )}

        {activeTab === 'add_doc' && (
          currentDoc && currentDoc.type === 'general_doc' ? (
            <NormalDocEditor
              document={currentDoc as GeneralDocument}
              onSave={handleDocumentChange}
            />
          ) : (
            <div className="text-center py-24">
              <button
                onClick={handleCreateNewGeneralDoc}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md"
              >
                + సాధారణ డాక్యుమెంట్ ఎడిటర్ ప్రారంభించండి
              </button>
            </div>
          )
        )}

        {activeTab === 'my_documents' && (
          <MyDocuments
            documents={documents}
            onOpenDocument={handleOpenDocument}
            onDuplicateDocument={handleDuplicateDoc}
            onDeleteDocument={handleDeleteDoc}
            onExportPdf={handleExportPdf}
            onExportWord={handleExportWord}
            onCreateNewSheet={handleCreateNewSheet}
            onCreateNewGeneralDoc={handleCreateNewGeneralDoc}
            onRestoreVersion={handleRestoreVersion}
          />
        )}

        {activeTab === 'saved_songs' && <SongLibrary />}

        {activeTab === 'my_headings' && <HeadingsLibrary />}

        {activeTab === 'templates' && <TemplatesView onUseTemplate={handleUseTemplate} />}

        {activeTab === 'settings' && (
          <SettingsView language={language} onLanguageChange={handleToggleLanguage} />
        )}

        {activeTab === 'admin' && <AdminPanel />}
      </main>

      {/* Auth & Switch User Modal */}
      {showAuthModal && (
        <AuthModal
          currentUser={currentUser}
          onSelectUser={(u) => {
            setCurrentUser(u);
            setShowAuthModal(false);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
}
