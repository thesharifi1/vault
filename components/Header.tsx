
import React, { useState } from 'react';
import { Vault } from '../types';
import { Search, Download, Cloud, Share2, AlertCircle, RefreshCw, Languages } from 'lucide-react';
import { db } from '../db';
import { Language } from '../App';

interface HeaderProps {
  activeVault?: Vault;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  lang: Language;
  onLangChange: (l: Language) => void;
}

const translations = {
  en: {
    selectVault: 'Select a Vault',
    search: 'Search snippets, code, tags...',
    driveBackup: 'Drive Backup',
    syncNow: 'Sync to Drive',
    syncDesc: 'Your data is stored only in this browser. To keep it safe, export a backup or sync with Google Drive.',
    backupToDrive: 'Backup to Google Drive',
    localExport: 'Local JSON Export',
    driveAlert: 'Google Drive integration requires a Client ID. In a production environment, this would trigger the Google Auth flow to upload your vault JSON to a "NoteCode" folder in your Drive.',
  },
  fa: {
    selectVault: 'یک گاوصندوق انتخاب کنید',
    search: 'جستجوی کد، برچسب...',
    driveBackup: 'پشتیبان در درایو',
    syncNow: 'همگام‌سازی',
    syncDesc: 'داده‌های شما فقط در این مرورگر ذخیره شده‌اند. برای امنیت، نسخه پشتیبان بگیرید یا با گوگل درایو همگام‌سازی کنید.',
    backupToDrive: 'پشتیبان‌گیری در گوگل درایو',
    localExport: 'خروجی فایل JSON',
    driveAlert: 'اتصال به گوگل درایو به Client ID نیاز دارد. در محیط عملیاتی، این عمل باعث اجرای فرآیند تایید هویت گوگل برای آپلود داده‌ها در پوشه NoteCode می‌شود.',
  }
};

const Header: React.FC<HeaderProps> = ({ activeVault, searchQuery, onSearchChange, lang, onLangChange }) => {
  const [showBackupTip, setShowBackupTip] = useState(false);
  const t = translations[lang];

  const handleExportVault = async () => {
    if (!activeVault) return;
    const snippets = await db.snippets.where('vaultId').equals(activeVault.id).toArray();
    const data = {
      vault: activeVault,
      snippets,
      exportedAt: Date.now()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notecode-backup-${activeVault.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGoogleDriveBackup = () => {
    alert(t.driveAlert);
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm flex items-center justify-between px-6 z-10">
      <div className={`flex items-center gap-4 flex-1 ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
        <h1 className="text-sm font-bold text-slate-400 truncate max-w-[200px]">
          {activeVault ? activeVault.name : t.selectVault}
        </h1>
        <div className="relative flex-1 max-w-xl">
          <Search className={`absolute ${lang === 'fa' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-500`} size={16} />
          <input
            type="text"
            placeholder={t.search}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className={`w-full bg-slate-800 border border-slate-700 rounded-full py-1.5 ${lang === 'fa' ? 'pr-10 pl-4' : 'pl-10 pr-4'} text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-600`}
          />
        </div>
      </div>

      <div className={`flex items-center gap-3 ${lang === 'fa' ? 'mr-4 flex-row-reverse' : 'ml-4'}`}>
        {/* Language Switcher */}
        <button 
          onClick={() => onLangChange(lang === 'en' ? 'fa' : 'en')}
          className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors text-xs font-medium"
        >
          <Languages size={14} />
          <span>{lang === 'en' ? 'FA' : 'EN'}</span>
        </button>

        {/* Sync Now Button */}
        <button 
          onClick={handleGoogleDriveBackup}
          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-lg text-xs font-medium transition-colors border border-blue-500/20"
          title={t.syncNow}
        >
          <RefreshCw size={14} />
          <span className="hidden lg:inline">{t.syncNow}</span>
        </button>

        {/* Tip Toggle */}
        <div className="relative">
          <button 
            onClick={() => setShowBackupTip(!showBackupTip)}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors"
          >
            <Cloud size={14} className="text-blue-400" />
            <span className="hidden sm:inline">{t.driveBackup}</span>
          </button>
          
          {showBackupTip && (
            <div className={`absolute ${lang === 'fa' ? 'left-0' : 'right-0'} mt-2 w-72 bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-2xl z-50 text-right`}>
              <div className={`flex items-start gap-3 mb-3 ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
                <AlertCircle className="text-amber-400 shrink-0" size={18} />
                <p className="text-xs text-slate-300 leading-relaxed">
                  {t.syncDesc}
                </p>
              </div>
              <div className="space-y-2">
                <button 
                  onClick={handleGoogleDriveBackup}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 rounded-md text-white text-xs font-bold transition-all"
                >
                  {t.backupToDrive}
                </button>
                <button 
                  onClick={handleExportVault}
                  className="w-full py-2 bg-slate-700 hover:bg-slate-600 rounded-md text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                >
                  <Download size={14} /> {t.localExport}
                </button>
              </div>
            </div>
          )}
        </div>
        
        <button className="p-2 text-slate-400 hover:text-white transition-colors">
          <Share2 size={18} />
        </button>
      </div>
    </header>
  );
};

export default Header;
