import { DatabaseService } from '../database/database.service';
import { requireRow, throwDatabaseError } from './http-error';

export class CrudService {
  constructor(
    protected readonly db: DatabaseService,
    private readonly table: string,
    private readonly idColumn: string,
  ) {}

  async list(
    where = '',
    values: unknown[] = [],
    order = this.idColumn,
    limit = 50,
    offset = 0,
  ) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const safeOffset = Math.max(offset, 0);
    const rows = (
      await this.db.query(
        `SELECT * FROM ${this.table} ${where} ORDER BY ${order} LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
        [...values, safeLimit, safeOffset],
      )
    ).rows;
    return rows.map((row) => this.sanitize(row));
  }
  async find(id: string) {
    return this.sanitize(
      requireRow(
        (
          await this.db.query(
            `SELECT * FROM ${this.table} WHERE ${this.idColumn} = $1`,
            [id],
          )
        ).rows[0],
        this.table,
      ),
    );
  }
  async create<T extends object>(data: T) {
    const record = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined),
    );
    const keys = Object.keys(record);
    if (!keys.length) throw new Error('Cannot create an empty record');
    const placeholders = keys.map((_, i) => `$${i + 1}`);
    try {
      return this.sanitize(
        (
          await this.db.query(
            `INSERT INTO ${this.table} (${keys.join(',')}) VALUES (${placeholders.join(',')}) RETURNING *`,
            Object.values(record),
          )
        ).rows[0],
      );
    } catch (error) {
      throwDatabaseError(error);
    }
  }
  async update<T extends object>(id: string, data: T) {
    const record = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined),
    );
    const keys = Object.keys(record);
    if (!keys.length) return this.find(id);
    const set = keys.map((key, i) => `${key} = $${i + 2}`).join(',');
    try {
      return this.sanitize(
        requireRow(
          (
            await this.db.query(
              `UPDATE ${this.table} SET ${set} WHERE ${this.idColumn} = $1 RETURNING *`,
              [id, ...Object.values(record)],
            )
          ).rows[0],
          this.table,
        ),
      );
    } catch (error) {
      throwDatabaseError(error);
    }
  }
  async remove(id: string) {
    try {
      requireRow(
        (
          await this.db.query(
            `DELETE FROM ${this.table} WHERE ${this.idColumn} = $1 RETURNING ${this.idColumn}`,
            [id],
          )
        ).rows[0],
        this.table,
      );
      return { deleted: true };
    } catch (error) {
      throwDatabaseError(error);
    }
  }

  async deactivate(id: string, changes: Record<string, unknown>) {
    await this.update(id, changes);
    return { id, deleted: false, deactivated: true };
  }

  private sanitize<T>(row: T): T {
    if (!row || typeof row !== 'object') return row;
    const safe = { ...(row as Record<string, unknown>) };
    delete safe.password_hash;
    return safe as T;
  }
}
