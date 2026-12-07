import mammoth from 'mammoth';
import { SongItem, Charanam, SongSheetDocument, GeneralDocument } from '../types';
import { DEFAULT_CATEGORIES } from './seedData';

export interface ParsedImportResult {
  title: string;
  songs: SongItem[];
  rawText: string;
  html?: string;
}

/**
 * Intelligent parser that extracts song sections, headings, Saaki, Pallavi, and Charanams
 * from plain text or Word document output.
 */
export function parseTextIntoSongs(rawText: string): ParsedImportResult {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim());
  const songs: SongItem[] = [];

  let currentCategory = 'ప్రవేశ గీతం';
  let currentTitle = '';
  let currentSaaki = '';
  let currentPallavi = '';
  let currentAnupallavi = '';
  let currentCharanams: Charanam[] = [];
  let currentSection: 'none' | 'saaki' | 'pallavi' | 'anu' | 'charanam' = 'none';
  let charanamCounter = 0;
  let activeCharanamText = '';

  function flushCharanam() {
    if (activeCharanamText.trim()) {
      currentCharanams.push({
        id: `c_${Date.now()}_${charanamCounter}_${Math.random().toString(36).substr(2, 4)}`,
        number: charanamCounter,
        text: activeCharanamText.trim(),
      });
      activeCharanamText = '';
    }
  }

  function flushSong() {
    flushCharanam();
    if (currentPallavi.trim() || currentCharanams.length > 0 || currentTitle.trim() || currentSaaki.trim()) {
      const songNumber = `${songs.length + 1}`;
      songs.push({
        id: `song_${Date.now()}_${songs.length + 1}`,
        songNumber,
        category: currentCategory,
        title: currentTitle || (currentPallavi.split('\n')[0] || `గీతం ${songNumber}`).slice(0, 40),
        saaki: currentSaaki.trim() || undefined,
        pallavi: currentPallavi.trim(),
        anupallavi: currentAnupallavi.trim() || undefined,
        charanams: currentCharanams,
      });
    }
    currentSaaki = '';
    currentPallavi = '';
    currentAnupallavi = '';
    currentCharanams = [];
    currentTitle = '';
    charanamCounter = 0;
    activeCharanamText = '';
    currentSection = 'none';
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;

    // Check if line matches a known category or song header
    const matchedCategory = DEFAULT_CATEGORIES.find((cat) => line.includes(cat));
    const isSongHeader = /^(గీతం|పాట|Song)\s*\d+/i.test(line) || matchedCategory;

    if (isSongHeader && (currentPallavi || currentCharanams.length > 0)) {
      flushSong();
      if (matchedCategory) {
        currentCategory = matchedCategory;
      }
      currentTitle = line;
      continue;
    } else if (matchedCategory && !currentPallavi && currentCharanams.length === 0) {
      currentCategory = matchedCategory;
      currentTitle = line;
      continue;
    }

    // Check for Saaki
    if (/^సాకి\s*[:\-]/i.test(line)) {
      flushCharanam();
      currentSection = 'saaki';
      currentSaaki = line.replace(/^సాకి\s*[:\-]\s*/i, '') + '\n';
      continue;
    }

    // Check for Pallavi
    if (/^పల్లవి\s*[:\-]/i.test(line)) {
      flushCharanam();
      currentSection = 'pallavi';
      currentPallavi = line.replace(/^పల్లవి\s*[:\-]\s*/i, '') + '\n';
      continue;
    }

    // Check for Anupallavi
    if (/^అను(పల్లవి)?\s*[:\-]/i.test(line)) {
      flushCharanam();
      currentSection = 'anu';
      currentAnupallavi = line.replace(/^అను(పల్లవి)?\s*[:\-]\s*/i, '') + '\n';
      continue;
    }

    // Check for numbered Charanam (e.g. "1. " or "1) " or "చర 1:" or "చరణం 1:")
    const charanamMatch = line.match(/^(\d+|[౧-౯]+)[\.\)]\s*(.*)$/) || line.match(/^చర(ణం)?\s*(\d+)?\s*[:\-]\s*(.*)$/i);
    if (charanamMatch) {
      flushCharanam();
      currentSection = 'charanam';
      charanamCounter = currentCharanams.length + 1;
      const content = charanamMatch[2] || charanamMatch[3] || '';
      activeCharanamText = content + '\n';
      continue;
    }

    // Append to current active section
    if (currentSection === 'saaki') {
      currentSaaki += line + '\n';
    } else if (currentSection === 'pallavi') {
      currentPallavi += line + '\n';
    } else if (currentSection === 'anu') {
      currentAnupallavi += line + '\n';
    } else if (currentSection === 'charanam') {
      activeCharanamText += line + '\n';
    } else {
      // Default to pallavi if not started yet
      currentSection = 'pallavi';
      currentPallavi += line + '\n';
    }
  }

  flushSong();

  return {
    title: lines[0] || 'దివ్య పూజా పాటలు',
    songs,
    rawText,
  };
}

/**
 * Reads a DOCX, TXT, or JSON file from an HTML input file element.
 */
export async function importFile(
  file: File
): Promise<{ success: boolean; result?: ParsedImportResult; error?: string }> {
  try {
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.docx')) {
      const arrayBuffer = await file.arrayBuffer();
      const textResult = await mammoth.extractRawText({ arrayBuffer });
      const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
      const parsed = parseTextIntoSongs(textResult.value);
      parsed.html = htmlResult.value;
      return { success: true, result: parsed };
    }

    if (fileName.endsWith('.txt')) {
      const text = await file.text();
      const parsed = parseTextIntoSongs(text);
      return { success: true, result: parsed };
    }

    if (fileName.endsWith('.json')) {
      const text = await file.text();
      const parsed = parseTextIntoSongs(text);
      return { success: true, result: parsed };
    }

    return {
      success: false,
      error: 'దయచేసి DOCX, TXT లేదా JSON ఫైల్‌ను ఎంచుకోండి (.docx, .txt, .json).',
    };
  } catch (err: any) {
    console.error('File import error:', err);
    return {
      success: false,
      error: `ఫైల్ దిగుమతిలో లోపం: ${err.message || 'తెలియని లోపం'}`,
    };
  }
}
