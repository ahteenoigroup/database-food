import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

export function throwDatabaseError(error: unknown): never {
  const e = error as { code?: string };
  if (e.code === '23505') throw new ConflictException('Duplicate data');
  if (e.code === '23503')
    throw new BadRequestException('Invalid referenced data');
  if (e.code === '23514' || e.code === '22P02')
    throw new BadRequestException('Data violates a database constraint');
  if (e.code === '22001') throw new BadRequestException('Data is too long');
  throw error;
}

export function requireRow<T>(row: T | undefined, resource: string): T {
  if (!row) throw new NotFoundException(`ไม่พบ ${resource}`);
  return row;
}
