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
});
