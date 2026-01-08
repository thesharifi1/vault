
import React, { useState, useEffect, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { Vault, Snippet } from './types';
import Sidebar from './components/Sidebar';
import EditorView from './components/EditorView';
import Header from './components/Header';
import { Plus, Archive } from 'lucide-react';

export type Language = 'en' | 'fa';

const translations = {
  en: {
    snippets: 'Snippets',
    noSnippets: 'No snippets found',
    welcomeTitle: 'Welcome to NoteCode Vault',
    welcomeDesc: 'Select a snippet from the list or create a new one to start drafting your code. Everything is stored locally in your browser.',
    createBtn: 'Create New Snippet',
    untitled: 'Untitled Snippet',
  },
  fa: {
    snippets: 'قطعه‌کدها',
    noSnippets: 'قطعه‌کدی یافت نشد',
    welcomeTitle: 'به گاوصندوق نوت‌کد خوش آمدید',
    welcomeDesc: 'یک قطعه‌کد را از لیست انتخاب کنید یا یکی جدید بسازید. همه چیز به صورت محلی در مرورگر شما ذخیره می‌شود.',
    createBtn: 'ایجاد قطعه‌کد جدید',
    untitled: 'بدون عنوان',
  }
};

const App: React.FC = () => {
  const [activeVaultId, setActiveVaultId] = useState<string | null>(null);
  const [activeSnippetId, setActiveSnippetId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [lang, setLang] = useState<Language>('en');

  const t = translations[lang];

  const vaults = useLiveQuery(() => db.vaults.toArray());
  const activeVault = useLiveQuery(
    () => (activeVaultId ? db.vaults.get(activeVaultId) : undefined),
    [activeVaultId]
  );

  const snippets = useLiveQuery(
    () => {
      if (!activeVaultId) return db.snippets.toArray();
      return db.snippets.where('vaultId').equals(activeVaultId).toArray();
    },
    [activeVaultId]
  );

  const filteredSnippets = snippets?.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  useEffect(() => {
    if (vaults && vaults.length > 0 && !activeVaultId) {
      setActiveVaultId(vaults[0].id);
    }
  }, [vaults, activeVaultId]);

  const handleCreateSnippet = useCallback(async () => {
    if (!activeVaultId) return;
    const id = crypto.randomUUID();
    await db.snippets.add({
      id,
      vaultId: activeVaultId,
      title: t.untitled,
      code: '',
      language: 'javascript',
      tags: [],
      updatedAt: Date.now()
    });
    setActiveSnippetId(id);
  }, [activeVaultId, t.untitled]);

  const handleCreateVault = useCallback(async () => {
    const promptMsg = lang === 'en' ? 'Enter Vault Name:' : 'نام گاوصندوق را وارد کنید:';
    const name = prompt(promptMsg);
    if (!name) return;
    const id = crypto.randomUUID();
    await db.vaults.add({
      id,
      name,
      createdAt: Date.now()
    });
    setActiveVaultId(id);
    setActiveSnippetId(null);
  }, [lang]);

  return (
    <div className={`flex h-screen bg-slate-950 overflow-hidden text-slate-100 ${lang === 'fa' ? 'flex-row-reverse' : ''}`} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
      <Sidebar 
        vaults={vaults || []}
        activeVaultId={activeVaultId}
        onSelectVault={(id) => {
          setActiveVaultId(id);
          setActiveSnippetId(null);
        }}
        onAddVault={handleCreateVault}
        lang={lang}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          activeVault={activeVault}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          lang={lang}
          onLangChange={setLang}
        />

        <div className={`flex-1 flex overflow-hidden ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
          <div className={`w-80 border-slate-800 flex flex-col bg-slate-900/50 ${lang === 'fa' ? 'border-l' : 'border-r'}`}>
            <div className="p-4 flex justify-between items-center border-b border-slate-800">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">{t.snippets}</h2>
              <button 
                onClick={handleCreateSnippet}
                className="p-1 hover:bg-slate-700 rounded-md transition-colors text-blue-400"
              >
                <Plus size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {filteredSnippets?.map(snippet => (
                <button
                  key={snippet.id}
                  onClick={() => setActiveSnippetId(snippet.id)}
                  className={`w-full text-left p-4 border-b border-slate-800/50 transition-colors hover:bg-slate-800/30 ${
                    activeSnippetId === snippet.id ? `bg-slate-800 border-${lang === 'fa' ? 'r' : 'l'}-2 border-blue-500` : ''
                  }`}
                >
                  <h3 className="font-medium text-sm truncate">{snippet.title || t.untitled}</h3>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-xs text-slate-500 uppercase">{snippet.language}</span>
                    <span className="text-[10px] text-slate-600">
                      {new Date(snippet.updatedAt).toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US')}
                    </span>
                  </div>
                </button>
              ))}
              {(!filteredSnippets || filteredSnippets.length === 0) && (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8 text-center">
                  <Archive size={32} className="mb-2 opacity-20" />
                  <p className="text-sm">{t.noSnippets}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            {activeSnippetId ? (
              <EditorView snippetId={activeSnippetId} lang={lang} />
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-slate-950/50 p-12 text-center">
                <div className="max-w-md">
                  <h2 className="text-2xl font-bold mb-4 text-slate-300">{t.welcomeTitle}</h2>
                  <p className="text-slate-500 mb-8 leading-relaxed">
                    {t.welcomeDesc}
                  </p>
                  <button 
                    onClick={handleCreateSnippet}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-all shadow-lg shadow-blue-900/20"
                  >
                    {t.createBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
