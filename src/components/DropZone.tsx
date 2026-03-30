import React, { useCallback, useState } from 'react';
import { Upload, FileUp } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DropZoneProps {
  onFilesDropped: (files: FileList) => void;
  isProcessing: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesDropped, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isProcessing) setIsDragging(true);
  }, [isProcessing]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesDropped(e.dataTransfer.files);
    }
  }, [onFilesDropped, isProcessing]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesDropped(e.target.files);
    }
  }, [onFilesDropped]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative group cursor-pointer transition-all duration-300",
        "border-2 border-dashed rounded-3xl p-12 text-center",
        isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-slate-300 dark:border-slate-700 hover:border-primary/50",
        isProcessing && "opacity-50 cursor-not-allowed"
      )}
    >
      <input
        type="file"
        multiple
        accept=".xlsx,.xlsm,.xlsb,.csv,.docx"
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        disabled={isProcessing}
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className={cn(
          "w-20 h-20 rounded-2xl flex items-center justify-center transition-transform duration-500",
          isDragging ? "bg-primary text-white rotate-6" : "bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:text-primary group-hover:scale-110"
        )}>
          {isDragging ? <FileUp size={40} /> : <Upload size={40} />}
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 italic">
            {isDragging ? "ここへドロップ！" : "ファイルをドラッグ＆ドロップ"}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Excel (.xlsx, .xlsm, .csv) と Word (.docx) に対応。<br />
            ブラウザ内で安全に PDF へ一括変換します。
          </p>
        </div>
        
        <div className="mt-4 flex gap-2 flex-wrap justify-center">
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Excel</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Word</span>
          <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">CSV</span>
          <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">.xlsm</span>
        </div>
      </div>

      {isProcessing && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center items-center gap-2 text-primary font-medium">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          処理中...
        </div>
      )}
    </div>
  );
};
