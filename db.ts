
import { Dexie, type Table } from 'dexie';
import { Vault, Snippet } from './types';

// Define the NoteCodeDB class by extending Dexie.
// Inheritance issues in some TypeScript environments can cause instance methods like 'version' to be unrecognized within the constructor.
export class NoteCodeDB extends Dexie {
  vaults!: Table<Vault>;
  snippets!: Table<Snippet>;

  constructor() {
    super('NoteCodeDB');
  }
}

export const db = new NoteCodeDB();

// Fix: Apply schema versioning on the exported instance outside the constructor. 
// This ensures that TypeScript correctly identifies the 'version' method from the Dexie base class.
db.version(1).stores({
  vaults: 'id, name, createdAt',
  snippets: 'id, vaultId, title, language, updatedAt'
});

// Initial Data Seed
export async function seedInitialData() {
  const vaultCount = await db.vaults.count();
  if (vaultCount === 0) {
    const defaultVaultId = crypto.randomUUID();
    await db.vaults.add({
      id: defaultVaultId,
      name: 'My First Vault',
      createdAt: Date.now()
    });
    
    await db.snippets.add({
      id: crypto.randomUUID(),
      vaultId: defaultVaultId,
      title: 'Welcome Snippet',
      code: 'console.log("Welcome to NoteCode Vault!");',
      language: 'javascript',
      tags: ['intro', 'welcome'],
      updatedAt: Date.now()
    });
  }
}
