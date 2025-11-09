import { Dexie } from 'dexie';

// --- Helper Functions ---
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};

export const generateSafeFileName = (prompt: string, extension: 'mp4' | 'png'): string => {
  // 1. Sanitize and shorten the prompt
  const sanitizedPrompt = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '') // remove special characters
    .trim()
    .replace(/\s+/g, '-'); // replace spaces with dashes

  const promptPart = sanitizedPrompt.slice(0, 12).replace(/-$/, ''); // take first 12 chars, remove trailing dash

  // 2. Create a short timestamp (YYMMDDHHMMSS)
  const now = new Date();
  const timestamp = 
      `${now.getFullYear().toString().slice(-2)}` +
      `${String(now.getMonth() + 1).padStart(2, '0')}` +
      `${String(now.getDate()).padStart(2, '0')}` +
      `${String(now.getHours()).padStart(2, '0')}` +
      `${String(now.getMinutes()).padStart(2, '0')}` +
      `${String(now.getSeconds()).padStart(2, '0')}`;

  // 3. Combine and add extension
  return `${promptPart}-${timestamp}.${extension}`;
};


/**
 * Checks if browser storage (localStorage and IndexedDB) is persistent.
 * This can fail in private browsing modes or due to strict privacy settings.
 * @returns {Promise<boolean>} - True if storage is persistent, false otherwise.
 */
export const checkStoragePersistence = async (): Promise<boolean> => {
  try {
    // 1. Test localStorage
    const testKey = '__persistence_test__';
    localStorage.setItem(testKey, '1');
    localStorage.removeItem(testKey);

    // 2. Test IndexedDB
    const testDBName = '__persistence_test_db__';
    const db = new Dexie(testDBName);
    db.version(1).stores({ test: 'id' });
    await db.open();
    await db.table('test').put({ id: 1, value: 'test' });
    await db.table('test').clear();
    await db.close();
    await Dexie.delete(testDBName);

    return true;
  } catch (error) {
    console.warn("Storage persistence check failed. This is expected in private browsing or with strict privacy settings.", error);
    return false;
  }
};