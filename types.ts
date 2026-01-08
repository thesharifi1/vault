
export interface Vault {
  id: string;
  name: string;
  createdAt: number;
}

export interface Snippet {
  id: string;
  vaultId: string;
  title: string;
  code: string;
  language: string;
  tags: string[];
  updatedAt: number;
}

export type SupportedLanguage = 
  | 'javascript' | 'typescript' | 'python' | 'go' | 'rust' 
  | 'html' | 'css' | 'sql' | 'json' | 'markdown' | 'bash' | 'csharp' | 'java';

export const LANGUAGES: { label: string; value: SupportedLanguage }[] = [
  { label: 'JavaScript', value: 'javascript' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'Python', value: 'python' },
  { label: 'Go', value: 'go' },
  { label: 'Rust', value: 'rust' },
  { label: 'HTML', value: 'html' },
  { label: 'CSS', value: 'css' },
  { label: 'SQL', value: 'sql' },
  { label: 'JSON', value: 'json' },
  { label: 'Markdown', value: 'markdown' },
  { label: 'Bash', value: 'bash' },
  { label: 'C#', value: 'csharp' },
  { label: 'Java', value: 'java' },
];
