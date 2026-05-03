export type FileType = 'pdf' | 'docx';

export interface ConvertedPage {
  id: string;
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
  fileName: string;
}

export interface ConversionSettings {
  format: 'jpg' | 'png';
  quality: 'low' | 'medium' | 'high';
  pageRange: 'all' | 'specific';
  specificPages: string;
}

export interface DocumentState {
  file: File | null;
  type: FileType | null;
  name: string;
  pages: ConvertedPage[];
  isConverting: boolean;
  progress: number;
}
