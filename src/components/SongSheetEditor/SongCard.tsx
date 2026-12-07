import React, { useState } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Trash2,
  Copy,
  BookmarkPlus,
  Plus,
  X,
  FileCheck2,
  Music,
} from 'lucide-react';
import { SongItem, Charanam } from '../../types';

interface SongCardProps {
  song: SongItem;
  index: number;
  totalSongs: number;
  categories: string[];
  onChange: (updated: SongItem) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onSaveToLibrary: (song: SongItem) => void;
  onAddCategory: (cat: string) => void;
}

export const SongCard: React.FC<SongCardProps> = ({
  song,
  index,
  totalSongs,
  categories,
  onChange,
  onMoveUp,
  onMoveDown,
  onDelete,
  onDuplicate,
  onSaveToLibrary,
  onAddCategory,
}) => {
  const [showCustomCatInput, setShowCustomCatInput] = useState(false);
  const [customCat, setCustomCat] = useState('');
  const [isSavedToLib, setIsSavedToLib] = useState(false);

  const handleCharanamChange = (cId: string, newText: string) => {
    const updated = song.charanams.map((c) => (c.id === cId ? { ...c, text: newText } : c));
    onChange({ ...song, charanams: updated });
  };

  const handleAddCharanam = () => {
    const nextNum = song.charanams.length + 1;
    const newCharanam: Charanam = {
      id: `c_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      number: nextNum,
      text: '',
    };
    onChange({ ...song, charanams: [...song.charanams, newCharanam] });
  };

  const handleDeleteCharanam = (cId: string) => {
    const filtered = song.charanams.filter((c) => c.id !== cId);
    // Renumber remaining charanams automatically with Arabic numbers
    const renumbered = filtered.map((c, idx) => ({ ...c, number: idx + 1 }));
    onChange({ ...song, charanams: renumbered });
  };

  const handleSaveToLibClick = () => {
    onSaveToLibrary(song);
    setIsSavedToLib(true);
    setTimeout(() => setIsSavedToLib(false), 2000);
  };

  const handleAddNewCat = () => {
    if (customCat.trim()) {
      onAddCategory(customCat.trim());
      onChange({ ...song, category: customCat.trim() });
      setCustomCat('');
      setShowCustomCatInput(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {/* Song Number */}
          <div className="flex items-center gap-1.5 bg-slate-900 text-white px-2.5 py-1 rounded-md text-xs font-bold font-noto">
            <Music className="w-3.5 h-3.5 text-red-400" />
            <span>పాట {index + 1}</span>
          </div>

          {/* Editable Song Number / Label */}
          <input
            type="text"
            value={song.songNumber}
            onChange={(e) => onChange({ ...song, songNumber: e.target.value })}
            className="w-20 px-2 py-0.5 text-xs bg-white border border-slate-300 rounded font-medium focus:ring-1 focus:ring-red-500 focus:outline-none"
            placeholder="గీతం 1"
          />

          {/* Category Dropdown */}
          <div className="relative">
            {!showCustomCatInput ? (
              <select
                value={song.category}
                onChange={(e) => {
                  if (e.target.value === '__add_new__') {
                    setShowCustomCatInput(true);
                  } else {
                    onChange({ ...song, category: e.target.value });
                  }
                }}
                className="text-xs font-bold text-red-700 bg-white border border-slate-300 rounded px-2.5 py-1 focus:ring-1 focus:ring-red-500 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__add_new__">+ కొత్త కేటగిరీని చేర్చండి...</option>
              </select>
            ) : (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={customCat}
                  onChange={(e) => setCustomCat(e.target.value)}
                  placeholder="కొత్త కేటగిరీ పేరు..."
                  className="px-2 py-0.5 text-xs border border-red-400 rounded focus:outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleAddNewCat}
                  className="px-2 py-0.5 bg-red-600 text-white rounded text-xs font-bold"
                >
                  చేర్చు
                </button>
                <button
                  type="button"
                  onClick={() => setShowCustomCatInput(false)}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons: Move Up/Down, Duplicate, Delete, Save to Lib */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            className="p-1.5 text-slate-500 hover:text-slate-800 disabled:opacity-30 rounded hover:bg-slate-200 transition-colors"
            title="పైకి జరపండి (Move Up)"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === totalSongs - 1}
            className="p-1.5 text-slate-500 hover:text-slate-800 disabled:opacity-30 rounded hover:bg-slate-200 transition-colors"
            title="క్రిందికి జరపండి (Move Down)"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className="p-1.5 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-200 transition-colors"
            title="ఈ పాటను కాపీ చేయండి (Duplicate)"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSaveToLibClick}
            className={`p-1.5 rounded transition-colors ${
              isSavedToLib
                ? 'text-emerald-600 bg-emerald-50'
                : 'text-slate-500 hover:text-blue-600 hover:bg-slate-200'
            }`}
            title="పాటల నిధికి సేవ్ చేయండి (Save to Song Library)"
          >
            {isSavedToLib ? <FileCheck2 className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
            title="ఈ పాటను తొలగించండి (Delete Song)"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Inputs Body */}
      <div className="p-4 space-y-3 font-noto">
        {/* Song Heading / Subheading */}
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
            పాట శీర్షిక (Song Heading / Title)
          </label>
          <input
            type="text"
            value={song.title}
            onChange={(e) => onChange({ ...song, title: e.target.value })}
            placeholder="ఉదా: సరిగమలా సరిగమలా......"
            className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
          />
        </div>

        {/* Saaki (సాకి - Optional) */}
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
            సాకి (Saaki / Prelude Chant - ఐచ్ఛికం)
          </label>
          <textarea
            rows={2}
            value={song.saaki || ''}
            onChange={(e) => onChange({ ...song, saaki: e.target.value })}
            placeholder="ఉదా: సకల జనులకు ఊరటనిచ్చి అలసిన మనసులకు..."
            className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none font-noto leading-relaxed"
          />
        </div>

        {/* Pallavi (పల్లవి - Unnumbered) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
              పల్లవి (Pallavi - Unnumbered by default) <span className="text-red-500">*</span>
            </label>
            <span className="text-[10px] text-slate-400">రీపీట్ నోటేషన్: //2//, //పల్లవి//</span>
          </div>
          <textarea
            rows={3}
            value={song.pallavi}
            onChange={(e) => onChange({ ...song, pallavi: e.target.value })}
            placeholder="పల్లవి లిరిక్స్ ఇక్కడ టైప్ చేయండి..."
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none font-noto leading-relaxed"
          />
        </div>

        {/* Anupallavi (అనుపల్లవి - Optional) */}
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
            అనుపల్లవి (Anupallavi / అను : - ఐచ్ఛికం)
          </label>
          <textarea
            rows={2}
            value={song.anupallavi || ''}
            onChange={(e) => onChange({ ...song, anupallavi: e.target.value })}
            placeholder="అనుపల్లవి ఉంటే ఇక్కడ ఎంటర్ చేయండి..."
            className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none font-noto leading-relaxed"
          />
        </div>

        {/* Charanams List with Arabic Numbering */}
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              చరణాలు (Charanams with Arabic Numbers: 1, 2, 3...)
            </label>
            <button
              type="button"
              onClick={handleAddCharanam}
              className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-1 rounded transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              చరణం చేర్చు (+ Add Charanam)
            </button>
          </div>

          {song.charanams.map((charanam) => (
            <div key={charanam.id} className="flex items-start gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
              <span className="font-bold text-sm text-slate-800 pt-1 shrink-0 select-none">
                {charanam.number}.
              </span>
              <textarea
                rows={2}
                value={charanam.text}
                onChange={(e) => handleCharanamChange(charanam.id, e.target.value)}
                placeholder={`${charanam.number}వ చరణం సాహిత్యం ఇక్కడ టైప్ చేయండి...`}
                className="flex-1 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-red-500 focus:outline-none font-noto leading-relaxed"
              />
              <button
                type="button"
                onClick={() => handleDeleteCharanam(charanam.id)}
                className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors pt-1.5"
                title="ఈ చరణం తొలగించు"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {song.charanams.length === 0 && (
            <div className="text-center py-2 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
              <p className="text-xs text-slate-400">చరణాలు లేవు. పైన ఉన్న బటన్ క్లిక్ చేసి చరణం చేర్చండి.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
