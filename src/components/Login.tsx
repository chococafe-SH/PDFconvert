import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Lock, ArrowRight, Loader2 } from 'lucide-react';

interface LoginProps {
  onLogin: (password: string) => Promise<boolean>;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    setIsLoading(true);
    setError(null);

    try {
      const success = await onLogin(password);
      if (!success) {
        setError('パスワードが正しくありません');
      }
    } catch (err) {
      setError('認証エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950 z-[9999]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 space-y-8 bg-slate-900 border border-slate-800 rounded-[2rem] shadow-2xl relative overflow-hidden"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-blue-500 to-purple-600" />
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
        
        <div className="text-center space-y-2 relative">
          <div className="mx-auto w-16 h-16 bg-primary/20 flex items-center justify-center rounded-2xl mb-4">
            <Lock className="text-primary" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Security Access</h1>
          <p className="text-slate-400">変換ツールを使用するにはログインが必要です</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 ml-1">Password</label>
            <div className="relative group">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-14 pl-12 pr-4 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                placeholder="••••••••"
                autoFocus
              />
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={20} />
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm"
            >
              <ShieldAlert size={18} />
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            disabled={isLoading || !password}
            className="w-full h-14 bg-primary hover:bg-primary-hover disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold rounded-2xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-95"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              <>
                Unlock System <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-4">
          <span className="text-[10px] uppercase tracking-widest text-slate-600 font-bold">Offline Protected Environment</span>
        </div>
      </motion.div>
    </div>
  );
};
