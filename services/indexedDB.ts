

/**
 * IndexedDB Service for storing large artifacts (images, PDFs, HTML)
 * Much better than localStorage for large files (no 5-10MB limit)
 */

const DB_NAME = 'AnyLifeDB';
const DB_VERSION = 2;
const STORE_NAME = 'creations';

export interface Creation {
    id: string;
    name: string;
    html: string;
    originalImage?: string; // Base64 data URL
    timestamp: Date;
}

class IndexedDBService {
    private db: IDBDatabase | null = null;

    /**
     * Initialize the database
     */
    async init(): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => {
                console.error('IndexedDB failed to open:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;

                // Create object store for creations if it doesn't exist
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    // Create index on timestamp for sorting
                    objectStore.createIndex('timestamp', 'timestamp', { unique: false });
                }

                // Create object store for auth (API key) if it doesn't exist
                if (!db.objectStoreNames.contains('auth')) {
                    db.createObjectStore('auth', { keyPath: 'id' });
                }
            };
        });
    }

    /**
     * Save API Key
     */
    async saveApiKey(key: string): Promise<void> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['auth'], 'readwrite');
            const objectStore = transaction.objectStore('auth');
            const request = objectStore.put({ id: 'gemini_api_key', value: key });

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get API Key
     */
    async getApiKey(): Promise<string | null> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['auth'], 'readonly');
            const objectStore = transaction.objectStore('auth');
            const request = objectStore.get('gemini_api_key');

            request.onsuccess = () => {
                resolve(request.result ? request.result.value : null);
            };
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Save a creation to IndexedDB
     */
    async saveCreation(creation: Creation): Promise<void> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
            const objectStore = transaction.objectStore(STORE_NAME);

            const request = objectStore.put(creation);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get all creations, sorted by timestamp (newest first)
     */
    async getAllCreations(): Promise<Creation[]> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_NAME], 'readonly');
            const objectStore = transaction.objectStore(STORE_NAME);
            const index = objectStore.index('timestamp');

            // Get all items in descending order (newest first)
            const request = index.openCursor(null, 'prev');
            const results: Creation[] = [];

            request.onsuccess = (event) => {
                const cursor = (event.target as IDBRequest).result;
                if (cursor) {
                    results.push({
                        ...cursor.value,
                        timestamp: new Date(cursor.value.timestamp)
                    });
                    cursor.continue();
                } else {
                    resolve(results);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get a single creation by ID
     */
    async getCreation(id: string): Promise<Creation | null> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_NAME], 'readonly');
            const objectStore = transaction.objectStore(STORE_NAME);
            const request = objectStore.get(id);

            request.onsuccess = () => {
                if (request.result) {
                    resolve({
                        ...request.result,
                        timestamp: new Date(request.result.timestamp)
                    });
                } else {
                    resolve(null);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Delete a creation by ID
     */
    async deleteCreation(id: string): Promise<void> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
            const objectStore = transaction.objectStore(STORE_NAME);
            const request = objectStore.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Clear all creations
     */
    async clearAll(): Promise<void> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
            const objectStore = transaction.objectStore(STORE_NAME);
            const request = objectStore.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get storage usage estimate
     */
    async getStorageEstimate(): Promise<{ usage: number; quota: number; percentage: number }> {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            const estimate = await navigator.storage.estimate();
            const usage = estimate.usage || 0;
            const quota = estimate.quota || 0;
            const percentage = quota > 0 ? (usage / quota) * 100 : 0;

            return { usage, quota, percentage };
        }

        return { usage: 0, quota: 0, percentage: 0 };
    }

    /**
     * Check if IndexedDB is supported
     */
    static isSupported(): boolean {
        return typeof indexedDB !== 'undefined';
    }
}

// Export singleton instance
export const db = new IndexedDBService();
