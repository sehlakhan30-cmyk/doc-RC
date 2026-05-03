import { useState, useCallback } from 'react';
import * as pdfjs from 'pdfjs-dist';
import mammoth from 'mammoth';
import html2canvas from 'html2canvas';
import { ConvertedPage, FileType, ConversionSettings } from '../types';

// PDF.js worker setup
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

export function useDocumentConverter() {
  const [progress, setProgress] = useState(0);
  const [isConverting, setIsConverting] = useState(false);

  const convertPdf = useCallback(async (file: File, settings: ConversionSettings): Promise<ConvertedPage[]> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    const pages: ConvertedPage[] = [];

    const scaleMap = { low: 1.0, medium: 2.0, high: 3.0 };
    const scale = scaleMap[settings.quality];

    for (let i = 1; i <= pdf.numPages; i++) {
      setProgress(Math.round((i / pdf.numPages) * 100));
      
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      if (!context) continue;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await (page as any).render({ 
        canvasContext: context, 
        viewport: viewport 
      }).promise;
      
      const format = settings.format === 'jpg' ? 'image/jpeg' : 'image/png';
      const quality = settings.quality === 'high' ? 0.95 : 0.8;
      const dataUrl = canvas.toDataURL(format, quality);
      
      // Convert to blob for ZIP
      const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), format, quality));

      pages.push({
        id: crypto.randomUUID(),
        pageNumber: i,
        dataUrl,
        blob,
        fileName: `page_${i}.${settings.format}`
      });
    }

    return pages;
  }, []);

  const convertDocx = useCallback(async (file: File, settings: ConversionSettings): Promise<ConvertedPage[]> => {
    const arrayBuffer = await file.arrayBuffer();
    const { value: html } = await mammoth.convertToHtml({ arrayBuffer });
    
    // Create a container to render the HTML
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '800px'; // Standard A4-ish width
    container.style.padding = '40px';
    container.style.backgroundColor = 'white';
    container.classList.add('markdown-body'); // Optional styling class
    container.innerHTML = html;
    document.body.appendChild(container);

    // DOCX usually doesn't have "pages" in Mammoth (it's just a flow).
    // We'll treat the whole thing as one page or chunk it. 
    // For simplicity, we capture the whole document as one high-res image.
    // If it's too long, we might need to split it, but capturing the whole flow is a common "Doc2Image" behavior for Word.
    
    setIsConverting(true);
    setProgress(50);

    const canvas = await html2canvas(container, {
      scale: settings.quality === 'high' ? 3 : 2,
      useCORS: true,
      logging: false,
    });

    document.body.removeChild(container);

    const format = settings.format === 'jpg' ? 'image/jpeg' : 'image/png';
    const quality = settings.quality === 'high' ? 0.95 : 0.8;
    const dataUrl = canvas.toDataURL(format, quality);
    const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), format, quality));

    setProgress(100);

    return [{
      id: crypto.randomUUID(),
      pageNumber: 1,
      dataUrl,
      blob,
      fileName: `document.${settings.format}`
    }];
  }, []);

  const convert = async (file: File, type: FileType, settings: ConversionSettings): Promise<ConvertedPage[]> => {
    setIsConverting(true);
    setProgress(0);
    try {
      if (type === 'pdf') {
        return await convertPdf(file, settings);
      } else {
        return await convertDocx(file, settings);
      }
    } finally {
      setIsConverting(false);
      setProgress(100);
    }
  };

  return { convert, progress, isConverting };
}
