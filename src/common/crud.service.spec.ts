import { CrudService } from './crud.service';
import type { DatabaseService } from '../database/database.service';

describe('CrudService', () => {
  it('removes password_hash from returned records', async () => {
    const db = {
      query: jest.fn().mockResolvedValue({
        rows: [
          { customer_id: 'CUS1', full_name: 'Test', password_hash: 'secret' },
        ],
      }),
    } as unknown as DatabaseService;
    const service = new CrudService(db, 'customers', 'customer_id');

    await expect(service.find('CUS1')).resolves.toEqual({
      customer_id: 'CUS1',
      full_name: 'Test',
    });
  });

  it('deactivates a record without deleting it', async () => {
    const db = {
      query: jest.fn().mockResolvedValue({
        rows: [{ customer_id: 'CUS1', is_active: false }],
      }),
    } as unknown as DatabaseService;
    const service = new CrudService(db, 'customers', 'customer_id');

    await expect(
      service.deactivate('CUS1', { is_active: false }),
    ).resolves.toEqual({ id: 'CUS1', deleted: false, deactivated: true });
    expect(db.query).toHaveBeenCalledWith(
      'UPDATE customers SET is_active = $2 WHERE customer_id = $1 RETURNING *',
      ['CUS1', false],
    );
  });

  it('omits undefined DTO fields from updates', async () => {
    const db = {
      query: jest.fn().mockResolvedValue({
        rows: [{ customer_id: 'CUS1', full_name: 'Existing', is_active: true }],
      }),
    } as unknown as DatabaseService;
    const service = new CrudService(db, 'customers', 'customer_id');

    await service.update('CUS1', {
      full_name: undefined,
      phone: undefined,
      is_active: true,
    });

    expect(db.query).toHaveBeenCalledWith(
      'UPDATE customers SET is_active = $2 WHERE customer_id = $1 RETURNING *',
      ['CUS1', true],
    );
  });

  it('omits undefined DTO fields so database defaults can apply on create', async () => {
    const db = {
      query: jest.fn().mockResolvedValue({ rows: [{ customer_id: 'CUS1' }] }),
    } as unknown as DatabaseService;
    const service = new CrudService(db, 'customers', 'customer_id');

    await service.create({ customer_id: 'CUS1', is_active: undefined });

    expect(db.query).toHaveBeenCalledWith(
      'INSERT INTO customers (customer_id) VALUES ($1) RETURNING *',
      ['CUS1'],
    );
  });
});
