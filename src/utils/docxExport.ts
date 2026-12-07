import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  PageOrientation,
} from 'docx';
import { SongSheetDocument, GeneralDocument, SongItem } from '../types';

/**
 * Exports a SongSheetDocument to a Microsoft Word (.docx) file.
 * Formatted with columns/tables, bold red headings, Saaki, Pallavi, and numbered Charanams.
 */
export async function exportSongSheetToDocx(doc: SongSheetDocument): Promise<boolean> {
  try {
    const isLandscape = doc.layout.orientation === 'landscape';
    const numCols = doc.layout.columns || 3;

    // Header paragraph
    const headerParas: Paragraph[] = [];
    if (doc.heading.mainHeading) {
      headerParas.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: doc.heading.mainHeading,
              bold: true,
              size: 28, // 14pt
              color: 'B91C1C',
              font: 'Noto Sans Telugu',
            }),
          ],
          spacing: { after: 120 },
        })
      );
    }

    if (doc.heading.subtitle || doc.heading.churchName) {
      headerParas.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: [doc.heading.subtitle, doc.heading.churchName].filter(Boolean).join(' - '),
              bold: true,
              size: 22,
              color: 'B91C1C',
              font: 'Noto Sans Telugu',
            }),
          ],
          spacing: { after: 200 },
        })
      );
    }

    // Helper to format a single song into DOCX paragraphs
    function formatSongParagraphs(song: SongItem): Paragraph[] {
      const paras: Paragraph[] = [];

      // Category / Title
      const catTitle = [song.category, song.title].filter(Boolean).join(' | ');
      if (catTitle) {
        paras.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: catTitle,
                bold: true,
                size: 22,
                color: 'B91C1C',
                font: 'Noto Sans Telugu',
              }),
            ],
            spacing: { before: 140, after: 80 },
          })
        );
      }

      // Saaki
      if (song.saaki) {
        paras.push(
          new Paragraph({
            children: [
              new TextRun({
                text: 'సాకి : ',
                bold: true,
                size: 20,
                color: '334155',
                font: 'Noto Sans Telugu',
              }),
              new TextRun({
                text: song.saaki,
                size: 20,
                font: 'Noto Sans Telugu',
              }),
            ],
            spacing: { after: 80 },
          })
        );
      }

      // Pallavi
      if (song.pallavi) {
        paras.push(
          new Paragraph({
            children: [
              new TextRun({
                text: 'పల్లవి : ',
                bold: true,
                size: 20,
                color: '0F172A',
                font: 'Noto Sans Telugu',
              }),
              new TextRun({
                text: song.pallavi,
                size: 20,
                font: 'Noto Sans Telugu',
              }),
            ],
            spacing: { after: 80 },
          })
        );
      }

      // Anupallavi
      if (song.anupallavi) {
        paras.push(
          new Paragraph({
            children: [
              new TextRun({
                text: 'అను : ',
                bold: true,
                size: 20,
                color: '0F172A',
                font: 'Noto Sans Telugu',
              }),
              new TextRun({
                text: song.anupallavi,
                size: 20,
                font: 'Noto Sans Telugu',
              }),
            ],
            spacing: { after: 80 },
          })
        );
      }

      // Charanams
      song.charanams.forEach((c) => {
        paras.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `${c.number}. `,
                bold: true,
                size: 20,
                color: '0F172A',
                font: 'Noto Sans Telugu',
              }),
              new TextRun({
                text: c.text,
                size: 20,
                font: 'Noto Sans Telugu',
              }),
            ],
            spacing: { after: 80 },
          })
        );
      });

      return paras;
    }

    // Partition songs across columns
    const columnSongs: SongItem[][] = Array.from({ length: numCols }, () => []);
    doc.songs.forEach((song, idx) => {
      columnSongs[idx % numCols].push(song);
    });

    // Create table for multi-column layout in DOCX
    const tableCells: TableCell[] = columnSongs.map((colSongs) => {
      const cellParas: Paragraph[] = [];
      if (colSongs.length === 0) {
        cellParas.push(new Paragraph({ text: '' }));
      } else {
        colSongs.forEach((song) => {
          cellParas.push(...formatSongParagraphs(song));
        });
      }

      const colWidthPercent = Math.floor(100 / numCols);
      return new TableCell({
        width: { size: colWidthPercent, type: WidthType.PERCENTAGE },
        children: cellParas,
        borders: {
          top: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
          bottom: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
          left: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
          right: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
        },
        margins: { top: 120, bottom: 120, left: 140, right: 140 },
      });
    });

    const layoutTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: tableCells,
        }),
      ],
    });

    const docxFile = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                orientation: isLandscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
              },
              margin: {
                top: 720, // 0.5 inch
                right: 720,
                bottom: 720,
                left: 720,
              },
            },
          },
          children: [...headerParas, layoutTable],
        },
      ],
    });

    const blob = await Packer.toBlob(docxFile);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeTitle = (doc.title || 'church_song_sheet').replace(/[^a-zA-Z0-9_\u0C00-\u0C7F-]/g, '_');
    a.download = `${safeTitle}.docx`;
    a.click();
    URL.revokeObjectURL(url);
    return true;
  } catch (e) {
    console.error('Failed to export DOCX:', e);
    return false;
  }
}

/**
 * Exports a GeneralDocument to DOCX.
 */
export async function exportGeneralDocToDocx(doc: GeneralDocument): Promise<boolean> {
  try {
    const isLandscape = doc.orientation === 'landscape';

    // Strip basic HTML tags into paragraphs
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = doc.contentHtml || '';
    const paragraphsText = tempDiv.innerText.split('\n').filter((line) => line.trim().length > 0);

    const docParas: Paragraph[] = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: doc.title || 'Document',
            bold: true,
            size: 32,
            font: doc.fontFamily || 'Noto Sans Telugu',
          }),
        ],
        spacing: { after: 200 },
      }),
    ];

    paragraphsText.forEach((pText) => {
      docParas.push(
        new Paragraph({
          children: [
            new TextRun({
              text: pText,
              size: 22,
              font: doc.fontFamily || 'Noto Sans Telugu',
            }),
          ],
          spacing: { after: 120 },
        })
      );
    });

    const docxFile = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                orientation: isLandscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
              },
            },
          },
          children: docParas,
        },
      ],
    });

    const blob = await Packer.toBlob(docxFile);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeTitle = (doc.title || 'document').replace(/[^a-zA-Z0-9_\u0C00-\u0C7F-]/g, '_');
    a.download = `${safeTitle}.docx`;
    a.click();
    URL.revokeObjectURL(url);
    return true;
  } catch (err) {
    console.error('General docx export error:', err);
    return false;
  }
}
