# Sélection Ecosystem

Hệ sinh thái menu kỹ thuật số và gợi ý rượu vang cho nhà hàng.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: PostgreSQL + Prisma ORM
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Cấu trúc

```
src/
├── app/
│   ├── r/[slug]/        # Menu thực khách (public, quét QR)
│   ├── admin/           # Sélection admin panel (Phase 2)
│   ├── dashboard/       # Nhà hàng dashboard (Phase 2)
│   └── api/             # API routes
├── components/
│   ├── menu/            # Menu cards, category tabs, pairing
│   └── wine/            # Wine grid, detail, similar
├── lib/
│   ├── pairing-engine.ts  # Sommelier-grade wine pairing algorithm
│   ├── qr-generator.ts   # QR code generator
│   └── db.ts             # Prisma client
prisma/
├── schema.prisma        # Database schema
├── seed.ts              # Seed script
└── data/                # Seed data (wines, menu items)
```

## Setup

### 1. Install dependencies

```bash
cd selection-ecosystem
npm install
```

### 2. Database

Cần PostgreSQL chạy local hoặc dùng cloud (Supabase, Railway, Neon).

```bash
# Copy env
cp .env.example .env

# Sửa DATABASE_URL trong .env

# Push schema
npm run db:generate
npm run db:push

# Seed data
npm run db:seed
```

### 3. Run dev server

```bash
npm run dev
```

Truy cập:
- `http://localhost:3000` — Landing page
- `http://localhost:3000/r/ngoc-boi` — Menu nhà hàng Ngọc Bội

## Tính năng chính

### Thực khách (quét QR)
- Xem menu nhà hàng theo danh mục
- Nhận gợi ý rượu vang phù hợp với từng món
- Xem chi tiết rượu (tasting notes, characteristics, food pairing)
- Duyệt catalog rượu vang

### Wine Pairing Engine
- Sommelier-grade scoring algorithm
- Protein-wine type compatibility matrix
- Cooking method & body matching
- Price tier appropriateness
- Sommelier penalties (red + raw seafood, etc.)

### Multi-tenant
- Mỗi nhà hàng có slug riêng (`/r/ten-nha-hang`)
- QR code generator cho từng nhà hàng/bàn
- Shared wine catalog từ Sélection

## Phases

- [x] **Phase 1**: MVP Multi-tenant (menu + pairing)
- [ ] **Phase 2**: Admin & Dashboard
- [ ] **Phase 3**: Đặt hàng rượu
- [ ] **Phase 4**: Analytics & PWA
