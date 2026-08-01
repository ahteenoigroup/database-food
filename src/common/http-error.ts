import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

export function throwDatabaseError(error: unknown): never {
  const e = error as { code?: string; detail?: string; message?: string };
  if (e.code === '23505') throw new ConflictException(e.detail ?? 'ข้อมูลซ้ำ');
  if (e.code === '23503')
    throw new BadRequestException(e.detail ?? 'ข้อมูลอ้างอิงไม่ถูกต้อง');
  if (e.code === '23514' || e.code === '22P02')
    throw new BadRequestException(e.detail ?? e.message);
  if (e.code === '22001')
    throw new BadRequestException(
      'ข้อมูลยาวเกินกว่าขนาดคอลัมน์ กรุณาตรวจสอบความยาวของ ID และข้อความ',
    );
  throw error;
}

export function requireRow<T>(row: T | undefined, resource: string): T {
  if (!row) throw new NotFoundException(`ไม่พบ ${resource}`);
  return row;
}
