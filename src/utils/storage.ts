import {
  AppDocument,
  SongSheetDocument,
  GeneralDocument,
  SavedSong,
  ReusableHeading,
  UserProfile,
  AppSettings,
  DocumentVersion,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_SETTINGS,
  DEFAULT_CATEGORIES,
  INITIAL_SAVED_SONGS,
  INITIAL_HEADINGS,
  INITIAL_SONG_SHEETS,
} from './seedData';

const KEYS = {
  DOCUMENTS: 'js_songmaker_documents_v2',
  SAVED_SONGS: 'js_songmaker_songs_v2',
  HEADINGS: 'js_songmaker_headings_v2',
  CATEGORIES: 'js_songmaker_categories_v2',
  USERS: 'js_songmaker_users_v2',
  CURRENT_USER: 'js_songmaker_current_user_v2',
  SETTINGS: 'js_songmaker_settings_v2',
  VERSIONS: 'js_songmaker_versions_v2',
};

// Safe JSON get/set
function getStoredItem<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Storage read error for key:', key, e);
    return defaultValue;
  }
}

function setStoredItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage write error for key:', key, e);
  }
}

// Initialize seed data if first time
export function initializeStorage(): void {
  if (!localStorage.getItem(KEYS.DOCUMENTS)) {
    setStoredItem(KEYS.DOCUMENTS, INITIAL_SONG_SHEETS);
  }
  if (!localStorage.getItem(KEYS.SAVED_SONGS)) {
    setStoredItem(KEYS.SAVED_SONGS, INITIAL_SAVED_SONGS);
  }
  if (!localStorage.getItem(KEYS.HEADINGS)) {
    setStoredItem(KEYS.HEADINGS, INITIAL_HEADINGS);
  }
  if (!localStorage.getItem(KEYS.CATEGORIES)) {
    setStoredItem(KEYS.CATEGORIES, DEFAULT_CATEGORIES);
  }
  if (!localStorage.getItem(KEYS.USERS)) {
    setStoredItem(KEYS.USERS, INITIAL_USERS);
  }
  if (!localStorage.getItem(KEYS.CURRENT_USER)) {
    setStoredItem(KEYS.CURRENT_USER, INITIAL_USERS[0]);
  }
  if (!localStorage.getItem(KEYS.SETTINGS)) {
    setStoredItem(KEYS.SETTINGS, INITIAL_SETTINGS);
  }
}

// Current User & Auth
export function getCurrentUser(): UserProfile {
  return getStoredItem<UserProfile>(KEYS.CURRENT_USER, INITIAL_USERS[0]);
}

export function setCurrentUser(user: UserProfile): void {
  setStoredItem(KEYS.CURRENT_USER, user);
}

export function getAllUsers(): UserProfile[] {
  return getStoredItem<UserProfile[]>(KEYS.USERS, INITIAL_USERS);
}

export function saveUser(user: UserProfile): void {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx >= 0) {
    users[idx] = user;
  } else {
    users.push(user);
  }
  setStoredItem(KEYS.USERS, users);
  const current = getCurrentUser();
  if (current.id === user.id) {
    setCurrentUser(user);
  }
}

export function deleteUser(userId: string): void {
  const users = getAllUsers().filter((u) => u.id !== userId);
  setStoredItem(KEYS.USERS, users);
}

// Settings
export function getAppSettings(): AppSettings {
  return getStoredItem<AppSettings>(KEYS.SETTINGS, INITIAL_SETTINGS);
}

export function saveAppSettings(settings: AppSettings): void {
  setStoredItem(KEYS.SETTINGS, settings);
}

// Documents CRUD
export function getAllDocuments(): AppDocument[] {
  return getStoredItem<AppDocument[]>(KEYS.DOCUMENTS, INITIAL_SONG_SHEETS);
}

export function getDocumentById(id: string): AppDocument | null {
  const docs = getAllDocuments();
  return docs.find((d) => d.id === id) || null;
}

export function saveDocument(doc: AppDocument): void {
  const docs = getAllDocuments();
  const now = new Date().toISOString();
  doc.updatedAt = now;
  if (!doc.createdAt) doc.createdAt = now;

  const idx = docs.findIndex((d) => d.id === doc.id);
  if (idx >= 0) {
    docs[idx] = doc;
  } else {
    docs.unshift(doc);
  }
  setStoredItem(KEYS.DOCUMENTS, docs);

  // Auto-record version snapshot
  recordVersion(doc);
}

export function deleteDocument(id: string): void {
  const docs = getAllDocuments().filter((d) => d.id !== id);
  setStoredItem(KEYS.DOCUMENTS, docs);
}

export function duplicateDocument(id: string): AppDocument | null {
  const original = getDocumentById(id);
  if (!original) return null;
  const now = new Date().toISOString();
  const copy: AppDocument = {
    ...JSON.parse(JSON.stringify(original)),
    id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title: `${original.title} (కాపీ)`,
    createdAt: now,
    updatedAt: now,
  };
  saveDocument(copy);
  return copy;
}

// Versions history
export function recordVersion(doc: AppDocument): void {
  try {
    const versions = getStoredItem<DocumentVersion[]>(KEYS.VERSIONS, []);
    const newVersion: DocumentVersion = {
      id: `ver_${Date.now()}`,
      docId: doc.id,
      timestamp: new Date().toISOString(),
      title: doc.title,
      snapshot: JSON.parse(JSON.stringify(doc)),
    };
    // Keep max 20 versions per document
    const filtered = versions.filter((v) => v.docId === doc.id).slice(0, 19);
    const otherDocsVersions = versions.filter((v) => v.docId !== doc.id);
    setStoredItem(KEYS.VERSIONS, [newVersion, ...filtered, ...otherDocsVersions]);
  } catch (e) {
    console.error('Failed to record version snapshot:', e);
  }
}

export function getDocumentVersions(docId: string): DocumentVersion[] {
  const versions = getStoredItem<DocumentVersion[]>(KEYS.VERSIONS, []);
  return versions.filter((v) => v.docId === docId);
}

// Saved Songs Library
export function getAllSavedSongs(): SavedSong[] {
  return getStoredItem<SavedSong[]>(KEYS.SAVED_SONGS, INITIAL_SAVED_SONGS);
}

export function saveSongToLibrary(song: SavedSong): void {
  const songs = getAllSavedSongs();
  const now = new Date().toISOString();
  song.updatedAt = now;
  if (!song.createdAt) song.createdAt = now;

  const idx = songs.findIndex((s) => s.id === song.id);
  if (idx >= 0) {
    songs[idx] = song;
  } else {
    songs.unshift(song);
  }
  setStoredItem(KEYS.SAVED_SONGS, songs);
}

export function deleteSavedSong(id: string): void {
  const songs = getAllSavedSongs().filter((s) => s.id !== id);
  setStoredItem(KEYS.SAVED_SONGS, songs);
}

export function toggleFavoriteSong(id: string): void {
  const songs = getAllSavedSongs();
  const song = songs.find((s) => s.id === id);
  if (song) {
    song.isFavorite = !song.isFavorite;
    song.updatedAt = new Date().toISOString();
    setStoredItem(KEYS.SAVED_SONGS, songs);
  }
}

// Reusable Headings Library
export function getAllHeadings(): ReusableHeading[] {
  return getStoredItem<ReusableHeading[]>(KEYS.HEADINGS, INITIAL_HEADINGS);
}

export function saveHeadingToLibrary(heading: ReusableHeading): void {
  const list = getAllHeadings();
  const idx = list.findIndex((h) => h.id === heading.id);
  if (idx >= 0) {
    list[idx] = heading;
  } else {
    list.push(heading);
  }
  setStoredItem(KEYS.HEADINGS, list);
}

export function deleteHeadingFromLibrary(id: string): void {
  const list = getAllHeadings().filter((h) => h.id !== id);
  setStoredItem(KEYS.HEADINGS, list);
}

// Categories
export function getAllCategories(): string[] {
  return getStoredItem<string[]>(KEYS.CATEGORIES, DEFAULT_CATEGORIES);
}

export function addCategory(category: string): void {
  const clean = category.trim();
  if (!clean) return;
  const list = getAllCategories();
  if (!list.includes(clean)) {
    list.push(clean);
    setStoredItem(KEYS.CATEGORIES, list);
  }
}

export function deleteCategory(category: string): void {
  const list = getAllCategories().filter((c) => c !== category);
  setStoredItem(KEYS.CATEGORIES, list);
}

// System Backup and Restore
export function exportEntireDatabaseJson(): string {
  const payload = {
    version: '2.0',
    exportedAt: new Date().toISOString(),
    documents: getAllDocuments(),
    songs: getAllSavedSongs(),
    headings: getAllHeadings(),
    categories: getAllCategories(),
    settings: getAppSettings(),
    users: getAllUsers(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importEntireDatabaseJson(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (data.documents) setStoredItem(KEYS.DOCUMENTS, data.documents);
    if (data.songs) setStoredItem(KEYS.SAVED_SONGS, data.songs);
    if (data.headings) setStoredItem(KEYS.HEADINGS, data.headings);
    if (data.categories) setStoredItem(KEYS.CATEGORIES, data.categories);
    if (data.settings) setStoredItem(KEYS.SETTINGS, data.settings);
    if (data.users) setStoredItem(KEYS.USERS, data.users);
    return true;
  } catch (e) {
    console.error('Failed to import database JSON:', e);
    return false;
  }
}
