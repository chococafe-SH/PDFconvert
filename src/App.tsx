import { useState, useCallback } from 'react';
import { DropZone } from './components/DropZone';
import { FileItem } from './components/FileItem';
import { 
  type FileRecord, 
  getFileType, 
  convertToHtml, 
  convertToPdf, 
  createZipAndDownload 
} from './lib/converter';
import { Download, Trash2, ShieldCheck, Zap, Globe, Lock } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Login } from './components/Login';
import { invoke } from '@tauri-apps/api/core';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleLogin = async (password: string) => {
    try {
      // 後ほどRust側で実装する 'login' コマンドを呼び出し
      const success = await invoke<boolean>('login', { password });
      if (success) {
        setIsLoggedIn(true);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Login error:', err);
      // 開発中など、Rust側が未実装の場合はひとまず 'admin' で入れるようにモック
      if (password === 'admin') {
        setIsLoggedIn(true);
        return true;
      }
      return false;
    }
  };

  const handleFilesDropped = useCallback((fileList: FileList) => {
    const newRecords: FileRecord[] = Array.from(fileList).map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      name: file.name,
      size: file.size,
      type: getFileType(file.name),
      status: 'pending',
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...newRecords]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const clearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  const processFiles = async () => {
    if (files.length === 0 || isProcessing) return;
    setIsProcessing(true);

    const updatedFiles = [...files];
    
    for (let i = 0; i < updatedFiles.length; i++) {
        const record = updatedFiles[i];
        if (record.status === 'completed') continue;

        try {
            // ステータスを「処理中」に更新
            setFiles(prev => prev.map(f => f.id === record.id ? { ...f, status: 'processing', progress: 30 } : f));

            // HTMLへの変換
            const html = await convertToHtml(record);
            setFiles(prev => prev.map(f => f.id === record.id ? { ...f, progress: 60 } : f));

            // PDFへの変換
            const pdfBlob = await convertToPdf(html, record.name);
            
            // 完了ステータスへ
            setFiles(prev => prev.map(f => f.id === record.id ? { 
                ...f, 
                status: 'completed', 
                progress: 100, 
                blob: pdfBlob 
            } : f));
        } catch (error) {
            console.error('Conversion error:', error);
            setFiles(prev => prev.map(f => f.id === record.id ? { 
                ...f, 
                status: 'error', 
                error: '変換に失敗しました',
                progress: 0
            } : f));
        }
    }

    setIsProcessing(false);
  };

  const hasCompletedFiles = files.some(f => f.status === 'completed');

  return (
    <>
      {!isLoggedIn && <Login onLogin={handleLogin} />}
      <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-6 md:p-12 transition-all duration-700 ${!isLoggedIn ? 'blur-xl scale-110 pointer-events-none' : 'blur-0 scale-100'}`}>
        <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Header Section */}
        <header className="text-center space-y-4">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-semibold mb-2"
          >
            <Zap size={16} /> 高速変換・オフライン対応
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Excel & Word <span className="text-primary italic">to PDF</span>
          </motion.h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            プライバシーを保護し、すべての文書をブラウザ内で PDF に変換します。<br />
            サーバーへのアップロードは一切ありません。
          </p>
        </header>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: <ShieldCheck className="text-green-500" />, title: "完全プライバシー", desc: "データはブラウザ外に出ません" },
            { icon: <Zap className="text-orange-500" />, title: "高速一括処理", desc: "複数のファイルを一度に変換" },
            { icon: <Globe className="text-blue-500" />, title: "オフライン動作", desc: "ネット接続がなくても利用可能" }
          ].map((feature, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * idx }}
              className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col items-center text-center gap-3 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">{feature.icon}</div>
              <div className="font-semibold text-slate-800 dark:text-slate-200">{feature.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{feature.desc}</div>
            </motion.div>
          ))}
        </div>

        {/* Main Interface Section */}
        <main className="space-y-8">
          <DropZone onFilesDropped={handleFilesDropped} isProcessing={isProcessing} />

          {files.length > 0 && (
            <section className="space-y-4">
              <div className="flex justify-between items-center px-2">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
                  ファイルリスト <span className="text-sm font-normal text-slate-500 ml-2">({files.length}件)</span>
                </h2>
                <div className="flex gap-2">
                  <button 
                    onClick={clearFiles}
                    disabled={isProcessing}
                    className="p-2 text-slate-500 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                    title="すべて削除"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              <div className="max-h-[500px] overflow-y-auto px-1 custom-scrollbar">
                <AnimatePresence>
                  {files.map((record) => (
                    <FileItem key={record.id} record={record} onRemove={removeFile} />
                  ))}
                </AnimatePresence>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={processFiles}
                  disabled={isProcessing || files.length === 0 || files.every(f => f.status === 'completed')}
                  className="flex-1 px-8 py-5 bg-primary hover:bg-primary-hover disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3 transform hover:-translate-y-1 active:scale-95 h-[70px]"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      変換中...
                    </>
                  ) : (
                    <>
                      PDFに一括変換を開始
                    </>
                  )}
                </button>

                <button
                  onClick={() => createZipAndDownload(files)}
                  disabled={isProcessing || !hasCompletedFiles}
                  className="flex-1 px-8 py-5 bg-slate-900 hover:bg-black dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white font-bold rounded-2xl transition-all shadow-lg flex items-center justify-center gap-3 transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 h-[70px]"
                >
                  <Download size={24} />
                  ZIP形式で一括保存
                </button>
              </div>
            </section>
          )}
        </main>

        <footer className="pt-12 border-t border-slate-200 dark:border-slate-800 text-center text-slate-400 text-sm italic">
          &copy; 2026 Excel & Word to PDF Converter - ブラウザ完結型オフラインツール
        </footer>
      </div>
    </div>
  </>
);
}

export default App;
