import React, { useState, useRef } from 'react';
import {
  Search,
  Plus,
  Star,
  Trash2,
  Edit,
  Download,
  Upload,
  Music,
  Check,
  X,
  FileDown,
} from 'lucide-react';
import { SavedSong } from '../../types';
import {
  getAllSavedSongs,
  saveSongToLibrary,
  deleteSavedSong,
  toggleFavoriteSong,
  getAllCategories,
} from '../../utils/storage';
import { importFile } from '../../utils/fileImport';
import { exportElementToPdf } from '../../utils/pdfExport';

export const SongLibrary: React.FC = () => {
  const [songs, setSongs] = useState<SavedSong[]>(getAllSavedSongs());
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [favoriteOnly, setFavoriteOnly] = useState(false);

  // Edit / Add Modal state
  const [editingSong, setEditingSong] = useState<SavedSong | null>(null);
  const [isNewSong, setIsNewSong] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const categories = getAllCategories();

  const refreshSongs = () => {
    setSongs(getAllSavedSongs());
  };

  const handleToggleFav = (id: string) => {
    toggleFavoriteSong(id);
    refreshSongs();
  };

  const handleDelete = (id: string) => {
    if (confirm('ఈ పాటను లైబ్రరీ నుండి తొలగించాలనుకుంటున్నారా?')) {
      deleteSavedSong(id);
      refreshSongs();
    }
  };

  const handleOpenAdd = () => {
    setIsNewSong(true);
    setEditingSong({
      id: `song_${Date.now()}`,
      songNumber: `${songs.length + 1}`,
      title: '',
      category: categories[0] || 'ప్రవేశ గీతం',
      pallavi: '',
      charanams: [{ number: 1, text: '' }],
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSaveModal = () => {
    if (!editingSong || !editingSong.title.trim()) {
      alert('దయచేసి పాట శీర్షికను ఎంటర్ చేయండి.');
      return;
    }
    saveSongToLibrary(editingSong);
    setEditingSong(null);
    refreshSongs();
  };

  // Import Word / TXT
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await importFile(file);
    if (res.success && res.result && res.result.songs.length > 0) {
      res.result.songs.forEach((s) => {
        saveSongToLibrary({
          id: `saved_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          songNumber: s.songNumber,
          title: s.title || s.category,
          category: s.category,
          pallavi: s.pallavi,
          charanams: s.charanams.map((c) => ({ number: c.number, text: c.text })),
          isFavorite: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      });
      refreshSongs();
      alert(`${res.result.songs.length} పాటలు విజయవంతంగా లైబ్రరీలోకి దిగుమతి అయ్యాయి!`);
    } else {
      alert(res.error || 'పాటలు గుర్తించబడలేదు.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Export songs as JSON or formatted text
  const handleExportSongsJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(songs, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', 'church_songs_library.json');
    dlAnchor.click();
  };

  const filtered = songs.filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.pallavi.toLowerCase().includes(search.toLowerCase()) ||
      (s.songNumber && s.songNumber.includes(search));
    const matchesCat = categoryFilter === 'all' || s.category === categoryFilter;
    const matchesFav = !favoriteOnly || s.isFavorite;
    return matchesSearch && matchesCat && matchesFav;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-noto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-red-700 uppercase">
            <span>శాశ్వత పాటల నిధి</span>
            <span>·</span>
            <span>Song Library</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            చర్చి పాటల గ్రంథాలయం (Church Hymn Library)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            దివ్య పూజా పాటలను నిల్వ చేయండి, శోధించండి, ఎడిట్ చేయండి మరియు వర్డ్/JSON ద్వారా ఎగుమతి/దిగుమతి చేయండి.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".docx,.txt,.json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl transition-colors shadow-xs"
          >
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            Word/TXT దిగుమతి
          </button>
          <button
            onClick={handleExportSongsJson}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            లైబ్రరీ ఎగుమతి (Export)
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            కొత్త పాట చేర్చు (Add Song)
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="పాట పేరు, సంఖ్య లేదా సాహిత్యం తో వెతకండి..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-red-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFavoriteOnly(!favoriteOnly)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg border transition-colors ${
                favoriteOnly
                  ? 'bg-amber-50 text-amber-700 border-amber-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${favoriteOnly ? 'fill-amber-500 text-amber-500' : ''}`} />
              ఇష్టమైనవి (Favorites)
            </button>
          </div>
        </div>

        {/* Categories Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            అన్నీ ({songs.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-red-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Songs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((song) => (
          <div
            key={song.id}
            className="bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all p-5 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  {song.category}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleToggleFav(song.id)}
                    className="p-1 text-slate-400 hover:text-amber-500 transition-colors"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        song.isFavorite ? 'text-amber-500 fill-amber-500' : ''
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => {
                      setIsNewSong(false);
                      setEditingSong({ ...song });
                    }}
                    className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                    title="ఎడిట్"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(song.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                    title="తొలగించు"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-bold text-slate-900 leading-snug">{song.title}</h3>

              <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 line-clamp-4 leading-relaxed font-noto">
                <p className="font-bold text-slate-800 text-[11px] mb-0.5">పల్లవి:</p>
                {song.pallavi}
              </div>

              {song.charanams.length > 0 && (
                <p className="text-[11px] text-slate-500">
                  చరణాలు ({song.charanams.length}): {song.charanams.map((c) => c.number).join(', ')}
                </p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>నంబర్: {song.songNumber || '-'}</span>
              <span>
                {new Date(song.updatedAt).toLocaleDateString('te-IN', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-16 text-center bg-white rounded-xl border border-dashed border-slate-300 p-8">
            <Music className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-bold text-slate-700">పాటలు కనుగొనబడలేదు</p>
            <p className="text-xs text-slate-400 mt-1">కొత్త పాటను చేర్చడానికి పైనున్న బటన్ నొక్కండి.</p>
          </div>
        )}
      </div>

      {/* Edit / Add Song Modal */}
      {editingSong && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">
                {isNewSong ? 'కొత్త పాటను చేర్చండి' : 'పాటను ఎడిట్ చేయండి'}
              </h3>
              <button
                onClick={() => setEditingSong(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto font-noto text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">పాట సంఖ్య (Song No.)</label>
                  <input
                    type="text"
                    value={editingSong.songNumber || ''}
                    onChange={(e) => setEditingSong({ ...editingSong, songNumber: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                    placeholder="1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">కేటగిరీ</label>
                  <select
                    value={editingSong.category}
                    onChange={(e) => setEditingSong({ ...editingSong, category: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-red-700"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  పాట శీర్షిక (Title) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editingSong.title}
                  onChange={(e) => setEditingSong({ ...editingSong, title: e.target.value })}
                  placeholder="ఉదా: ఆనంద గీతం పాడెదము..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">పల్లవి (Pallavi)</label>
                <textarea
                  rows={3}
                  value={editingSong.pallavi}
                  onChange={(e) => setEditingSong({ ...editingSong, pallavi: e.target.value })}
                  placeholder="పల్లవి సాహిత్యం..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-noto leading-relaxed"
                />
              </div>

              {/* Charanams */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">చరణాలు</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = editingSong.charanams.length + 1;
                      setEditingSong({
                        ...editingSong,
                        charanams: [...editingSong.charanams, { number: next, text: '' }],
                      });
                    }}
                    className="text-xs text-red-600 font-bold hover:underline"
                  >
                    + చరణం చేర్చు
                  </button>
                </div>

                {editingSong.charanams.map((c, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="font-bold text-slate-700 pt-1">{c.number}.</span>
                    <textarea
                      rows={2}
                      value={c.text}
                      onChange={(e) => {
                        const copy = [...editingSong.charanams];
                        copy[idx].text = e.target.value;
                        setEditingSong({ ...editingSong, charanams: copy });
                      }}
                      className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded font-noto"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const copy = editingSong.charanams
                          .filter((_, i) => i !== idx)
                          .map((item, nIdx) => ({ ...item, number: nIdx + 1 }));
                        setEditingSong({ ...editingSong, charanams: copy });
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingSong(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                రద్దు
              </button>
              <button
                type="button"
                onClick={handleSaveModal}
                className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-xs"
              >
                భద్రపరుచు (Save Song)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
