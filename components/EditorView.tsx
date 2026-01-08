
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { db } from '../db';
import { Snippet, LANGUAGES, SupportedLanguage } from '../types';
import { Trash2, Copy, Check, Hash, Code, Layout, Maximize2 } from 'lucide-react';
import { Language } from '../App';

interface EditorViewProps {
  snippetId: string;
  lang: Language;
}

const translations = {
  en: {
    titlePlaceholder: 'Snippet Title',
    codePlaceholder: '// Start drafting your code here...',
    addTag: 'Add tag...',
    deleteConfirm: 'Are you sure you want to delete this snippet?',
    lastSynced: 'Last synced',
  },
  fa: {
    titlePlaceholder: 'عنوان قطعه‌کد',
    codePlaceholder: '// نوشتن کد را از اینجا شروع کنید...',
    addTag: 'افزودن برچسب...',
    deleteConfirm: 'آیا از حذف این قطعه‌کد اطمینان دارید؟',
    lastSynced: 'آخرین همگام‌سازی',
  }
};

const EditorView: React.FC<EditorViewProps> = ({ snippetId, lang }) => {
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [copied, setCopied] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const saveTimeoutRef = useRef<number | null>(null);
  const t = translations[lang];

  useEffect(() => {
    const loadSnippet = async () => {
      const data = await db.snippets.get(snippetId);
      if (data) setSnippet(data);
    };
    loadSnippet();
  }, [snippetId]);

  const saveSnippet = useCallback(async (updatedData: Partial<Snippet>) => {
    if (!snippet) return;
    const newData = { ...snippet, ...updatedData, updatedAt: Date.now() };
    setSnippet(newData);

    if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = window.setTimeout(async () => {
      await db.snippets.update(snippetId, { ...updatedData, updatedAt: Date.now() });
    }, 500);
  }, [snippet, snippetId]);

  const handleDelete = async () => {
    if (confirm(t.deleteConfirm)) {
      await db.snippets.delete(snippetId);
      window.location.reload();
    }
  };

  const handleCopy = () => {
    if (!snippet) return;
    navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim() && snippet) {
      const newTags = Array.from(new Set([...snippet.tags, tagInput.trim().toLowerCase()]));
      saveSnippet({ tags: newTags });
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    if (!snippet) return;
    saveSnippet({ tags: snippet.tags.filter(t => t !== tagToRemove) });
  };

  if (!snippet) return null;

  return (
    <div className="h-full flex flex-col bg-slate-950">
      <div className={`px-6 py-4 flex items-center justify-between border-b border-slate-800 ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
        <div className={`flex-1 flex items-center gap-4 ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
          <input
            value={snippet.title}
            onChange={(e) => saveSnippet({ title: e.target.value })}
            className={`bg-transparent text-xl font-bold focus:outline-none border-b border-transparent focus:border-blue-500/50 flex-1 placeholder:text-slate-700 ${lang === 'fa' ? 'text-right' : ''}`}
            placeholder={t.titlePlaceholder}
          />
          <div className="flex items-center gap-2">
            <select
              value={snippet.language}
              onChange={(e) => saveSnippet({ language: e.target.value as SupportedLanguage })}
              className="bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {LANGUAGES.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={`flex items-center gap-2 ${lang === 'fa' ? 'mr-4 flex-row-reverse' : 'ml-4'}`}>
          <button onClick={handleCopy} className="p-2 hover:bg-slate-800 rounded-md text-slate-400 hover:text-blue-400"><Copy size={18} /></button>
          <button onClick={handleDelete} className="p-2 hover:bg-slate-800 rounded-md text-slate-400 hover:text-red-400"><Trash2 size={18} /></button>
        </div>
      </div>

      <div className={`px-6 py-2 border-b border-slate-900/50 flex items-center gap-2 overflow-x-auto min-h-[44px] ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
        <Hash size={14} className="text-slate-600 shrink-0" />
        {snippet.tags.map(tag => (
          <span key={tag} className="px-2 py-0.5 bg-slate-800 border border-slate-700 text-[10px] text-slate-300 rounded-full flex items-center gap-1 group">
            {tag}
            <button onClick={() => removeTag(tag)} className="opacity-0 group-hover:opacity-100 hover:text-red-400">×</button>
          </span>
        ))}
        <input
          type="text"
          placeholder={t.addTag}
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleAddTag}
          className={`bg-transparent text-xs text-slate-500 focus:outline-none w-24 ${lang === 'fa' ? 'text-right' : ''}`}
        />
      </div>

      <div className="flex-1 relative font-mono text-sm">
        <div className={`absolute inset-0 flex ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
          <div className={`w-12 bg-slate-900/30 border-slate-800/50 flex flex-col items-center py-4 text-slate-600 select-none ${lang === 'fa' ? 'border-l' : 'border-r'}`}>
             {[...Array(20)].map((_, i) => <span key={i} className="leading-6">{i + 1}</span>)}
          </div>
          <textarea
            value={snippet.code}
            onChange={(e) => saveSnippet({ code: e.target.value })}
            className={`flex-1 bg-transparent p-4 resize-none focus:outline-none leading-6 caret-blue-500 text-slate-300 selection:bg-blue-500/30 code-font ${lang === 'fa' ? 'text-right' : ''}`}
            placeholder={t.codePlaceholder}
            spellCheck={false}
            dir="ltr"
          />
        </div>
      </div>
      
      <div className={`px-4 py-1.5 bg-slate-900 border-t border-slate-800 text-[10px] flex justify-between items-center text-slate-500 uppercase tracking-widest font-bold ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
        <div className={`flex items-center gap-4 ${lang === 'fa' ? 'flex-row-reverse' : ''}`}>
          <span>{snippet.language}</span>
          <span>UTF-8</span>
        </div>
        <div className={lang === 'fa' ? 'text-right' : 'text-left'}>
          {t.lastSynced}: {new Date(snippet.updatedAt).toLocaleTimeString(lang === 'fa' ? 'fa-IR' : 'en-US')}
        </div>
      </div>
    </div>
  );
};

export default EditorView;
