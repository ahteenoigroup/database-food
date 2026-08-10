import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { UpdateCustomerDto } from './customers.dto';

describe('UpdateCustomerDto', () => {
  it('accepts an is_active boolean', async () => {
    const dto = plainToInstance(UpdateCustomerDto, { is_active: true });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects a non-boolean is_active value', async () => {
    const dto = plainToInstance(UpdateCustomerDto, { is_active: 'true' });

    await expect(validate(dto)).resolves.toHaveLength(1);
  });
});
