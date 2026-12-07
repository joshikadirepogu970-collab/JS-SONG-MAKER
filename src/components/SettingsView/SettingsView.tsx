import React, { useState } from 'react';
import { Settings, Save, Check, Globe } from 'lucide-react';
import { AppSettings } from '../../types';
import { getAppSettings, saveAppSettings } from '../../utils/storage';
import { Language, TRANSLATIONS } from '../../utils/i18n';

interface SettingsViewProps {
  language?: Language;
  onLanguageChange?: (lang: Language) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  language = 'te',
  onLanguageChange,
}) => {
  const t = TRANSLATIONS[language];
  const [settings, setSettings] = useState<AppSettings>(getAppSettings());
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    saveAppSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleLangSelect = (newLang: Language) => {
    if (onLanguageChange) {
      onLanguageChange(newLang);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-noto">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
          <Settings className="w-3.5 h-3.5" />
          <span>{t.settings}</span>
          <span>·</span>
          <span>Application Settings</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
          {t.appName} {t.settings}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          పత్రాల రూపకల్పన, భాష ఎంపిక, డిఫాల్ట్ తెలుగు ఫాంట్, ప్రింటింగ్ పేపర్ ప్రాధాన్యతలు సెట్ చేయండి.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div className="space-y-5">
          {/* Language Selection Option */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-700">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-800 block">
                    అప్లికేషన్ భాష (Application Language)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    తెలుగు మరియు ఇంగ్లీష్ భాషల మధ్య ఎంచుకోండి (Choose between Telugu & English)
                  </p>
                </div>
              </div>

              <div className="flex items-center bg-white p-1 rounded-lg border border-slate-300">
                <button
                  type="button"
                  onClick={() => handleLangSelect('te')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors ${
                    language === 'te'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  తెలుగు (Telugu)
                </button>
                <button
                  type="button"
                  onClick={() => handleLangSelect('en')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors ${
                    language === 'en'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              మీ దేవాలయం / చర్చి పేరు (Church Name)
            </label>
            <input
              type="text"
              value={settings.defaultChurchName}
              onChange={(e) => setSettings({ ...settings, defaultChurchName: e.target.value })}
              placeholder="ఉదా: సెయింట్ మేరీస్ కథోలిక దేవాలయం, గుంటూరు"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              కొత్తగా తయారుచేసే ప్రతి పాటల పత్రంలో ఈ చర్చి పేరు స్వయంచాలకంగా వస్తుంది.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                డిఫాల్ట్ తెలుగు ఫాంట్ (Default Font)
              </label>
              <select
                value={settings.defaultFontFamily}
                onChange={(e) => setSettings({ ...settings, defaultFontFamily: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
              >
                <option value="Noto Sans Telugu">నోటో సాన్స్ తెలుగు (Noto Sans Telugu - Crystal Clear)</option>
                <option value="Ramabhadra">రామభద్ర (Ramabhadra - Classic Bold Telugu)</option>
                <option value="Mandali">మండలి (Mandali - Traditional)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                ప్రాధాన్య పేపర్ దిశ (Default Orientation)
              </label>
              <select
                value={settings.defaultOrientation}
                onChange={(e) =>
                  setSettings({ ...settings, defaultOrientation: e.target.value as any })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
              >
                <option value="landscape">A4 లాండ్‌స్కేప్ (3 కాలమ్స్ చర్చి ఫార్మాట్ - Landscape)</option>
                <option value="portrait">A4 పోర్ట్రెయిట్ (బుక్‌లెట్ ఫార్మాట్ - Portrait)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                డిఫాల్ట్ కాలమ్స్ సంఖ్య
              </label>
              <select
                value={settings.defaultColumns}
                onChange={(e) => setSettings({ ...settings, defaultColumns: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
              >
                <option value={3}>3 కాలమ్స్ (Church Mass Standard)</option>
                <option value={2}>2 కాలమ్స్</option>
                <option value={1}>1 కాలమ్</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                ఆటో-సేవ్ వ్యవధి (Auto-Save Frequency)
              </label>
              <select
                value={settings.autoSaveIntervalSec}
                onChange={(e) =>
                  setSettings({ ...settings, autoSaveIntervalSec: Number(e.target.value) })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
              >
                <option value={3}>ప్రతి 3 సెకన్లకు (తక్షణమే)</option>
                <option value={5}>ప్రతి 5 సెకన్లకు (సిఫార్సు చేయబడింది)</option>
                <option value={10}>ప్రతి 10 సెకన్లకు</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          {saved ? (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
              <Check className="w-4 h-4" />
              అమరికలు విజయవంతంగా భద్రపరచబడ్డాయి!
            </span>
          ) : (
            <span className="text-xs text-slate-400">అన్ని మార్పులు వెంటనే అమలు చేయబడతాయి.</span>
          )}

          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <Save className="w-4 h-4" />
            అమరికలను భద్రపరుచు (Save Settings)
          </button>
        </div>
      </div>
    </div>
  );
};
