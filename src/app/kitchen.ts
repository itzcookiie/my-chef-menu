import { Injectable } from '@angular/core';
import {IDBPDatabase, openDB} from 'idb';
import {Recipe} from './schema';

@Injectable({
  providedIn: 'root',
})
export class Kitchen {

  private dbPromise!: Promise<IDBPDatabase>;

  constructor() {
    this.initDb()
  }

  // Call this once, e.g., in your AppComponent's ngOnInit
  initDb(): void {
    this.dbPromise = openDB('my-chef-menu', 1, {
      upgrade(db, oldVersion, newVersion, transaction) {
        if (oldVersion < 1) {
          const recipes = db.createObjectStore('recipes', {keyPath: 'id'});
          recipes.createIndex('name', 'name', {unique: true});
        }
      }
    });
  }

  async getPaginated<T>(
    storeName: string,
    lastSeenId: string | null,
    take: number
  ): Promise<T[]> {
    const db = await this.dbPromise;
    const query = lastSeenId !== null
      ? IDBKeyRange.lowerBound(lastSeenId, true)
      : undefined;

    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const results = await store.getAll(query, take);

    return results as T[];
  }

  async getById<T>(storeName: string, id: string | number): Promise<T | null> {
    const db = await this.dbPromise;
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const result = await store.get(id);
    return result || null;
  }

  async getListByIndexValue<T>(
    storeName: string,
    indexName: string,
    value: string | number | any[],
    limit: number = 5000
  ): Promise<T[]> {
    const db = await this.dbPromise;
    const tx = db.transaction(storeName, 'readonly');
    const index = tx.objectStore(storeName).index(indexName);
    const range = IDBKeyRange.only(value);
    return await index.getAll(range, limit);
  }

  async searchByIndex<T>(
    storeName: string,
    indexName: string,
    prefix: string,
    limit: number
  ): Promise<T[]> {
    const db = await this.dbPromise;
    const tx = db.transaction(storeName, 'readonly');
    const index = tx.objectStore(storeName).index(indexName);
    const lower = prefix;
    const upper = lower + '\uFFFF';
    const range = IDBKeyRange.bound(lower, upper);
    return await index.getAll(range, limit);
  }

  async getMaxKey(storeName: string): Promise<string> {
    const db = await this.dbPromise;
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const cursor = await store.openCursor(null, 'prev');
    return cursor ? cursor.key.toString() : "0";
  }

  async deleteItems(storeName: string, ids: (string | number)[]): Promise<void> {
    if (ids.length === 0) return;
    const db = await this.dbPromise;
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    for (const id of ids) {
      await store.delete(id);
    }
    await tx.done;
  }

  async putItems<T>(storeName: string, items: T[]): Promise<void> {
    if (items.length === 0) return;
    const db = await this.dbPromise;
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    for (const item of items) {
      await store.put(item);
    }
    await tx.done;
  }

  public async getRecipes(
    limit: number = 50,
    indexName?: string,
    indexValue?: string | number | any[]
  ): Promise<Recipe[]> {
    if (indexName === 'id' && indexValue !== undefined && typeof indexValue === 'string') {
      const single = await this.getById<any>('recipes', indexValue);
      return single ? [single] : []
    } else if (indexName && indexValue !== undefined) {
      return await this.getListByIndexValue<any>('recipes', indexName, indexValue, limit);
    } else {
      return await this.getPaginated<any>('recipes', null, limit);
    }
  }

  public async putRecipes(
    recipes: Recipe[]
  ) {
    await this.putItems<Recipe>('recipes', recipes)
  }
}
