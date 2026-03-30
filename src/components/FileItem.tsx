import React from 'react';
import { FileText, FileSpreadsheet, CheckCircle2, Loader2, AlertCircle, Trash2, FileType as FileTypeIcon } from 'lucide-react';
import { type FileRecord, type FileType } from '../lib/converter';
import { motion } from 'framer-motion';

const getIcon = (type: FileType) => {
  switch (type) {
    case 'excel': return <FileSpreadsheet className="text-green-600 dark:text-green-400" size={24} />;
    case 'word': return <FileText className="text-blue-600 dark:text-blue-400" size={24} />;
    case 'csv': return <FileTypeIcon className="text-orange-600 dark:text-orange-400" size={24} />;
    default: return <FileTypeIcon className="text-slate-500" size={24} />;
  }
};

interface FileItemProps {
  record: FileRecord;
  onRemove: (id: string) => void;
}

export const FileItem: React.FC<FileItemProps> = ({ record, onRemove }) => {
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-center gap-4 p-4 mb-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
    >
      <div className="flex-shrink-0 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
        {getIcon(record.type)}
      </div>

      <div className="flex-grow min-w-0 pr-4">
        <div className="flex justify-between items-center mb-1">
          <h4 className="text-sm font-semibold truncate text-slate-800 dark:text-slate-200" title={record.name}>
            {record.name}
          </h4>
          <span className="text-xs text-slate-400 font-mono">{formatSize(record.size)}</span>
        </div>
        
        <div className="relative h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${record.progress}%` }}
            className={`absolute top-0 left-0 h-full transition-colors duration-500 rounded-full ${
              record.status === 'completed' ? 'bg-green-500' : 
              record.status === 'error' ? 'bg-red-500' : 'bg-primary'
            }`}
          />
        </div>
        
        {record.error && (
          <p className="mt-1 text-[10px] text-red-500 font-medium truncate">{record.error}</p>
        )}
      </div>

      <div className="flex-shrink-0 flex items-center gap-3">
        {record.status === 'completed' && (
          <CheckCircle2 size={24} className="text-green-500" />
        )}
        {record.status === 'processing' && (
          <Loader2 size={24} className="text-primary animate-spin" />
        )}
        {record.status === 'error' && (
          <AlertCircle size={24} className="text-red-500" />
        )}
        
        <button
          onClick={() => onRemove(record.id)}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </motion.div>
  );
};
