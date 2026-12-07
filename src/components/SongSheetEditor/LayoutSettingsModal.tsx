import React from 'react';
import { X, Check, Layout, Columns3, Type, Sliders } from 'lucide-react';
import { SheetLayoutConfig } from '../../types';

interface LayoutSettingsModalProps {
  layout: SheetLayoutConfig;
  onSave: (updated: SheetLayoutConfig) => void;
  onClose: () => void;
}

export const LayoutSettingsModal: React.FC<LayoutSettingsModalProps> = ({
  layout,
  onSave,
  onClose,
}) => {
  const [current, setCurrent] = React.useState<SheetLayoutConfig>({ ...layout });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold font-noto">పేజీ & లేఅవుట్ అమరికలు (Page Layout Settings)</h3>
            <p className="text-xs text-slate-300 font-noto">
              కాలమ్స్, పేపర్ సైజు, ఫాంట్ మరియు బోర్డర్ అమరికలు మార్చుకోండి
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto font-noto text-sm">
          {/* Orientation & Page Target */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                పేపర్ దిశ (Orientation)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCurrent({ ...current, orientation: 'landscape' })}
                  className={`p-2.5 text-xs font-bold rounded-lg border text-center transition-colors ${
                    current.orientation === 'landscape'
                      ? 'border-red-600 bg-red-50 text-red-700 ring-1 ring-red-500'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  లాండ్‌స్కేప్ (Landscape - A4)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrent({ ...current, orientation: 'portrait' })}
                  className={`p-2.5 text-xs font-bold rounded-lg border text-center transition-colors ${
                    current.orientation === 'portrait'
                      ? 'border-red-600 bg-red-50 text-red-700 ring-1 ring-red-500'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  పోర్ట్రెయిట్ (Portrait - A4)
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                లక్ష్య పేజీలు (Page Target)
              </label>
              <select
                value={current.pageTarget}
                onChange={(e) => setCurrent({ ...current, pageTarget: e.target.value as any })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:ring-2 focus:ring-red-500 focus:outline-none"
              >
                <option value="2">2 పేజీలు : మొదటి & రెండవ వైపు (Front & Back - Recommended)</option>
                <option value="1">1 పేజీ : సింగిల్ సైడ్ (One Page Document)</option>
                <option value="3">3 పేజీలు (Three Pages)</option>
                <option value="auto">ఆటోమేటిక్ (Automatic)</option>
              </select>
            </div>
          </div>

          {/* Number of Columns */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              కాలమ్స్ సంఖ్య (Number of Columns)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setCurrent({ ...current, columns: col })}
                  className={`p-2.5 text-xs font-bold rounded-lg border text-center transition-colors ${
                    current.columns === col
                      ? 'border-red-600 bg-red-600 text-white shadow-xs'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {col} {col === 1 ? 'కాలమ్' : 'కాలమ్స్'}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              * సంప్రదాయ చర్చి పాటల పత్రాలకు 3 కాలమ్స్ (Three columns) అత్యుత్తమమైనది.
            </p>
          </div>

          {/* Column Border & Appearance */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-800 block">
                  కాలమ్స్ చుట్టూ బోర్డర్ (Column Borders)
                </label>
                <span className="text-[11px] text-slate-500">
                  క్రిష్టంశెట్టి పల్లి పాటల పత్రంలా ప్రతి కాలమ్ కు నల్లటి చట్రం వేయబడుతుంది.
                </span>
              </div>
              <input
                type="checkbox"
                checked={current.columnBorder}
                onChange={(e) => setCurrent({ ...current, columnBorder: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-red-600 focus:ring-red-500"
              />
            </div>

            {current.columnBorder && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">బోర్డర్ మందం (px)</label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={current.borderWidth}
                    onChange={(e) => setCurrent({ ...current, borderWidth: Number(e.target.value) })}
                    className="w-full px-2 py-1 border border-slate-300 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">బోర్డర్ రంగు (Color)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={current.borderColor || '#000000'}
                      onChange={(e) => setCurrent({ ...current, borderColor: e.target.value })}
                      className="w-7 h-7 rounded border border-slate-300 cursor-pointer p-0.5"
                    />
                    <span className="text-xs font-mono">{current.borderColor || '#000000'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Typography */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-red-600" />
              తెలుగు ఫాంట్ & అక్షర పరిమాణం
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1">ఫాంట్ కుటుంబం (Font Family)</label>
                <select
                  value={current.fontFamily}
                  onChange={(e) => setCurrent({ ...current, fontFamily: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-medium focus:ring-1 focus:ring-red-500 focus:outline-none"
                >
                  <option value="Noto Sans Telugu">నోటో సాన్స్ తెలుగు (Noto Sans Telugu)</option>
                  <option value="Ramabhadra">రామభద్ర (Ramabhadra - హెడ్డింగ్స్)</option>
                  <option value="Mandali">మండలి (Mandali - క్లీన్ లుక్)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">
                  సాహిత్య ఫాంట్ సైజు: {current.baseFontSize}pt
                </label>
                <input
                  type="range"
                  min="9"
                  max="14"
                  step="0.5"
                  value={current.baseFontSize}
                  onChange={(e) => setCurrent({ ...current, baseFontSize: Number(e.target.value) })}
                  className="w-full accent-red-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1">లైన్ స్పేసింగ్</label>
                <input
                  type="number"
                  min="1.1"
                  max="1.8"
                  step="0.05"
                  value={current.lineHeight}
                  onChange={(e) => setCurrent({ ...current, lineHeight: Number(e.target.value) })}
                  className="w-full px-2 py-1 border border-slate-300 rounded text-xs"
                />
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">పాటల మధ్య ఖాళీ (px)</label>
                <input
                  type="number"
                  min="4"
                  max="20"
                  value={current.songSpacing}
                  onChange={(e) => setCurrent({ ...current, songSpacing: Number(e.target.value) })}
                  className="w-full px-2 py-1 border border-slate-300 rounded text-xs"
                />
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">నంబర్ తర్వాత ఖాళీ</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={current.numberSpace}
                  onChange={(e) => setCurrent({ ...current, numberSpace: Number(e.target.value) })}
                  className="w-full px-2 py-1 border border-slate-300 rounded text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 transition-colors"
          >
            రద్దు (Cancel)
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(current);
              onClose();
            }}
            className="px-5 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            అమరికలను భద్రపరుచు (Save Layout)
          </button>
        </div>
      </div>
    </div>
  );
};
