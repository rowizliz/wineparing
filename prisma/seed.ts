import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

type RawMenuItem = {
  id?: string;
  name: string;
  nameEn?: string;
  category: string;
  categoryIcon?: string;
  price?: number;
  priceUnit?: string;
  priceText?: string;
  description?: string;
  descriptionEn?: string;
  image?: string;
  pairingTags?: string[];
  suggestedWineIds?: string[];
};

type RawWine = {
  id?: string;
  name: string;
  country: string;
  countryFlag?: string;
  region: string;
  type: string;
  grapes?: string[];
  vintage?: string;
  abv?: string;
  price?: number;
  description?: string;
  image?: string;
  servingTemp?: string;
  tastingNotes?: string[];
  characteristics?: Record<string, number>;
  foodPairing?: string[];
  pairingTags?: string[];
};

function findWorkspaceDir(): string {
  return path.resolve(process.cwd(), '..');
}

function findMenuProjectDir(workspaceDir: string): string {
  const candidates = fs.readdirSync(workspaceDir, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .filter(name => name.toLowerCase().includes('menu'));

  for (const name of candidates) {
    const dir = path.join(workspaceDir, name);
    if (fs.existsSync(path.join(dir, 'data', 'menu.js')) && fs.existsSync(path.join(dir, 'data', 'wines.js'))) {
      return dir;
    }
  }

  throw new Error('Cannot find original Menu Nhà Hàng directory with data/menu.js and data/wines.js');
}

function loadConstFromJs<T>(filePath: string, constName: string): T {
  const code = fs.readFileSync(filePath, 'utf8');
  // Original files are plain JS with `const MENU = [...]` / `const WINES = [...]`.
  // Evaluate in an isolated function scope and return the requested const.
  return new Function(`${code}\nreturn ${constName};`)() as T;
}

const PAIRING_WINE_IDS = new Set([
  '56-ladera-sauvignon',
  '57-ladera-chardonnay',
  '58-ladera-cabernet',
  '59-ladera-merlot',
  '20-bervini-brut',
  '23-truffle-hunter-rose',
  '61-odfjell-carmenere',
  '25-958-santero-asti',
  '31-masso-antico',
  '27-pipoli-rosato',
  '26-pipoli-bianco',
  '28-pipoli-doc',
  '1-pavillon-trianon-white',
  '2-pavillon-trianon-red',
  '62-odfjell-orzada-tannat',
  '33-sua-maesta-primitivo',
  '10-des-tourelles',
  '8-bott-freres-rose',
  '12-franc-pipeau',
  '13-tempo-angelus',
  '15-clos-lunelles',
  '51-eremo-gold',
  '69-rue-333',
  '7-carbonnieux',
]);

function stableId(prefix: string, index: number, fallbackName: string): string {
  const slug = fallbackName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
  return `${prefix}-${index + 1}-${slug}`;
}

async function main() {
  console.log('🌱 Seeding database from original prototype data...');

  const workspaceDir = findWorkspaceDir();
  const menuProjectDir = findMenuProjectDir(workspaceDir);
  const menuFile = path.join(menuProjectDir, 'data', 'menu.js');
  const winesFile = path.join(menuProjectDir, 'data', 'wines.js');

  const rawMenu = loadConstFromJs<RawMenuItem[]>(menuFile, 'MENU');
  const rawWines = loadConstFromJs<RawWine[]>(winesFile, 'WINES');

  console.log(`📦 Source menu items: ${rawMenu.length}`);
  console.log(`🍷 Source wines: ${rawWines.length}`);

  await prisma.pairingLog.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.wine.deleteMany();
  await prisma.restaurant.deleteMany();

  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'Nhà Hàng Ngọc Bội',
      slug: 'ngoc-boi',
      address: '61 Cách Mạng Tháng 8, P. Trung Dũng, Biên Hòa',
      phone: null,
      isActive: true,
    },
  });
  console.log(`✅ Restaurant: ${restaurant.name} (${restaurant.slug})`);

  const createdWines = await Promise.all(
    rawWines.map((w, index) => prisma.wine.create({
      data: {
        id: w.id || stableId('wine', index, w.name),
        name: w.name,
        country: w.country || '',
        countryFlag: w.countryFlag || null,
        region: w.region || '',
        type: w.type || 'red',
        grapes: JSON.stringify(w.grapes || []),
        vintage: w.vintage || null,
        abv: w.abv || null,
        price: Number(w.price || 0),
        description: w.description || null,
        imageUrl: w.image ? `/wine-images/${w.image}` : null,
        servingTemp: w.servingTemp || null,
        tastingNotes: JSON.stringify(w.tastingNotes || []),
        characteristics: w.characteristics ? JSON.stringify(w.characteristics) : null,
        foodPairing: JSON.stringify(w.foodPairing || []),
        pairingTags: JSON.stringify(w.pairingTags || []),
        isPairingWine: w.id ? PAIRING_WINE_IDS.has(w.id) : Number(w.price || 0) <= 3000000,
        isActive: true,
        sortOrder: index + 1,
      },
    }))
  );
  console.log(`✅ Wines: ${createdWines.length} sản phẩm`);

  const createdItems = await Promise.all(
    rawMenu.map((item, index) => prisma.menuItem.create({
      data: {
        id: item.id || stableId('menu', index, item.name),
        restaurantId: restaurant.id,
        name: item.name,
        nameEn: item.nameEn || null,
        category: item.category || 'Khác',
        categoryIcon: item.categoryIcon || null,
        price: Number(item.price || 0),
        priceUnit: item.priceUnit || (item.priceText && !item.price ? item.priceText : null),
        description: item.description || null,
        descriptionEn: item.descriptionEn || null,
        imageUrl: item.image ? `/menu-images/${item.image}` : null,
        pairingTags: JSON.stringify(item.pairingTags || []),
        isAvailable: true,
        sortOrder: index + 1,
      },
    }))
  );
  console.log(`✅ Menu items: ${createdItems.length} món`);

  const withImages = rawMenu.filter(item => item.image).length;
  console.log(`🖼️ Menu items with image: ${withImages}/${rawMenu.length}`);
  console.log('🎉 Seed completed from full prototype data!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
