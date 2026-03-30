import * as XLSX from 'xlsx';
// @ts-ignore
import mammoth from 'mammoth';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import JSZip from 'jszip';

export type FileStatus = 'pending' | 'processing' | 'completed' | 'error';
export type FileType = 'excel' | 'word' | 'csv' | 'unknown';

export interface FileRecord {
  id: string;
  file: File;
  name: string;
  size: number;
  type: FileType;
  status: FileStatus;
  progress: number;
  error?: string;
  blob?: Blob;
}

export const getFileType = (fileName: string): FileType => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext === 'xlsx' || ext === 'xlsm' || ext === 'xlsb' || ext === 'xls') return 'excel';
  if (ext === 'docx') return 'word';
  if (ext === 'csv') return 'csv';
  return 'unknown';
};

export const convertToHtml = async (fileRecord: FileRecord): Promise<string> => {
  const arrayBuffer = await fileRecord.file.arrayBuffer();

  if (fileRecord.type === 'excel' || fileRecord.type === 'csv') {
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    let fullHtml = '';
    
    // 全てのシートをHTMLに変換して結合
    workbook.SheetNames.forEach((sheetName) => {
      const sheet = workbook.Sheets[sheetName];
      const html = XLSX.utils.sheet_to_html(sheet, {
        header: `<h3>Sheet: ${sheetName}</h3>`,
        footer: '<hr/>',
      });
      fullHtml += html;
    });
    
    return `<div class="excel-content">${fullHtml}</div>`;
  } else if (fileRecord.type === 'word') {
    const result = await mammoth.convertToHtml({ arrayBuffer });
    return `<div class="word-content">${result.value}</div>`;
  }
  
  throw new Error('Unsupported file type');
};

export const convertToPdf = async (html: string, fileName: string): Promise<Blob> => {
  const element = document.createElement('div');
  element.innerHTML = html;
  element.className = 'pdf-render-container';
  
  // スタイル調整
  element.style.padding = '20px';
  element.style.fontSize = '12px';
  
  const options = {
    margin: 10,
    filename: fileName.replace(/\.[^/.]+$/, "") + ".pdf",
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  return await (html2pdf() as any).from(element).set(options).outputPdf('blob');
};

export const createZipAndDownload = async (files: FileRecord[]) => {
  const zip = new JSZip();
  const completedFiles = files.filter(f => f.status === 'completed' && f.blob);

  if (completedFiles.length === 0) return;

  completedFiles.forEach((f) => {
    const fileName = f.name.replace(/\.[^/.]+$/, "") + ".pdf";
    zip.file(fileName, f.blob!);
  });

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const link = document.createElement('a');
  link.href = url;
  link.download = `converted_pdfs_${new Date().getTime()}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
