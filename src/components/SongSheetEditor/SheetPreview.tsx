import React, { useMemo } from 'react';
import { SongSheetDocument } from '../../types';
import { Language, TRANSLATIONS } from '../../utils/i18n';

interface SheetPreviewProps {
  document: SongSheetDocument;
  zoom: number; // 0.5 to 1.5
  language?: Language;
}

// Atomic unit of printable text that flows into columns
export interface FlowUnit {
  id: string;
  songId: string;
  songNumber: string;
  category: string;
  title: string;
  type: 'category' | 'title' | 'saaki' | 'pallavi' | 'anupallavi' | 'charanam';
  text: string;
  charanamNumber?: number;
  estimatedHeight: number;
  isFirstUnitOfSong?: boolean;
}

export const SheetPreview: React.FC<SheetPreviewProps> = ({
  document: doc,
  zoom,
  language = 'te',
}) => {
  const t = TRANSLATIONS[language];
  const { heading, songs, layout } = doc;
  const numColumns = layout.columns || 3;
  const isLandscape = layout.orientation === 'landscape';

  // Base font size and line height
  const baseSize = layout.baseFontSize || 10.5;
  const lineHeight = layout.lineHeight || 1.25;
  const spaceStr = ' '.repeat(layout.numberSpace || 2);

  // Exact pixel height calculation for text in ~340px column
  // At 10.5pt (14px) with lineHeight 1.25, line height is ~17.5px.
  // In 340px width box, ~46-50 Telugu characters fit before soft wrapping.
  const calcTextHeight = (text: string): number => {
    if (!text) return 0;
    const lines = text.split('\n');
    let totalLines = 0;
    for (const line of lines) {
      const chars = line.trim().length;
      totalLines += Math.max(1, Math.ceil(chars / 48));
    }
    const linePx = baseSize * 1.33 * lineHeight;
    return totalLines * linePx + 3;
  };

  // Header box height in Box 1 (Page 1 Column 1)
  const headerHeight = useMemo(() => {
    if (heading.headerPosition !== 'col1_box' || !heading.mainHeading) return 0;
    let h = 20; // padding (16px) + borders (3px) + margin (4px)
    // Main heading wrap (at 12-14pt bold in 320px inner width, ~30 chars per line)
    const mainLines = Math.max(1, Math.ceil(heading.mainHeading.length / 30));
    h += mainLines * ((heading.fontSize || 12.5) * 1.3);
    // Subtitle / church name wrap
    const subText = heading.subtitle || heading.churchName;
    if (subText) {
      const subLines = Math.max(1, Math.ceil(subText.length / 38));
      h += subLines * (((heading.fontSize || 12.5) - 3) * 1.25);
    }
    return h;
  }, [heading]);

  // Convert all songs into discrete flowing units
  // Stanzas (Pallavi, Charanams, Saaki) stay whole and intact!
  const flowUnits = useMemo<FlowUnit[]>(() => {
    const units: FlowUnit[] = [];

    songs.forEach((song, sIdx) => {
      let isFirst = true;
      const songNum = song.songNumber || `${sIdx + 1}`;

      // 1. Category & Title Unit
      if (song.category || song.title) {
        let h = 4;
        if (song.category) h += (baseSize + 1) * 1.3 + 4;
        if (song.title && song.title !== song.category) h += baseSize * 1.3 + 4;

        units.push({
          id: `${song.id}_header`,
          songId: song.id,
          songNumber: songNum,
          category: song.category,
          title: song.title,
          type: 'category',
          text: song.category,
          estimatedHeight: h,
          isFirstUnitOfSong: isFirst,
        });
        isFirst = false;
      }

      // 2. Saaki
      if (song.saaki && song.saaki.trim()) {
        units.push({
          id: `${song.id}_saaki`,
          songId: song.id,
          songNumber: songNum,
          category: song.category,
          title: song.title,
          type: 'saaki',
          text: song.saaki,
          estimatedHeight: calcTextHeight(song.saaki) + 4,
          isFirstUnitOfSong: isFirst,
        });
        isFirst = false;
      }

      // 3. Pallavi
      if (song.pallavi && song.pallavi.trim()) {
        units.push({
          id: `${song.id}_pallavi`,
          songId: song.id,
          songNumber: songNum,
          category: song.category,
          title: song.title,
          type: 'pallavi',
          text: song.pallavi,
          estimatedHeight: calcTextHeight(song.pallavi) + 6,
          isFirstUnitOfSong: isFirst,
        });
        isFirst = false;
      }

      // 4. Anupallavi
      if (song.anupallavi && song.anupallavi.trim()) {
        units.push({
          id: `${song.id}_anupallavi`,
          songId: song.id,
          songNumber: songNum,
          category: song.category,
          title: song.title,
          type: 'anupallavi',
          text: song.anupallavi,
          estimatedHeight: calcTextHeight(song.anupallavi) + 4,
          isFirstUnitOfSong: isFirst,
        });
        isFirst = false;
      }

      // 5. Individual Charanams (Whole and Complete)
      if (song.charanams && song.charanams.length > 0) {
        song.charanams.forEach((c) => {
          if (c.text && c.text.trim()) {
            units.push({
              id: `${song.id}_c_${c.id || c.number}`,
              songId: song.id,
              songNumber: songNum,
              category: song.category,
              title: song.title,
              type: 'charanam',
              text: c.text,
              charanamNumber: c.number,
              estimatedHeight: calcTextHeight(c.text) + 4,
              isFirstUnitOfSong: isFirst,
            });
            isFirst = false;
          }
        });
      }

      // Add spacer between songs
      if (units.length > 0) {
        units[units.length - 1].estimatedHeight += layout.songSpacing || 8;
      }
    });

    return units;
  }, [songs, baseSize, lineHeight, layout.songSpacing]);

  // A4 Landscape inner box height:
  // 794px - 16px page padding - 16px column padding - 2px borders = 760px.
  // Standard capacity fills up to 755px (utilizing the full height of the A4 paper):
  const standardColCapacity = 755;
  // Box 1 capacity subtracts the boxed header:
  const col1Capacity = Math.max(540, standardColCapacity - headerHeight - 4);

  // Dynamic Multi-Box Auto-Flow Engine:
  // 1. Box 1 fills with songs/stanzas all the way down to the bottom (~700px).
  // 2. Only when Box 1 cannot fit the next complete stanza, it enters Box 2 on the right!
  // 3. Box 2 fills with songs/stanzas all the way down to the bottom (~755px).
  // 4. Only when Box 2 cannot fit the next stanza, it enters Box 3 (Right Box)!
  // 5. Only when Box 3 is fully filled, it advances to Next Page, Box 1 (Page 2 Front & Back)!
  // 6. Page 2 Box 1 fills -> enters Page 2 Box 2 -> enters Page 2 Box 3!
  const columnUnits = useMemo<FlowUnit[][]>(() => {
    const cols: FlowUnit[][] = [];
    let currentColIdx = 0;
    let currentHeight = 0;

    const getCapacity = (colIdx: number) => {
      return colIdx === 0 ? col1Capacity : standardColCapacity;
    };

    cols.push([]);

    flowUnits.forEach((unit) => {
      const capacity = getCapacity(currentColIdx);

      // Do not leave an orphan song category header alone at the very bottom (needs at least ~50px)
      const isSongHeader = unit.type === 'category';
      const cannotFitHeader = isSongHeader && currentHeight + 50 > capacity && currentHeight > 0;

      // Check if current column box is full
      const isBoxFull = currentHeight + unit.estimatedHeight > capacity && currentHeight > 0;

      if (isBoxFull || cannotFitHeader) {
        // Move to the next box (side box on the right, or next page box 1)!
        currentColIdx++;
        currentHeight = 0;
        cols.push([]);
      }

      cols[currentColIdx].push(unit);
      currentHeight += unit.estimatedHeight;
    });

    // Ensure we have at least the minimum columns matching the pageTarget
    const targetPages =
      layout.pageTarget === '1' ? 1 : layout.pageTarget === '2' ? 2 : layout.pageTarget === '3' ? 3 : 2;
    const minCols = targetPages * numColumns;
    while (cols.length < minCols) {
      cols.push([]);
    }

    return cols;
  }, [flowUnits, col1Capacity, standardColCapacity, layout.pageTarget, numColumns]);

  // Calculate actual total pages based on columns used
  const totalPages = useMemo(() => {
    const usedCols = columnUnits.filter((c) => c.length > 0).length;
    const computedPages = Math.ceil(usedCols / numColumns);
    if (layout.pageTarget === '1') return 1;
    if (layout.pageTarget === '2') return Math.max(2, computedPages);
    if (layout.pageTarget === '3') return Math.max(3, computedPages);
    return Math.max(1, computedPages);
  }, [columnUnits, numColumns, layout.pageTarget]);

  const fontClass =
    layout.fontFamily === 'Ramabhadra'
      ? 'font-ramabhadra'
      : layout.fontFamily === 'Mandali'
      ? 'font-mandali'
      : 'font-noto';

  // Render a flowing unit inside a column box
  const renderFlowUnit = (unit: FlowUnit, uIdx: number) => {
    switch (unit.type) {
      case 'category':
        return (
          <div key={unit.id || uIdx} className="text-center font-noto tracking-wide pt-1 pb-1">
            {unit.category && (
              <div
                className="font-bold"
                style={{
                  color: layout.categoryColor || '#b91c1c',
                  fontSize: `${baseSize + 1}pt`,
                  marginBottom: '1px',
                }}
              >
                {unit.category}
              </div>
            )}
            {unit.title && unit.title !== unit.category && (
              <div
                className={`font-semibold text-slate-800 ${
                  layout.showSongTitleUnderline ? 'underline' : ''
                }`}
                style={{
                  fontSize: `${baseSize}pt`,
                  fontWeight: layout.showSongTitleBold ? 700 : 500,
                }}
              >
                {unit.title}
              </div>
            )}
          </div>
        );

      case 'saaki':
        return (
          <div
            key={unit.id || uIdx}
            className="text-left font-noto mb-1"
            style={{ fontSize: `${baseSize}pt`, lineHeight }}
          >
            <span className="font-bold text-slate-800">
              {language === 'en' ? 'Saaki : ' : 'సాకి : '}
            </span>
            <span className="whitespace-pre-line">{unit.text}</span>
          </div>
        );

      case 'pallavi':
        return (
          <div
            key={unit.id || uIdx}
            className="text-left font-noto mb-1.5"
            style={{ fontSize: `${baseSize}pt`, lineHeight }}
          >
            <span className="font-bold text-slate-900">
              {language === 'en' ? 'Pallavi : ' : 'పల్లవి : '}
            </span>
            <span className="whitespace-pre-line">{unit.text}</span>
          </div>
        );

      case 'anupallavi':
        return (
          <div
            key={unit.id || uIdx}
            className="text-left font-noto mb-1.5"
            style={{ fontSize: `${baseSize}pt`, lineHeight }}
          >
            <span className="font-bold text-slate-900">
              {language === 'en' ? 'Anu : ' : 'అను : '}
            </span>
            <span className="whitespace-pre-line">{unit.text}</span>
          </div>
        );

      case 'charanam':
        return (
          <div
            key={unit.id || uIdx}
            className="flex items-start text-left mb-1 font-noto"
            style={{ fontSize: `${baseSize}pt`, lineHeight }}
          >
            <span
              className="font-bold text-slate-900 shrink-0 select-none"
              style={{ minWidth: '18px' }}
            >
              {unit.charanamNumber}.{spaceStr}
            </span>
            <span className="whitespace-pre-line flex-1">{unit.text}</span>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 flex flex-col items-center">
      {Array.from({ length: totalPages }).map((_, pageIdx) => {
        const isFrontSide = pageIdx === 0;
        const pageLabel =
          totalPages === 2
            ? isFrontSide
              ? t.page1Label
              : t.page2Label
            : `${t.pageOf} ${pageIdx + 1} of ${totalPages}`;

        const pageColOffset = pageIdx * numColumns;

        return (
          <div key={pageIdx} className="flex flex-col items-center">
            {/* Page Header Indicator */}
            <div className="no-print flex items-center justify-between w-full max-w-[1122px] px-2 mb-2 text-xs font-semibold text-slate-500">
              <span className="bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded text-[11px] font-bold">
                {pageLabel}
              </span>
              <span>A4 Landscape · 297mm × 210mm</span>
            </div>

            {/* The Actual A4 Page Container - Exactly 794px Height */}
            <div
              className={`a4-page ${
                isLandscape ? 'a4-landscape-page' : 'a4-portrait-page'
              } shadow-lg border border-slate-300 relative transition-transform origin-top flex flex-col`}
              style={{
                width: isLandscape ? '1122px' : '794px',
                height: isLandscape ? '794px' : '1122px',
                minHeight: isLandscape ? '794px' : '1122px',
                maxHeight: isLandscape ? '794px' : '1122px',
                transform: `scale(${zoom})`,
                marginBottom: zoom < 1 ? `-${(isLandscape ? 794 : 1122) * (1 - zoom)}px` : '0px',
                padding: `${layout.pageMargin || 8}px`,
                fontFamily: fontClass,
                boxSizing: 'border-box',
              }}
            >
              {/* Optional Top Banner Header (if not col1_box) */}
              {isFrontSide && heading.headerPosition === 'top_banner' && heading.mainHeading && (
                <div
                  className="mb-2 text-center shrink-0"
                  style={{
                    border: heading.showBorder
                      ? `2px ${heading.borderStyle || 'solid'} ${heading.borderColor || '#000'}`
                      : 'none',
                    padding: '4px 8px',
                  }}
                >
                  <h1
                    className="font-bold font-noto tracking-wide"
                    style={{
                      fontSize: `${heading.fontSize || 14}pt`,
                      color: heading.textColor || '#b91c1c',
                      textDecoration: heading.isUnderline ? 'underline' : 'none',
                    }}
                  >
                    {heading.mainHeading}
                  </h1>
                  {heading.subtitle && (
                    <p
                      className="font-semibold text-slate-700 font-noto"
                      style={{ fontSize: `${(heading.fontSize || 14) - 3}pt` }}
                    >
                      {heading.subtitle}
                    </p>
                  )}
                </div>
              )}

              {/* Columns Grid - Stretches Full Height of A4 Page */}
              <div
                className="grid flex-1 w-full"
                style={{
                  gridTemplateColumns: `repeat(${numColumns}, minmax(0, 1fr))`,
                  gap: `${layout.columnGap || 10}px`,
                  height: '100%',
                  minHeight: 0,
                }}
              >
                {Array.from({ length: numColumns }).map((_, cIdx) => {
                  const globalColIdx = pageColOffset + cIdx;
                  const unitsInThisCol = columnUnits[globalColIdx] || [];
                  const isCol1Front = isFrontSide && cIdx === 0;

                  return (
                    <div
                      key={cIdx}
                      className="flex flex-col bg-white relative p-2 overflow-hidden"
                      style={{
                        height: '100%',
                        border: layout.columnBorder
                          ? `${layout.borderWidth || 1}px solid ${layout.borderColor || '#000000'}`
                          : 'none',
                      }}
                    >
                      {/* Boxed Header in Column 1 (Exact match to User's PDF!) */}
                      {isCol1Front && heading.headerPosition === 'col1_box' && heading.mainHeading && (
                        <div
                          className="mb-1.5 p-1.5 text-center shrink-0"
                          style={{
                            border: heading.showBorder
                              ? `1.5px ${heading.borderStyle || 'solid'} ${
                                  heading.borderColor || '#000000'
                                }`
                              : 'none',
                          }}
                        >
                          <h1
                            className="font-bold font-noto leading-tight"
                            style={{
                              fontSize: `${heading.fontSize || 12.5}pt`,
                              color: heading.textColor || '#b91c1c',
                              textDecoration: heading.isUnderline ? 'underline' : 'none',
                            }}
                          >
                            {heading.mainHeading}
                          </h1>
                          {(heading.subtitle || heading.churchName) && (
                            <p
                              className="font-bold text-red-700 font-noto mt-0.5 leading-snug"
                              style={{ fontSize: `${Math.max(9, (heading.fontSize || 12.5) - 3)}pt` }}
                            >
                              {[heading.subtitle, heading.churchName]
                                .filter(Boolean)
                                .filter((item, idx, arr) => arr.indexOf(item) === idx)
                                .join(' ')}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Content Units Flowed into this Column Box */}
                      <div className="flex-1 overflow-hidden flex flex-col justify-start">
                        {unitsInThisCol.map((unit, idx) => renderFlowUnit(unit, idx))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
