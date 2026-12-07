import React, { useState } from 'react';
import { Search, X, Plus, Check, Music, Star } from 'lucide-react';
import { SavedSong, SongItem } from '../../types';
import { getAllSavedSongs } from '../../utils/storage';

interface SongLibraryPickerModalProps {
  onSelectSong: (song: SongItem) => void;
  onClose: () => void;
}

export const SongLibraryPickerModal: React.FC<SongLibraryPickerModalProps> = ({
  onSelectSong,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [insertedIds, setInsertedIds] = useState<string[]>([]);

  const savedSongs = getAllSavedSongs();

  // Extract distinct categories
  const categories = Array.from(new Set(savedSongs.map((s) => s.category).filter(Boolean)));

  const filteredSongs = savedSongs.filter((song) => {
    const matchesSearch =
      song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      song.pallavi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (song.songNumber && song.songNumber.includes(searchQuery));
    const matchesCategory = selectedCategory === 'all' || song.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleInsert = (saved: SavedSong) => {
    const newSong: SongItem = {
      id: `song_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      songNumber: saved.songNumber || '1',
      category: saved.category || 'ప్రవేశ గీతం',
      title: saved.title,
      pallavi: saved.pallavi,
      charanams: saved.charanams.map((c, idx) => ({
        id: `c_${Date.now()}_${idx}`,
        number: c.number || idx + 1,
        text: c.text,
      })),
    };
    onSelectSong(newSong);
    setInsertedIds((prev) => [...prev, saved.id]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-bold font-noto">పాటల నిధి నుండి ఎంచుకోండి (Insert from Library)</h3>
            <p className="text-xs text-slate-300 font-noto">
              ముందుగా సేవ్ చేసిన పాటలను మీ పాటల పత్రంలోకి ఒకే క్లిక్‌తో చేర్చుకోండి
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="పాట పేరు లేదా లిరిక్స్ తో వెతకండి (Search by title or lyrics)..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none font-noto"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              అన్ని పాటలు ({savedSongs.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-red-700 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Songs List */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 font-noto divide-y divide-slate-100">
          {filteredSongs.map((song) => {
            const isInserted = insertedIds.includes(song.id);
            return (
              <div
                key={song.id}
                className="pt-3 first:pt-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:bg-slate-50 p-2 rounded-lg transition-colors"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                      {song.category}
                    </span>
                    {song.isFavorite && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                    <h4 className="text-sm font-bold text-slate-900">{song.title}</h4>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {song.pallavi}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    చరణాలు: {song.charanams.length} · నంబర్: {song.songNumber || '-'}
                  </p>
                </div>

                <div className="shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleInsert(song)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                      isInserted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-red-600 hover:bg-red-700 text-white shadow-xs'
                    }`}
                  >
                    {isInserted ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        చేర్చబడింది
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        ఈ పాటను చేర్చు
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {filteredSongs.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <Music className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-semibold">ఏ పాటలు కనుగొనబడలేదు.</p>
              <p className="text-xs">వేరే పేరు లేదా కేటగిరీతో వెతకండి.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500">
            మొత్తం {filteredSongs.length} పాటలు చూపబడుతున్నాయి
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-slate-800 text-white hover:bg-slate-700 rounded-lg transition-colors"
          >
            పూర్తయింది (Done)
          </button>
        </div>
      </div>
    </div>
  );
};
