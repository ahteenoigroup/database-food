# Food Delivery REST API

NestJS REST API อ้างอิง schema PostgreSQL/Supabase ใน `supa.sql`

## เริ่มใช้งาน

1. รัน `supa.sql` ใน Supabase SQL Editor
2. คัดลอก `.env.example` เป็น `.env` แล้วแทน `YOUR_PERCENT_ENCODED_PASSWORD` ด้วยรหัสผ่านฐานข้อมูล หากรหัสผ่านมีอักขระพิเศษต้อง percent-encode ก่อน
3. รันคำสั่ง:

```bash
npm install
npm run start:dev
```

Base URL คือ `http://localhost:3000/api` ระบบจะเปิด CORS และตรวจ request body อัตโนมัติ

## Endpoints

| Method | Path | รายละเอียด |
|---|---|---|
| GET/POST | `/api/categories` | รายการ/สร้างหมวดหมู่ |
| GET/PATCH/DELETE | `/api/categories/:id` | อ่าน/แก้ไข/ลบหมวดหมู่ |
| GET/POST | `/api/restaurants` | รายการ/สร้างร้าน (`category_id`, `popular`) |
| GET/PATCH/DELETE | `/api/restaurants/:id` | รายละเอียดร้านพร้อมเมนู/แก้ไข/ลบ |
| GET/POST | `/api/menu-items` | รายการ/สร้างเมนู (`restaurant_id`, `category`) |
| GET/PATCH/DELETE | `/api/menu-items/:id` | เมนูพร้อม customization/แก้ไข/ลบ |
| GET/POST | `/api/customers` | รายการ/สร้างลูกค้า |
| GET/PATCH/DELETE | `/api/customers/:id` | อ่าน/แก้ไข/ลบลูกค้า |
| GET/POST | `/api/addresses` | รายการ/สร้างที่อยู่ (`customer_id`) |
| GET/PATCH/DELETE | `/api/addresses/:id` | อ่าน/แก้ไข/ลบที่อยู่ |
| GET/POST | `/api/riders` | รายการ/สร้างไรเดอร์ (`status`) |
| GET/PATCH/DELETE | `/api/riders/:id` | อ่าน/แก้ไข/ลบไรเดอร์ |
| GET/POST | `/api/orders` | รายการ/สร้างออเดอร์ (`customer_id`, `restaurant_id`, `status`) |
| GET | `/api/orders/:id` | ออเดอร์พร้อม items, payment และ history |
| PATCH | `/api/orders/:id/status` | เปลี่ยนสถานะและบันทึก history |
| PATCH | `/api/orders/:id/payment` | เปลี่ยนสถานะการชำระเงิน |
| PATCH | `/api/orders/:id/rider` | มอบหมายหรือยกเลิกไรเดอร์ (`rider_id`) |
| DELETE | `/api/orders/:id` | ลบออเดอร์ถาวร รวม payment, items, options และ history |

## ตัวอย่างสร้างออเดอร์

```json
{
  "customer_id": "CUS000001",
  "restaurant_id": "RES001",
  "address_id": "ADDR000001",
  "delivery_fee": 20,
  "discount": 0,
  "payment_method": "QR PromptPay",
  "items": [
    {
      "menu_item_id": "MENU101",
      "quantity": 2,
      "option_ids": ["OPT002", "OPT005"],
      "special_note": "ไม่ใส่ถั่ว"
    }
  ]
}
```

ราคาสินค้าและตัวเลือกจะอ่านจากฐานข้อมูลฝั่ง server และการสร้าง order/items/payment/history ทำใน transaction เดียวกัน
