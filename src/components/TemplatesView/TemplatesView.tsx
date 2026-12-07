import React from 'react';
import { LayoutTemplate, ArrowRight, Check, Sparkles } from 'lucide-react';
import { SongSheetDocument } from '../../types';
import { INITIAL_SONG_SHEETS } from '../../utils/seedData';

interface TemplatesViewProps {
  onUseTemplate: (templateDoc: SongSheetDocument) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({ onUseTemplate }) => {
  const templates = [
    {
      id: 'tpl_feast_day',
      name: 'పండుగ దివ్యబలి పాటల పత్రం (Feast Day Mass Sheet)',
      subtitle: 'క్రిష్టంశెట్టి పల్లి చర్చి ఫార్మాట్ (User Preferred Format)',
      description: 'A4 Landscape, 3 కాలమ్స్ బాక్స్ బోర్డర్ లేఅవుట్, 1వ కాలమ్ లో ప్రత్యేక శీర్షిక బాక్స్, ఎరుపు రంగు కేటగిరీ టైటిల్స్, 2 పేజీల ఫ్రంట్ & బ్యాక్ ప్రింటింగ్.',
      columns: 3,
      orientation: 'landscape',
      pageTarget: '2 పేజీలు (Front & Back)',
      recommended: true,
      docData: INITIAL_SONG_SHEETS[0],
    },
    {
      id: 'tpl_sunday_mass',
      name: 'సాధారణ ఆదివారం పూజ పాటల పత్రం (Sunday Mass Sheet)',
      subtitle: '3 కాలమ్స్ బ్యానర్ శీర్షిక ఫార్మాట్',
      description: 'A4 Landscape, మొత్తం పేజీ పైన విస్తరించిన ప్రధాన శీర్షిక, 3 కాలమ్స్ అమరిక, పల్లవి & చరణాలు ఆటోమేటిక్ అరబిక్ నంబరింగ్.',
      columns: 3,
      orientation: 'landscape',
      pageTarget: '2 పేజీలు',
      recommended: false,
      docData: INITIAL_SONG_SHEETS[1] || INITIAL_SONG_SHEETS[0],
    },
    {
      id: 'tpl_compact_one_page',
      name: '1-పేజీ శీఘ్ర పాటల పత్రం (1-Page Quick Mass Sheet)',
      subtitle: 'ఒకే పేజీలో 4-6 ముఖ్య పాటల అమరిక',
      description: 'A4 Landscape, 3 కాలమ్స్, చిన్నపాటి ఫాంట్ సైజుతో ఒకే వైపు ప్రింట్ అయ్యేలా ఆటోమేటిక్ గా సరిపోయే లేఅవుట్.',
      columns: 3,
      orientation: 'landscape',
      pageTarget: '1 పేజీ',
      recommended: false,
      docData: {
        ...INITIAL_SONG_SHEETS[0],
        id: `tpl_one_page_${Date.now()}`,
        title: '1-పేజీ శీఘ్ర పాటల పత్రం',
        layout: {
          ...INITIAL_SONG_SHEETS[0].layout,
          pageTarget: '1',
          baseFontSize: 10,
          songSpacing: 6,
        },
        songs: INITIAL_SONG_SHEETS[0].songs.slice(0, 5),
      } as SongSheetDocument,
    },
    {
      id: 'tpl_choir_portrait',
      name: 'గాయక బృందం బుక్‌లెట్ (Choir Team Booklet)',
      subtitle: 'A4 Portrait 2-కాలమ్స్ ఫార్మాట్',
      description: 'A4 Portrait, 2 కాలమ్స్, పెద్ద అక్షరాలతో పాడటానికి వీలుగా తయారుచేసిన పోర్ట్రెయిట్ బుక్‌లెట్ లేఅవుట్.',
      columns: 2,
      orientation: 'portrait',
      pageTarget: '2 పేజీలు',
      recommended: false,
      docData: {
        ...INITIAL_SONG_SHEETS[0],
        id: `tpl_portrait_${Date.now()}`,
        title: 'గాయక బృందం బుక్‌లెట్',
        layout: {
          ...INITIAL_SONG_SHEETS[0].layout,
          orientation: 'portrait',
          columns: 2,
          baseFontSize: 11.5,
          pageTarget: '2',
        },
      } as SongSheetDocument,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-noto">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-red-700 uppercase">
          <span>టెంప్లేట్లు</span>
          <span>·</span>
          <span>Church Sheet Templates</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
          చర్చి పాటల పత్రాల టెంప్లేట్ గ్యాలరీ (Templates)
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          ముందుగా తయారుచేసిన డిజైన్లను ఎంచుకోండి. ఒక్క క్లిక్ తో పాటలు మార్చి కొత్త పత్రం తయారుచేసుకోండి.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className={`bg-white rounded-2xl border transition-all p-6 flex flex-col justify-between shadow-xs ${
              tpl.recommended
                ? 'border-red-500 ring-2 ring-red-500/20'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  {tpl.columns} కాలమ్స్ · {tpl.orientation === 'landscape' ? 'లాండ్‌స్కేప్' : 'పోర్ట్రెయిట్'}
                </span>
                {tpl.recommended && (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                    <Sparkles className="w-3 h-3 text-red-600" />
                    యూజర్ ప్రాధాన్యత (Preferred Format)
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 font-noto">{tpl.name}</h3>
                <p className="text-xs font-semibold text-red-700 mt-0.5">{tpl.subtitle}</p>
                <p className="text-xs text-slate-600 font-noto mt-2 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              {/* Wireframe Preview Box */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span>పేజీ లక్ష్యం: {tpl.pageTarget}</span>
                  <span>A4 సైజు</span>
                </div>
                <div
                  className={`grid gap-1.5 h-16 p-1.5 bg-white border border-slate-300 rounded ${
                    tpl.columns === 3 ? 'grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {Array.from({ length: tpl.columns }).map((_, c) => (
                    <div
                      key={c}
                      className="border border-slate-300 rounded bg-slate-50/70 p-1 flex flex-col justify-around text-[9px] text-slate-400"
                    >
                      <div className="h-1 bg-red-300 rounded w-2/3 mx-auto" />
                      <div className="h-1 bg-slate-200 rounded w-full" />
                      <div className="h-1 bg-slate-200 rounded w-4/5" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-end">
              <button
                onClick={() => onUseTemplate(tpl.docData)}
                className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-xs transition-colors"
              >
                <span>ఈ టెంప్లేట్ తో ప్రారంభించండి</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
