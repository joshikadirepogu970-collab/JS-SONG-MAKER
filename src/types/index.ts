export type DocumentType = 'song_sheet' | 'general_doc';

export interface Charanam {
  id: string;
  number: number;
  text: string;
}

export interface SongItem {
  id: string;
  songNumber: string; // e.g. "గీతం 1", "Song 1"
  category: string; // e.g. "ప్రవేశ గీతం"
  title: string; // e.g. "సరిగమలా సరిగమలా..."
  saaki?: string; // సాకి (Prelude / Intro chant)
  pallavi: string; // Pallavi lyrics
  anupallavi?: string; // అనుపల్లవి
  charanams: Charanam[]; // Charanams with Arabic numbers
  manualPageBreakBefore?: boolean;
}

export interface HeadingConfig {
  mainHeading: string;
  subtitle: string;
  date: string;
  churchName: string;
  festivalName: string;
  fontSize: number; // in pt/px
  isBold: boolean;
  isUnderline: boolean;
  alignment: 'left' | 'center' | 'right';
  textColor: string;
  categoryColor: string; // e.g. '#b91c1c' for red song category titles
  showBorder: boolean;
  borderStyle: 'solid' | 'double' | 'dashed' | 'none';
  borderColor: string;
  headerPosition: 'col1_box' | 'top_banner'; // col1_box matches the image screenshot!
}

export type PageTarget = 'auto' | '1' | '2' | '3';
export type PageOrientation = 'landscape' | 'portrait';
export type PaperSize = 'a4' | 'legal' | 'letter';

export interface SheetLayoutConfig {
  orientation: PageOrientation;
  paperSize: PaperSize;
  columns: number; // 1, 2, 3, 4 (3 is standard church landscape)
  fontFamily: string; // 'Noto Sans Telugu' | 'Ramabhadra' | 'Mandali' | 'Plus Jakarta Sans'
  baseFontSize: number; // e.g. 11 or 12
  lineHeight: number; // e.g. 1.25 or 1.35
  songSpacing: number; // spacing between songs in px
  numberSpace: number; // space after Arabic number (1., 2.) in spaces or px
  columnGap: number; // px gap between columns
  pageMargin: number; // px margin around page
  columnBorder: boolean; // bordered rectangular columns as in church sheets!
  borderWidth: number; // border thickness around song or columns
  borderColor: string;
  categoryColor: string; // red category header color (#b91c1c)
  showSongTitleUnderline: boolean;
  showSongTitleBold: boolean;
  showCategoryBadge: boolean;
  pageTarget: PageTarget; // '1' page, '2' pages (front & back), etc.
  twoSidedPrint: boolean;
}

export interface SongSheetDocument {
  id: string;
  title: string;
  type: 'song_sheet';
  heading: HeadingConfig;
  songs: SongItem[];
  layout: SheetLayoutConfig;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  isTemplate?: boolean;
}

export interface GeneralDocument {
  id: string;
  title: string;
  type: 'general_doc';
  contentHtml: string;
  paperSize: PaperSize;
  orientation: PageOrientation;
  pageMargin: number;
  headerText: string;
  footerText: string;
  showPageNumbers: boolean;
  fontFamily: string;
  fontSize: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export type AppDocument = SongSheetDocument | GeneralDocument;

export interface SavedSong {
  id: string;
  title: string;
  category: string;
  pallavi: string;
  charanams: { number: number; text: string }[];
  isFavorite: boolean;
  songNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReusableHeading {
  id: string;
  name: string;
  heading: HeadingConfig;
  isDefault?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'choir_master' | 'editor' | 'member';
  churchName: string;
}

export interface AppSettings {
  defaultChurchName: string;
  defaultFontFamily: string;
  defaultOrientation: PageOrientation;
  defaultColumns: number;
  defaultNumberSpacing: number;
  autoSaveIntervalSec: number;
  theme: 'light' | 'dark';
  language?: 'te' | 'en';
}

export interface DocumentVersion {
  id: string;
  docId: string;
  timestamp: string;
  title: string;
  snapshot: AppDocument;
}
