import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from '../database/database.service';
import type { QueryResultRow } from 'pg';
import { requireRow, throwDatabaseError } from '../common/http-error';
import {
  CreateOrderDto,
  UpdateOrderRiderDto,
  UpdateOrderStatusDto,
  UpdatePaymentDto,
} from './orders.dto';

const id = (prefix: string, length: number) =>
  `${prefix}${randomUUID().replace(/-/g, '')}`.slice(0, length);

interface AddressRow {
  customer_id: string;
}
interface MenuRow {
  menu_item_id: string;
  restaurant_id: string;
  name: string;
  base_price: string;
}
interface OptionRow {
  group_id: string;
  group_title: string;
  name: string;
  extra_price: string;
  max_select: number;
}
interface RequiredGroupRow {
  group_id: string;
  title: string;
  min_select: number;
}
export interface PaymentRow extends QueryResultRow {
  payment_id: string;
  order_id: string;
  status: string;
}
interface DeletedOrderRow extends QueryResultRow {
  order_id: string;
  order_number: string;
}
type OrderStatus =
  'received' | 'preparing' | 'delivering' | 'delivered' | 'cancelled';
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  received: ['preparing', 'cancelled'],
  preparing: ['delivering', 'cancelled'],
  delivering: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};
const toCents = (value: string | number) => Math.round(Number(value) * 100);

@Injectable()
export class OrdersService {
  constructor(private readonly db: DatabaseService) {}
  async list(
    customer?: string,
    restaurant?: string,
    status?: string,
    limit = 50,
    offset = 0,
  ) {
    limit = Number.isInteger(limit) ? limit : 50;
    offset = Number.isInteger(offset) ? offset : 0;
    const clauses: string[] = [];
    const values: unknown[] = [];
    for (const [column, value] of [
      ['customer_id', customer],
      ['restaurant_id', restaurant],
      ['order_status', status],
    ]) {
      if (value) {
        values.push(value);
        clauses.push(`${column}=$${values.length}`);
      }
    }
    return (
      await this.db.query(
        `SELECT * FROM orders ${clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''} ORDER BY ordered_at DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
        [...values, Math.min(Math.max(limit, 1), 100), Math.max(offset, 0)],
      )
    ).rows;
  }
  async find(orderId: string) {
    const order = requireRow(
      (await this.db.query('SELECT * FROM orders WHERE order_id=$1', [orderId]))
        .rows[0],
      'order',
    );
    const [itemsResult, paymentResult, historyResult] = await Promise.all([
      this.db.query(
        `SELECT i.*, COALESCE(json_agg(o) FILTER (WHERE o.order_item_option_id IS NOT NULL), '[]') options FROM order_items i LEFT JOIN order_item_options o ON o.order_item_id=i.order_item_id WHERE i.order_id=$1 GROUP BY i.order_item_id`,
        [orderId],
      ),
      this.db.query('SELECT * FROM payments WHERE order_id=$1', [orderId]),
      this.db.query(
        'SELECT * FROM order_status_history WHERE order_id=$1 ORDER BY created_at',
        [orderId],
      ),
    ]);
    return {
      ...order,
      items: itemsResult.rows,
      payment: paymentResult.rows[0] ?? null,
      status_history: historyResult.rows,
    };
  }
  async create(dto: CreateOrderDto) {
    try {
      const orderId = id('ORD', 20);
      const orderNumber = `FD-${randomUUID().replace(/-/g, '').slice(0, 20).toUpperCase()}`;
      await this.db.transaction(async (client) => {
        const address = (
          await client.query<AddressRow>(
            'SELECT customer_id FROM addresses WHERE address_id=$1',
            [dto.address_id],
          )
        ).rows[0];
        if (!address || address.customer_id !== dto.customer_id)
          throw new BadRequestException('ที่อยู่ไม่ใช่ของลูกค้ารายนี้');
        let subtotalCents = 0;
        const prepared: Array<{
          source: CreateOrderDto['items'][number];
          menu: MenuRow;
          options: OptionRow[];
          unit: number;
        }> = [];
        for (const item of dto.items) {
          const menu = (
            await client.query<MenuRow>(
              'SELECT * FROM menu_items WHERE menu_item_id=$1 AND is_available=true',
              [item.menu_item_id],
            )
          ).rows[0];
          if (!menu || menu.restaurant_id !== dto.restaurant_id)
            throw new BadRequestException(
              `เมนู ${item.menu_item_id} ไม่ถูกต้องหรือไม่พร้อมขาย`,
            );
          const optionIds = [...new Set(item.option_ids ?? [])];
          const options = optionIds.length
            ? (
                await client.query<OptionRow>(
                  `SELECT o.*, g.title group_title, g.group_id, g.selection_type, g.min_select, g.max_select, g.is_required FROM customization_options o JOIN customization_groups g ON g.group_id=o.group_id WHERE o.option_id=ANY($1) AND o.is_active=true AND g.is_active=true AND g.menu_item_id=$2`,
                  [optionIds, item.menu_item_id],
                )
              ).rows
            : [];
          if (options.length !== optionIds.length)
            throw new BadRequestException(
              `ตัวเลือกของเมนู ${item.menu_item_id} ไม่ถูกต้อง`,
            );
          const counts = new Map<string, number>();
          options.forEach((o) =>
            counts.set(o.group_id, (counts.get(o.group_id) ?? 0) + 1),
          );
          for (const option of options)
            if ((counts.get(option.group_id) ?? 0) > option.max_select)
              throw new BadRequestException(
                `เลือก ${option.group_title} เกินจำนวน`,
              );
          const required = (
            await client.query<RequiredGroupRow>(
              'SELECT group_id,title,min_select FROM customization_groups WHERE menu_item_id=$1 AND is_active=true AND is_required=true',
              [item.menu_item_id],
            )
          ).rows;
          for (const group of required)
            if ((counts.get(group.group_id) ?? 0) < group.min_select)
              throw new BadRequestException(`กรุณาเลือก ${group.title}`);
          const unitCents =
            toCents(menu.base_price) +
            options.reduce((sum, o) => sum + toCents(o.extra_price), 0);
          const unit = unitCents / 100;
          subtotalCents += unitCents * item.quantity;
          prepared.push({ source: item, menu, options, unit });
        }
        const deliveryFeeCents = toCents(dto.delivery_fee ?? 0);
        const discountCents = toCents(dto.discount ?? 0);
        if (discountCents > subtotalCents + deliveryFeeCents)
          throw new BadRequestException('ส่วนลดมากกว่ายอดรวม');
        const subtotal = subtotalCents / 100;
        const deliveryFee = deliveryFeeCents / 100;
        const discount = discountCents / 100;
        const total = (subtotalCents + deliveryFeeCents - discountCents) / 100;
        await client.query(
          `INSERT INTO orders (order_id,order_number,customer_id,restaurant_id,address_id,rider_id,subtotal,delivery_fee,discount,total,payment_method,note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
          [
            orderId,
            orderNumber,
            dto.customer_id,
            dto.restaurant_id,
            dto.address_id,
            dto.rider_id ?? null,
            subtotal,
            deliveryFee,
            discount,
            total,
            dto.payment_method,
            dto.note ?? null,
          ],
        );
        for (const entry of prepared) {
          const itemId = id('OI', 24);
          await client.query(
            `INSERT INTO order_items (order_item_id,order_id,menu_item_id,item_name_snapshot,base_price_snapshot,unit_price,quantity,line_total,special_note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [
              itemId,
              orderId,
              entry.menu.menu_item_id,
              entry.menu.name,
              entry.menu.base_price,
              entry.unit,
              entry.source.quantity,
              entry.unit * entry.source.quantity,
              entry.source.special_note ?? null,
            ],
          );
          for (const option of entry.options)
            await client.query(
              `INSERT INTO order_item_options (order_item_option_id,order_item_id,group_title_snapshot,option_name_snapshot,extra_price_snapshot) VALUES ($1,$2,$3,$4,$5)`,
              [
                id('OIO', 28),
                itemId,
                option.group_title,
                option.name,
                option.extra_price,
              ],
            );
        }
        await client.query(
          `INSERT INTO payments (payment_id,order_id,method,amount) VALUES ($1,$2,$3,$4)`,
          [id('PAY', 20), orderId, dto.payment_method, total],
        );
        await client.query(
          `INSERT INTO order_status_history (history_id,order_id,status) VALUES ($1,$2,'received')`,
          [id('HIS', 28), orderId],
        );
      });
      return this.find(orderId);
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throwDatabaseError(error);
    }
  }
  async updateStatus(orderId: string, dto: UpdateOrderStatusDto) {
    try {
      await this.db.transaction(async (client) => {
        const current = requireRow(
          (
            await client.query<{
              order_status: OrderStatus;
              rider_id: string | null;
            }>(
              'SELECT order_status, rider_id FROM orders WHERE order_id=$1 FOR UPDATE',
              [orderId],
            )
          ).rows[0],
          'order',
        );
        if (
          !ALLOWED_TRANSITIONS[current.order_status].includes(
            dto.status as OrderStatus,
          )
        ) {
          throw new BadRequestException(
            `Cannot change order from ${current.order_status} to ${dto.status}`,
          );
        }
        requireRow(
          (
            await client.query(
              'UPDATE orders SET order_status=$2 WHERE order_id=$1 RETURNING order_id',
              [orderId, dto.status],
            )
          ).rows[0],
          'order',
        );
        await client.query(
          'INSERT INTO order_status_history (history_id,order_id,status,changed_by_type,changed_by_id,note) VALUES ($1,$2,$3,$4,$5,$6)',
          [
            id('HIS', 28),
            orderId,
            dto.status,
            dto.changed_by_type,
            dto.changed_by_id ?? null,
            dto.note ?? null,
          ],
        );
        if (
          current.rider_id &&
          ['delivered', 'cancelled'].includes(dto.status)
        ) {
          await client.query(
            `UPDATE riders SET status=CASE WHEN EXISTS (
              SELECT 1 FROM orders WHERE rider_id=$1 AND order_id<>$2
                AND order_status NOT IN ('delivered','cancelled')
            ) THEN 'assigned' ELSE 'available' END WHERE rider_id=$1`,
            [current.rider_id, orderId],
          );
        }
      });
      return this.find(orderId);
    } catch (error) {
      throwDatabaseError(error);
    }
  }
  async updatePayment(orderId: string, dto: UpdatePaymentDto) {
    try {
      const paidAt = dto.status === 'paid' ? new Date() : null;
      return await this.db.transaction(async (client) => {
        const payment = requireRow(
          (
            await client.query<PaymentRow>(
              'UPDATE payments SET status=$2,transaction_ref=COALESCE($3,transaction_ref),paid_at=$4 WHERE order_id=$1 RETURNING *',
              [orderId, dto.status, dto.transaction_ref ?? null, paidAt],
            )
          ).rows[0],
          'payment',
        );
        await client.query(
          'UPDATE orders SET payment_status=$2 WHERE order_id=$1',
          [orderId, dto.status],
        );
        return payment;
      });
    } catch (error) {
      throwDatabaseError(error);
    }
  }

  async updateRider(orderId: string, dto: UpdateOrderRiderDto) {
    try {
      await this.db.transaction(async (client) => {
        const current = requireRow(
          (
            await client.query(
              'SELECT rider_id, order_status FROM orders WHERE order_id=$1 FOR UPDATE',
              [orderId],
            )
          ).rows[0] as
            { rider_id: string | null; order_status: string } | undefined,
          'order',
        );
        if (['delivered', 'cancelled'].includes(current.order_status)) {
          throw new BadRequestException(
            'ไม่สามารถเปลี่ยนไรเดอร์ของออเดอร์ที่สิ้นสุดแล้ว',
          );
        }

        const riderId = dto.rider_id || null;
        if (riderId) {
          const rider = requireRow(
            (
              await client.query(
                'SELECT rider_id, status FROM riders WHERE rider_id=$1 FOR UPDATE',
                [riderId],
              )
            ).rows[0] as { rider_id: string; status: string } | undefined,
            'rider',
          );
          if (rider.status !== 'available' && riderId !== current.rider_id) {
            throw new BadRequestException(
              'ไรเดอร์ออฟไลน์ ไม่สามารถมอบหมายงานได้',
            );
          }
        }

        await client.query('UPDATE orders SET rider_id=$2 WHERE order_id=$1', [
          orderId,
          riderId,
        ]);
        if (riderId) {
          await client.query(
            "UPDATE riders SET status='assigned' WHERE rider_id=$1",
            [riderId],
          );
        }
        if (current.rider_id && current.rider_id !== riderId) {
          await client.query(
            `UPDATE riders SET status=CASE WHEN EXISTS (
              SELECT 1 FROM orders
              WHERE rider_id=$1 AND order_status NOT IN ('delivered','cancelled')
            ) THEN 'assigned' ELSE 'available' END WHERE rider_id=$1`,
            [current.rider_id],
          );
        }
      });
      return this.find(orderId);
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throwDatabaseError(error);
    }
  }

  async remove(orderId: string) {
    try {
      return await this.db.transaction(async (client) => {
        await client.query('DELETE FROM payments WHERE order_id=$1', [orderId]);
        const order = requireRow(
          (
            await client.query<DeletedOrderRow>(
              'DELETE FROM orders WHERE order_id=$1 RETURNING order_id, order_number',
              [orderId],
            )
          ).rows[0],
          'order',
        );
        return { ...order, deleted: true };
      });
    } catch (error) {
      throwDatabaseError(error);
    }
  }
}
