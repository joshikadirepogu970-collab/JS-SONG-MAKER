import React, { useState } from 'react';
import {
  Search,
  Music,
  FileText,
  Copy,
  Trash2,
  Download,
  Printer,
  History,
  X,
  RotateCcw,
  Plus,
} from 'lucide-react';
import { AppDocument, DocumentVersion, SongSheetDocument } from '../../types';
import { getDocumentVersions } from '../../utils/storage';

interface MyDocumentsProps {
  documents: AppDocument[];
  onOpenDocument: (doc: AppDocument) => void;
  onDuplicateDocument: (id: string) => void;
  onDeleteDocument: (id: string) => void;
  onExportPdf: (doc: AppDocument) => void;
  onExportWord: (doc: AppDocument) => void;
  onCreateNewSheet: () => void;
  onCreateNewGeneralDoc: () => void;
  onRestoreVersion: (snapshot: AppDocument) => void;
}

export const MyDocuments: React.FC<MyDocumentsProps> = ({
  documents,
  onOpenDocument,
  onDuplicateDocument,
  onDeleteDocument,
  onExportPdf,
  onExportWord,
  onCreateNewSheet,
  onCreateNewGeneralDoc,
  onRestoreVersion,
}) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'song_sheet' | 'general_doc'>('all');
  const [viewingHistoryDocId, setViewingHistoryDocId] = useState<string | null>(null);

  const historyVersions: DocumentVersion[] = viewingHistoryDocId
    ? getDocumentVersions(viewingHistoryDocId)
    : [];

  const filtered = documents.filter((doc) => {
    const matchesSearch = doc.title.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || doc.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-noto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-red-700 uppercase">
            <span>నా పత్రాలు</span>
            <span>·</span>
            <span>My Documents</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            సేవ్ చేసిన పత్రాలు & పాటల పత్రాలు
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            మీరు రూపొందించిన అన్ని చర్చి పాటల పత్రాలు మరియు టైప్ చేసిన డాక్యుమెంట్స్.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={onCreateNewSheet}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-xs transition-colors"
          >
            <Music className="w-3.5 h-3.5" />
            కొత్త పాటల పత్రం
          </button>
          <button
            onClick={onCreateNewGeneralDoc}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl transition-colors shadow-xs"
          >
            <FileText className="w-3.5 h-3.5" />
            కొత్త డాక్యుమెంట్
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="పత్రం పేరుతో వెతకండి (Search documents)..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-red-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 self-start sm:self-center">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              filterType === 'all'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            అన్నీ ({documents.length})
          </button>
          <button
            onClick={() => setFilterType('song_sheet')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              filterType === 'song_sheet'
                ? 'bg-red-700 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            పాటల పత్రాలు ({documents.filter((d) => d.type === 'song_sheet').length})
          </button>
          <button
            onClick={() => setFilterType('general_doc')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              filterType === 'general_doc'
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            సాధారణ పత్రాలు ({documents.filter((d) => d.type === 'general_doc').length})
          </button>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((doc) => {
          const isSongSheet = doc.type === 'song_sheet';
          const songsCount = isSongSheet ? (doc as SongSheetDocument).songs.length : 0;

          return (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all p-5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                      isSongSheet
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {isSongSheet ? <Music className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                    {isSongSheet ? `పాటల పత్రం (${songsCount} పాటలు)` : 'సాధారణ డాక్యుమెంట్'}
                  </span>

                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {new Date(doc.updatedAt).toLocaleDateString('te-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>

                <div>
                  <button
                    onClick={() => onOpenDocument(doc)}
                    className="text-base font-bold text-slate-900 hover:text-red-600 transition-colors text-left block line-clamp-2"
                  >
                    {doc.title || 'Untitled Document'}
                  </button>
                  {isSongSheet && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                      {(doc as SongSheetDocument).heading.mainHeading || ''}
                    </p>
                  )}
                </div>
              </div>

              {/* Action bar */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => onOpenDocument(doc)}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  ఓపెన్ చేయండి (Edit)
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onDuplicateDocument(doc.id)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                    title="కాపీ (Duplicate)"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onExportPdf(doc)}
                    className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-md transition-colors"
                    title="PDF డౌన్‌లోడ్"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setViewingHistoryDocId(doc.id)}
                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition-colors"
                    title="చరిత్ర / వెర్షన్ రికార్డులు (Version History)"
                  >
                    <History className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteDocument(doc.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-md transition-colors"
                    title="తొలగించు (Delete)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full py-16 text-center bg-white rounded-xl border border-dashed border-slate-300 p-8 space-y-2">
            <p className="text-sm font-bold text-slate-700">పత్రాలు ఏవీ కనుగొనబడలేదు.</p>
            <p className="text-xs text-slate-500">కొత్త పాటల పత్రం తయారుచేయడానికి పైనున్న బటన్ నొక్కండి.</p>
          </div>
        )}
      </div>

      {/* Version History Modal */}
      {viewingHistoryDocId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold">డాక్యుమెంట్ చరిత్ర (Version History)</h3>
              </div>
              <button
                onClick={() => setViewingHistoryDocId(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto font-noto">
              {historyVersions.length > 0 ? (
                historyVersions.map((v) => (
                  <div
                    key={v.id}
                    className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{v.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {new Date(v.timestamp).toLocaleString('te-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        onRestoreVersion(v.snapshot);
                        setViewingHistoryDocId(null);
                        alert('మునుపటి వెర్షన్ పునరుద్ధరించబడింది!');
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      పునరుద్ధరించు (Restore)
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 text-center py-6">
                  ఇంకా పాత వెర్షన్లు నమోదు కాలేదు. ప్రతి మార్పు ఆటోమేటిక్ గా ఇక్కడ సేవ్ అవుతుంది.
                </p>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setViewingHistoryDocId(null)}
                className="px-4 py-1.5 text-xs font-semibold bg-slate-800 text-white rounded-lg"
              >
                మూసివేయి (Close)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
