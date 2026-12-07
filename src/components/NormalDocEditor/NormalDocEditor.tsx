import React, { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Table,
  Image as ImageIcon,
  SplitSquareVertical,
  Download,
  Printer,
  FileDown,
  Save,
  Check,
  Type,
  Maximize2,
} from 'lucide-react';
import { GeneralDocument } from '../../types';
import { exportElementToPdf } from '../../utils/pdfExport';
import { exportGeneralDocToDocx } from '../../utils/docxExport';

interface NormalDocEditorProps {
  document: GeneralDocument;
  onSave: (doc: GeneralDocument) => void;
}

export const NormalDocEditor: React.FC<NormalDocEditorProps> = ({
  document: initialDoc,
  onSave,
}) => {
  const [doc, setDoc] = useState<GeneralDocument>({ ...initialDoc });
  const [savedFeedback, setSavedFeedback] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDoc({ ...initialDoc });
    if (editorRef.current && editorRef.current.innerHTML !== initialDoc.contentHtml) {
      editorRef.current.innerHTML = initialDoc.contentHtml || '';
    }
  }, [initialDoc.id]);

  const updateDoc = (updated: GeneralDocument) => {
    setDoc(updated);
    onSave(updated);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      updateDoc({
        ...doc,
        contentHtml: editorRef.current.innerHTML,
      });
    }
  };

  // Formatting commands
  const execCmd = (cmd: string, value: string | undefined = undefined) => {
    document.execCommand(cmd, false, value);
    handleEditorInput();
  };

  const insertTable = () => {
    const tableHtml = `
      <table style="width:100%; border-collapse:collapse; margin: 12px 0;" border="1">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="padding:6px; border:1px solid #cbd5e1;">క్రమ సంఖ్య</th>
            <th style="padding:6px; border:1px solid #cbd5e1;">వివరాలు</th>
            <th style="padding:6px; border:1px solid #cbd5e1;">గమనికలు</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding:6px; border:1px solid #cbd5e1;">1</td>
            <td style="padding:6px; border:1px solid #cbd5e1;">వివరణ ఎంటర్ చేయండి</td>
            <td style="padding:6px; border:1px solid #cbd5e1;">-</td>
          </tr>
          <tr>
            <td style="padding:6px; border:1px solid #cbd5e1;">2</td>
            <td style="padding:6px; border:1px solid #cbd5e1;">వివరణ ఎంటర్ చేయండి</td>
            <td style="padding:6px; border:1px solid #cbd5e1;">-</td>
          </tr>
        </tbody>
      </table>
      <p><br></p>
    `;
    execCmd('insertHTML', tableHtml);
  };

  const insertPageBreak = () => {
    const breakHtml = `<div style="page-break-after: always; break-after: page; border-top: 2px dashed #94a3b8; margin: 20px 0; padding-top: 10px; color: #64748b; font-size: 11px; text-align: center;">--- పేజీ బ్రేక్ (Page Break) ---</div><p><br></p>`;
    execCmd('insertHTML', breakHtml);
  };

  const insertImage = () => {
    const url = prompt('చిత్రం URL ఎంటర్ చేయండి (Enter Image URL):');
    if (url) {
      execCmd('insertImage', url);
    }
  };

  const handleExportPdf = () => {
    exportElementToPdf('#general-doc-sheet', {
      fileName: doc.title,
      orientation: doc.orientation,
    });
  };

  const handleExportWord = () => {
    exportGeneralDocToDocx(doc);
  };

  const handlePrint = () => {
    window.print();
  };

  const isLandscape = doc.orientation === 'landscape';

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-100 overflow-hidden font-noto">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xs z-10 no-print">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={doc.title}
            onChange={(e) => updateDoc({ ...doc, title: e.target.value })}
            placeholder="డాక్యుమెంట్ శీర్షిక (Document Title)..."
            className="text-base font-bold text-slate-900 border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none px-1 py-0.5 max-w-sm truncate"
          />
          {savedFeedback && (
            <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              <Check className="w-3.5 h-3.5" />
              సేవ్ అయింది
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white rounded-lg shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            PDF డౌన్‌లోడ్
          </button>
          <button
            onClick={handleExportWord}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg transition-colors"
          >
            <FileDown className="w-3.5 h-3.5 text-blue-600" />
            Word (.docx)
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-700" />
            ప్రింట్
          </button>
        </div>
      </div>

      {/* Editor Rich Toolbar */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex flex-wrap items-center gap-2 shrink-0 text-xs no-print">
        {/* Font Family */}
        <select
          value={doc.fontFamily}
          onChange={(e) => {
            updateDoc({ ...doc, fontFamily: e.target.value });
            execCmd('fontName', e.target.value);
          }}
          className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-medium focus:outline-none"
        >
          <option value="Noto Sans Telugu">నోటో సాన్స్ తెలుగు</option>
          <option value="Ramabhadra">రామభద్ర (Ramabhadra)</option>
          <option value="Mandali">మండలి (Mandali)</option>
          <option value="Plus Jakarta Sans">Plus Jakarta Sans (English)</option>
          <option value="Georgia">Georgia</option>
          <option value="Courier New">Courier Monospace</option>
        </select>

        {/* Font Size */}
        <select
          value={doc.fontSize}
          onChange={(e) => {
            const val = Number(e.target.value);
            updateDoc({ ...doc, fontSize: val });
            execCmd('fontSize', val > 16 ? '5' : val > 13 ? '4' : '3');
          }}
          className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-medium focus:outline-none"
        >
          <option value={10}>10pt</option>
          <option value={11}>11pt</option>
          <option value={12}>12pt (సాధారణం)</option>
          <option value={14}>14pt (హెడ్డింగ్)</option>
          <option value={16}>16pt (పెద్ద హెడ్డింగ్)</option>
          <option value={18}>18pt</option>
        </select>

        <div className="h-4 w-px bg-slate-300 mx-1" />

        {/* Bold, Italic, Underline */}
        <button
          onClick={() => execCmd('bold')}
          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded"
          title="బోల్డ్ (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => execCmd('italic')}
          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded"
          title="ఇటాలిక్ (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => execCmd('underline')}
          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded"
          title="అండర్‌లైన్ (Ctrl+U)"
        >
          <Underline className="w-4 h-4" />
        </button>

        {/* Text Color */}
        <input
          type="color"
          onChange={(e) => execCmd('foreColor', e.target.value)}
          title="అక్షరాల రంగు (Text Color)"
          className="w-6 h-6 border border-slate-300 rounded cursor-pointer p-0.5"
        />

        <div className="h-4 w-px bg-slate-300 mx-1" />

        {/* Alignment */}
        <button
          onClick={() => execCmd('justifyLeft')}
          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded"
          title="ఎడమ వైపు (Align Left)"
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => execCmd('justifyCenter')}
          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded"
          title="మధ్యలో (Align Center)"
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          onClick={() => execCmd('justifyRight')}
          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded"
          title="కుడి వైపు (Align Right)"
        >
          <AlignRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => execCmd('justifyFull')}
          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded"
          title="జస్టిఫై (Justify)"
        >
          <AlignJustify className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-slate-300 mx-1" />

        {/* Insert Table, Image, Page Break */}
        <button
          onClick={insertTable}
          className="flex items-center gap-1 px-2 py-1 text-slate-700 hover:bg-slate-200 rounded font-medium"
        >
          <Table className="w-3.5 h-3.5" />
          టేబుల్
        </button>
        <button
          onClick={insertImage}
          className="flex items-center gap-1 px-2 py-1 text-slate-700 hover:bg-slate-200 rounded font-medium"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          ఇమేజ్
        </button>
        <button
          onClick={insertPageBreak}
          className="flex items-center gap-1 px-2 py-1 text-slate-700 hover:bg-slate-200 rounded font-medium"
        >
          పేజీ బ్రేక్
        </button>

        <div className="h-4 w-px bg-slate-300 mx-1" />

        {/* Paper Settings */}
        <select
          value={doc.orientation}
          onChange={(e) => updateDoc({ ...doc, orientation: e.target.value as any })}
          className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-semibold"
        >
          <option value="portrait">A4 పోర్ట్రెయిట్ (Portrait)</option>
          <option value="landscape">A4 లాండ్‌స్కేప్ (Landscape)</option>
        </select>
      </div>

      {/* Editor Canvas Area */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center bg-slate-200/90 printable-area">
        <div
          id="general-doc-sheet"
          className={`a4-page ${
            isLandscape ? 'a4-landscape-page' : 'a4-portrait-page'
          } shadow-xl border border-slate-300 bg-white relative flex flex-col p-10`}
          style={{
            fontFamily: doc.fontFamily,
            fontSize: `${doc.fontSize}pt`,
          }}
        >
          {/* Header */}
          {doc.headerText && (
            <div className="border-b border-slate-200 pb-2 mb-4 text-xs text-slate-400 text-center font-noto">
              {doc.headerText}
            </div>
          )}

          {/* Editable Content */}
          <div
            ref={editorRef}
            contentEditable
            onInput={handleEditorInput}
            className="flex-1 focus:outline-none min-h-[500px] leading-relaxed text-slate-900"
            style={{
              fontFamily: doc.fontFamily,
            }}
          />

          {/* Footer & Page Numbering */}
          <div className="border-t border-slate-200 pt-2 mt-4 flex items-center justify-between text-xs text-slate-400 font-noto">
            <span>{doc.footerText || doc.title}</span>
            {doc.showPageNumbers && <span>పేజీ 1</span>}
          </div>
        </div>
      </div>
    </div>
  );
};
