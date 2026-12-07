import React, { useState } from 'react';
import { X, Check, Bookmark, Sparkles } from 'lucide-react';
import { HeadingConfig, ReusableHeading } from '../../types';
import { getAllHeadings } from '../../utils/storage';

interface HeadingEditorModalProps {
  heading: HeadingConfig;
  onSave: (updated: HeadingConfig) => void;
  onClose: () => void;
}

export const HeadingEditorModal: React.FC<HeadingEditorModalProps> = ({
  heading,
  onSave,
  onClose,
}) => {
  const [current, setCurrent] = useState<HeadingConfig>({ ...heading });
  const savedHeadings = getAllHeadings();

  const handleApplyPreset = (preset: ReusableHeading) => {
    setCurrent({
      ...current,
      mainHeading: preset.heading.mainHeading,
      subtitle: preset.heading.subtitle,
      date: preset.heading.date,
      churchName: preset.heading.churchName,
      festivalName: preset.heading.festivalName,
      fontSize: preset.heading.fontSize,
      isBold: preset.heading.isBold,
      isUnderline: preset.heading.isUnderline,
      textColor: preset.heading.textColor,
      categoryColor: preset.heading.categoryColor || '#b91c1c',
      showBorder: preset.heading.showBorder,
      borderStyle: preset.heading.borderStyle,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold font-noto">హెడ్డింగ్ అమరికలు (Add / Edit Heading)</h3>
            <p className="text-xs text-slate-300 font-noto">
              చర్చి పాటల పత్రం పైభాగం శీర్షికను రూపొందించండి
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
          {/* Presets Strip */}
          {savedHeadings.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase block mb-1.5 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-red-600" />
                ముందుగా సేవ్ చేసిన హెడ్డింగ్స్ (Quick Presets)
              </label>
              <div className="flex flex-wrap gap-2">
                {savedHeadings.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-700 border border-slate-200 rounded-md transition-colors text-left"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Main Heading */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              ప్రధాన శీర్షిక (Main Heading) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={current.mainHeading}
              onChange={(e) => setCurrent({ ...current, mainHeading: e.target.value })}
              placeholder="ఉదా: పరిశుద్ధ మరియ తల్లి జన్మదిన పండుగ దివ్యబలి పూజ పాటలు"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none font-medium"
            />
          </div>

          {/* Subtitle / Church Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                ఉప శీర్షిక / ఊరు (Subtitle / Village)
              </label>
              <input
                type="text"
                value={current.subtitle}
                onChange={(e) => setCurrent({ ...current, subtitle: e.target.value })}
                placeholder="ఉదా: క్రిష్టంశెట్టి పల్లి గ్రామము, గిద్దలూరు మండలము."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                చర్చి పేరు (Church Name)
              </label>
              <input
                type="text"
                value={current.churchName}
                onChange={(e) => setCurrent({ ...current, churchName: e.target.value })}
                placeholder="ఉదా: సెయింట్ మేరీస్ కథోలిక దేవాలయం"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Festival Name & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                పండుగ పేరు (Festival Name)
              </label>
              <input
                type="text"
                value={current.festivalName}
                onChange={(e) => setCurrent({ ...current, festivalName: e.target.value })}
                placeholder="ఉదా: మరియ మాత మహోత్సవం"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                తేదీ (Date)
              </label>
              <input
                type="text"
                value={current.date}
                onChange={(e) => setCurrent({ ...current, date: e.target.value })}
                placeholder="ఉదా: సెప్టెంబర్ 8"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Header Layout Position (Col 1 Box like user's image vs Top Banner) */}
          <div className="border-t border-slate-100 pt-3">
            <label className="text-xs font-bold text-slate-700 block mb-2">
              హెడ్డింగ్ అమరిక స్థానం (Header Style)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCurrent({ ...current, headerPosition: 'col1_box' })}
                className={`p-3 text-left rounded-lg border text-xs transition-colors ${
                  current.headerPosition === 'col1_box'
                    ? 'border-red-600 bg-red-50/60 font-bold text-red-900 ring-1 ring-red-500'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="block font-bold">1వ కాలమ్ లో బాక్స్ హెడ్డింగ్</span>
                <span className="text-[11px] text-slate-500 font-normal">
                  (క్రిష్టంశెట్టి పల్లి చర్చి పాటల పత్రం లాంటి ఫార్మాట్ - Recommended)
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCurrent({ ...current, headerPosition: 'top_banner' })}
                className={`p-3 text-left rounded-lg border text-xs transition-colors ${
                  current.headerPosition === 'top_banner'
                    ? 'border-red-600 bg-red-50/60 font-bold text-red-900 ring-1 ring-red-500'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="block font-bold">మొత్తం పేజీ పైభాగం బ్యానర్</span>
                <span className="text-[11px] text-slate-500 font-normal">
                  (మూడు కాలమ్స్ పైన విస్తరించి ఉండే శీర్షిక)
                </span>
              </button>
            </div>
          </div>

          {/* Typography & Styling Controls */}
          <div className="border-t border-slate-100 pt-3 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase">అక్షరాల అమరిక (Typography & Border)</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1">ఫాంట్ సైజు (pt)</label>
                <input
                  type="number"
                  min="10"
                  max="24"
                  value={current.fontSize}
                  onChange={(e) => setCurrent({ ...current, fontSize: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">శీర్షిక రంగు (Title Color)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={current.textColor}
                    onChange={(e) => setCurrent({ ...current, textColor: e.target.value })}
                    className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0.5"
                  />
                  <span className="text-xs font-mono">{current.textColor}</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">కేటగిరీ రంగు (Red)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={current.categoryColor || '#b91c1c'}
                    onChange={(e) => setCurrent({ ...current, categoryColor: e.target.value })}
                    className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0.5"
                  />
                  <span className="text-xs font-mono">{current.categoryColor || '#b91c1c'}</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">బాక్స్ బోర్డర్</label>
                <select
                  value={current.borderStyle}
                  onChange={(e) =>
                    setCurrent({
                      ...current,
                      borderStyle: e.target.value as any,
                      showBorder: e.target.value !== 'none',
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-sm"
                >
                  <option value="solid">సింగిల్ లైన్ (Solid)</option>
                  <option value="double">డబుల్ లైన్ (Double)</option>
                  <option value="dashed">డాష్డ్ (Dashed)</option>
                  <option value="none">నో బోర్డర్ (None)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={current.isBold}
                  onChange={(e) => setCurrent({ ...current, isBold: e.target.checked })}
                  className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                />
                బోల్డ్ (Bold)
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={current.isUnderline}
                  onChange={(e) => setCurrent({ ...current, isUnderline: e.target.checked })}
                  className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                />
                అండర్‌లైన్ (Underline)
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={current.showBorder}
                  onChange={(e) => setCurrent({ ...current, showBorder: e.target.checked })}
                  className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                />
                బోర్డర్ చూపించు (Show Border Box)
              </label>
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
            అమరికలు వర్తింపజేయి (Apply Heading)
          </button>
        </div>
      </div>
    </div>
  );
};
