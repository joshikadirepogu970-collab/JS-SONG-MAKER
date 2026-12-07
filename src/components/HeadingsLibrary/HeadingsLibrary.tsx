import React, { useState } from 'react';
import { Bookmark, Plus, Edit, Trash2, Check, Star } from 'lucide-react';
import { ReusableHeading, HeadingConfig } from '../../types';
import { getAllHeadings, saveHeadingToLibrary, deleteHeadingFromLibrary } from '../../utils/storage';

export const HeadingsLibrary: React.FC = () => {
  const [headings, setHeadings] = useState<ReusableHeading[]>(getAllHeadings());
  const [editingItem, setEditingItem] = useState<ReusableHeading | null>(null);
  const [isNew, setIsNew] = useState(false);

  const refresh = () => {
    setHeadings(getAllHeadings());
  };

  const handleDelete = (id: string) => {
    if (confirm('ఈ హెడ్డింగ్ ను తొలగించాలనుకుంటున్నారా?')) {
      deleteHeadingFromLibrary(id);
      refresh();
    }
  };

  const handleOpenAdd = () => {
    setIsNew(true);
    setEditingItem({
      id: `heading_${Date.now()}`,
      name: '',
      isDefault: false,
      heading: {
        mainHeading: '',
        subtitle: '',
        date: '',
        churchName: 'సెయింట్ మేరీస్ కథోలిక దేవాలయం',
        festivalName: '',
        fontSize: 14,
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
    });
  };

  const handleSaveModal = () => {
    if (!editingItem || !editingItem.name.trim() || !editingItem.heading.mainHeading.trim()) {
      alert('దయచేసి హెడ్డింగ్ పేరు మరియు ప్రధాన శీర్షికను ఎంటర్ చేయండి.');
      return;
    }
    saveHeadingToLibrary(editingItem);
    setEditingItem(null);
    refresh();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-noto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-red-700 uppercase">
            <span>హెడ్డింగ్స్ లైబ్రరీ</span>
            <span>·</span>
            <span>My Headings</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            చర్చి శీర్షికల నిధి (Church Headings Library)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            ఆదివారం పూజలు, ఉత్సవాలు మరియు పండుగల హెడ్డింగ్స్ నిల్వ చేసుకొని పాటల పత్రంలో నేరుగా వాడండి.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          కొత్త హెడ్డింగ్ చేర్చు (Add Heading)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {headings.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between space-y-4 hover:border-slate-300 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded">
                  {item.name}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setIsNew(false);
                      setEditingItem({ ...item });
                    }}
                    className="p-1 text-slate-400 hover:text-blue-600"
                    title="ఎడిట్"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1 text-slate-400 hover:text-rose-600"
                    title="తొలగించు"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Boxed Preview matching church style */}
              <div
                className="p-3 text-center bg-slate-50 rounded"
                style={{
                  border: item.heading.showBorder
                    ? `1.5px ${item.heading.borderStyle || 'solid'} ${
                        item.heading.borderColor || '#000'
                      }`
                    : '1px dashed #cbd5e1',
                }}
              >
                <h3
                  className="font-bold leading-tight font-noto"
                  style={{
                    color: item.heading.textColor || '#b91c1c',
                    fontSize: `${item.heading.fontSize || 13}pt`,
                    textDecoration: item.heading.isUnderline ? 'underline' : 'none',
                  }}
                >
                  {item.heading.mainHeading}
                </h3>
                {(item.heading.subtitle || item.heading.churchName) && (
                  <p className="text-xs font-semibold text-slate-700 mt-1 font-noto">
                    {item.heading.subtitle || item.heading.churchName}
                  </p>
                )}
                {item.heading.date && (
                  <p className="text-[11px] text-slate-500 mt-0.5">{item.heading.date}</p>
                )}
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-100 pt-2">
              <span>స్థానం: {item.heading.headerPosition === 'col1_box' ? '1వ కాలమ్ బాక్స్' : 'టాప్ బ్యానర్'}</span>
              <span>బోర్డర్: {item.heading.borderStyle}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Add Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">
                {isNew ? 'కొత్త హెడ్డింగ్ చేర్చు' : 'హెడ్డింగ్ ఎడిట్ చేయండి'}
              </h3>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs font-noto">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  ప్రిసెట్ పేరు (Preset Identifier Name) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  placeholder="ఉదా: క్రిస్మస్ పండుగ పూజ పాటలు"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  ప్రధాన శీర్షిక (Main Heading Text) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editingItem.heading.mainHeading}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      heading: { ...editingItem.heading, mainHeading: e.target.value },
                    })
                  }
                  placeholder="ఉదా: పరిశుద్ధ మరియ తల్లి జన్మదిన పండుగ దివ్యబలి పూజ పాటలు"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">ఉప శీర్షిక / గ్రామం (Subtitle / Village)</label>
                <input
                  type="text"
                  value={editingItem.heading.subtitle}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      heading: { ...editingItem.heading, subtitle: e.target.value },
                    })
                  }
                  placeholder="ఉదా: క్రిష్టంశెట్టి పల్లి గ్రామము, గిద్దలూరు మండలము."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">తేదీ (Date)</label>
                  <input
                    type="text"
                    value={editingItem.heading.date}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        heading: { ...editingItem.heading, date: e.target.value },
                      })
                    }
                    placeholder="సెప్టెంబర్ 8"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ఫాంట్ సైజు (pt)</label>
                  <input
                    type="number"
                    value={editingItem.heading.fontSize}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        heading: { ...editingItem.heading, fontSize: Number(e.target.value) },
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">రంగు (Color)</label>
                  <input
                    type="color"
                    value={editingItem.heading.textColor}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        heading: { ...editingItem.heading, textColor: e.target.value },
                      })
                    }
                    className="w-full h-8 border border-slate-300 rounded p-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">బాక్స్ బోర్డర్</label>
                  <select
                    value={editingItem.heading.borderStyle}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        heading: {
                          ...editingItem.heading,
                          borderStyle: e.target.value as any,
                          showBorder: e.target.value !== 'none',
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                  >
                    <option value="solid">సింగిల్ సాలిడ్</option>
                    <option value="double">డబుల్ లైన్</option>
                    <option value="none">నో బోర్డర్</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                రద్దు
              </button>
              <button
                type="button"
                onClick={handleSaveModal}
                className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-xs"
              >
                భద్రపరుచు (Save Heading)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
