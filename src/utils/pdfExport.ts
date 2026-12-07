import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface PdfExportOptions {
  fileName: string;
  orientation?: 'landscape' | 'portrait';
  paperSize?: 'a4' | 'legal' | 'letter';
}

/**
 * Exports DOM elements matching the page selector to a high-quality multi-page PDF.
 * Each .a4-page container is captured at 2x scale and placed onto its own A4 PDF page.
 */
export async function exportElementToPdf(
  pageContainerClassOrId: string,
  options: PdfExportOptions
): Promise<boolean> {
  try {
    const orientation = options.orientation || 'landscape';
    const isLandscape = orientation === 'landscape';

    // A4 dimensions in mm: 297 x 210 for landscape, 210 x 297 for portrait
    const pdfWidth = isLandscape ? 297 : 210;
    const pdfHeight = isLandscape ? 210 : 297;

    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pages = Array.from(document.querySelectorAll<HTMLElement>(pageContainerClassOrId));
    if (pages.length === 0) {
      console.error('No page elements found for export with selector:', pageContainerClassOrId);
      return false;
    }

    for (let i = 0; i < pages.length; i++) {
      const pageEl = pages[i];

      // Temporarily ensure high resolution rendering
      const canvas = await html2canvas(pageEl, {
        scale: 2, // high DPI for crystal-clear Telugu text
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: pageEl.scrollWidth,
        windowHeight: pageEl.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);

      if (i > 0) {
        pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
      }

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    }

    const safeName = (options.fileName || 'church_song_sheet').replace(/[^a-zA-Z0-9_\u0C00-\u0C7F-]/g, '_');
    pdf.save(`${safeName}.pdf`);
    return true;
  } catch (error) {
    console.error('PDF generation error:', error);
    return false;
  }
}

/**
 * Downloads a single page element as a PNG image.
 */
export async function exportElementToPng(
  element: HTMLElement,
  fileName: string
): Promise<boolean> {
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    });
    const link = document.createElement('a');
    link.download = `${fileName || 'song_sheet'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    return true;
  } catch (err) {
    console.error('PNG export error:', err);
    return false;
  }
}
