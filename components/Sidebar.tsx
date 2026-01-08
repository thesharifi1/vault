
import React from 'react';
import { Vault } from '../types';
import { Folder, Database, Plus, Settings, HardDrive } from 'lucide-react';
import { Language } from '../App';

interface SidebarProps {
  vaults: Vault[];
  activeVaultId: string | null;
  onSelectVault: (id: string) => void;
  onAddVault: () => void;
  lang: Language;
}

const translations = {
  en: {
    vaults: 'Your Vaults',
    backups: 'Backup Manager',
    settings: 'Settings',
  },
  fa: {
    vaults: 'گاوصندوق‌های شما',
    backups: 'مدیریت پشتیبان',
    settings: 'تنظیمات',
  }
};

const Sidebar: React.FC<SidebarProps> = ({ vaults, activeVaultId, onSelectVault, onAddVault, lang }) => {
  const t = translations[lang];

  return (
    <div className={`w-16 md:w-64 border-slate-800 bg-slate-900 flex flex-col h-full shrink-0 ${lang === 'fa' ? 'border-l' : 'border-r'}`}>
      <div className={`p-4 border-b border-slate-800 flex items-center gap-3 ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shrink-0 shadow-lg shadow-blue-900/30">
          <Database size={18} />
        </div>
        <span className="hidden md:block font-bold text-lg tracking-tight">NoteCode</span>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <div className={`px-4 mb-4 flex justify-between items-center group ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
          <h3 className="hidden md:block text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.vaults}</h3>
          <button 
            onClick={onAddVault}
            className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-500 hover:text-white"
          >
            <Plus size={14} />
          </button>
        </div>

        <nav className="space-y-1 px-2">
          {vaults.map((vault) => (
            <button
              key={vault.id}
              onClick={() => onSelectVault(vault.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${lang === 'fa' ? 'flex-row-reverse text-right' : ''} ${
                activeVaultId === vault.id 
                  ? 'bg-blue-600/10 text-blue-400' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <Folder size={18} className={activeVaultId === vault.id ? 'text-blue-500' : 'text-slate-500'} />
              <span className="hidden md:block truncate text-sm font-medium">{vault.name}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800 space-y-2">
        <button className={`w-full flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all ${lang === 'fa' ? 'flex-row-reverse text-right' : ''}`}>
          <HardDrive size={18} />
          <span className="hidden md:block text-sm">{t.backups}</span>
        </button>
        <button className={`w-full flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all ${lang === 'fa' ? 'flex-row-reverse text-right' : ''}`}>
          <Settings size={18} />
          <span className="hidden md:block text-sm">{t.settings}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
