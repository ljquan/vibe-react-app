/**
 * IndexedDB 工具函数
 *
 * 提供简单的 IndexedDB 封装，用于本地数据持久化
 */

const DB_NAME = 'AppDB';
const DB_VERSION = 1;

/**
 * 初始化数据库
 * @param storeName 对象存储名称
 * @param version 数据库版本（修改 schema 时递增）
 */
export const initDB = (storeName: string, version: number = DB_VERSION): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, version);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      // 幂等创建 store
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: 'id' });
      }
    };
  });
};

/**
 * 保存数据（添加或更新）
 * @param storeName 对象存储名称
 * @param data 要保存的数据（必须包含 id 字段）
 */
export const saveData = async <T extends { id: string }>(
  storeName: string,
  data: T
): Promise<void> => {
  const db = await initDB(storeName);
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(data); // 使用 put 支持 upsert

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

/**
 * 获取单条数据
 * @param storeName 对象存储名称
 * @param id 数据 ID
 */
export const getData = async <T>(storeName: string, id: string): Promise<T | undefined> => {
  const db = await initDB(storeName);
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

/**
 * 获取所有数据
 * @param storeName 对象存储名称
 */
export const getAllData = async <T>(storeName: string): Promise<T[]> => {
  const db = await initDB(storeName);
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

/**
 * 删除数据
 * @param storeName 对象存储名称
 * @param id 数据 ID
 */
export const deleteData = async (storeName: string, id: string): Promise<void> => {
  const db = await initDB(storeName);
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

/**
 * 清空所有数据
 * @param storeName 对象存储名称
 */
export const clearAllData = async (storeName: string): Promise<void> => {
  const db = await initDB(storeName);
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};
