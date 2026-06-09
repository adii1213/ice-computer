import { db, getDatabase as getDbInst } from '../db/index';

export function getDatabase() {
  return getDbInst();
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getCurrentDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'ASC' | 'DESC';
}

export function getPaginationParams(page = 1, limit = 10, sort?: string, order: 'ASC' | 'DESC' = 'ASC') {
  const offset = (page - 1) * limit;
  return { offset, limit, sort, order };
}

// Database helper functions
export function findById<T>(table: string, id: string): T | null {
  const db = getDatabase();
  const query = `SELECT * FROM ${table} WHERE id = ?`;
  return db.prepare(query).get(id) as T | undefined || null;
}

export function findAll<T>(table: string, limit?: number, offset?: number): T[] {
  const db = getDatabase();
  let query = `SELECT * FROM ${table}`;
  if (limit) {
    query += ` LIMIT ${limit}`;
    if (offset) {
      query += ` OFFSET ${offset}`;
    }
  }
  return db.prepare(query).all() as T[];
}

export function findByCondition<T>(table: string, condition: Record<string, any>): T | null {
  const db = getDatabase();
  const keys = Object.keys(condition);
  const query = `SELECT * FROM ${table} WHERE ${keys.map(k => `${k} = ?`).join(' AND ')}`;
  return db.prepare(query).get(...Object.values(condition)) as T | undefined || null;
}

export function findByConditions<T>(table: string, condition: Record<string, any>): T[] {
  const db = getDatabase();
  const keys = Object.keys(condition);
  const query = `SELECT * FROM ${table} WHERE ${keys.map(k => `${k} = ?`).join(' AND ')}`;
  return db.prepare(query).all(...Object.values(condition)) as T[];
}

export function insert<T>(table: string, data: Record<string, any>): T {
  const db = getDatabase();
  const keys = Object.keys(data);
  const placeholders = keys.map(() => '?').join(',');
  const query = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${placeholders})`;
  
  const stmt = db.prepare(query);
  stmt.run(...Object.values(data));
  
  return findById(table, data.id) as T;
}

export function update<T>(table: string, id: string, data: Record<string, any>): T | null {
  const db = getDatabase();
  const keys = Object.keys(data);
  const query = `UPDATE ${table} SET ${keys.map(k => `${k} = ?`).join(',')} WHERE id = ?`;
  
  const stmt = db.prepare(query);
  stmt.run(...Object.values(data), id);
  
  return findById(table, id) as T | null;
}

export function remove(table: string, id: string): boolean {
  const db = getDatabase();
  const query = `DELETE FROM ${table} WHERE id = ?`;
  const result = db.prepare(query).run(id);
  return (result.changes || 0) > 0;
}

export function count(table: string): number {
  const db = getDatabase();
  const query = `SELECT COUNT(*) as count FROM ${table}`;
  const result = db.prepare(query).get() as { count: number };
  return result.count;
}

export function countByCondition(table: string, condition: Record<string, any>): number {
  const db = getDatabase();
  const keys = Object.keys(condition);
  const query = `SELECT COUNT(*) as count FROM ${table} WHERE ${keys.map(k => `${k} = ?`).join(' AND ')}`;
  const result = db.prepare(query).get(...Object.values(condition)) as { count: number };
  return result.count;
}

// Transaction wrapper
export function transaction<T>(callback: () => T): T {
  const db = getDatabase();
  const execute = db.transaction(callback);
  return execute();
}

// Batch operations
export function batchInsert<T>(table: string, records: Record<string, any>[]): T[] {
  return transaction(() => {
    return records.map(record => insert(table, record) as T);
  });
}

export function batchUpdate<T>(table: string, updates: Array<{ id: string; data: Record<string, any> }>): T[] {
  return transaction(() => {
    return updates.map(({ id, data }) => update(table, id, data) as T);
  });
}

// Search helper
export function search<T>(
  table: string,
  searchFields: string[],
  query: string,
  limit = 10
): T[] {
  const db = getDatabase();
  const whereConditions = searchFields.map(field => `${field} LIKE ?`).join(' OR ');
  const searchQuery = `%${query}%`;
  
  const sql = `SELECT * FROM ${table} WHERE ${whereConditions} LIMIT ?`;
  const params = [...searchFields.map(() => searchQuery), limit];
  
  return db.prepare(sql).all(...params) as T[];
}
