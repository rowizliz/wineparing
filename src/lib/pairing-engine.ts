// ===== SÉLECTION — Sommelier-Grade Wine Pairing Engine =====
// Migrated from prototype (Menu Nhà Hàng/app.js)

export interface WineData {
  id: string;
  name: string;
  type: string; // red, white, rosé, sparkling
  price: number;
  pairingTags: string[];
  characteristics?: {
    dryness?: number;
    body?: number;
    tannin?: number;
    acidity?: number;
  };
}

export interface DishData {
  id: string;
  name: string;
  price: number;
  pairingTags: string[];
  suggestedWineIds?: string[];
}

export interface PairingResult {
  wine: WineData;
  score: number;
}

// Sommelier pairing matrix — mỗi loại protein/phong cách nấu có điểm cho từng loại rượu
const PROTEIN_WINE_MATRIX: Record<string, Record<string, number>> = {
  seafood:   { white: 8, rosé: 5, sparkling: 6, red: 1 },
  fish:      { white: 9, rosé: 4, sparkling: 4, red: 1 },
  oyster:    { white: 9, sparkling: 8, rosé: 3, red: 0 },
  'red-meat': { red: 9, rosé: 2, white: 1, sparkling: 1 },
  steak:     { red: 10, rosé: 1, white: 0, sparkling: 0 },
  lamb:      { red: 9, rosé: 3, white: 1, sparkling: 0 },
  pork:      { red: 6, white: 5, rosé: 6, sparkling: 3 },
  poultry:   { red: 5, white: 6, rosé: 6, sparkling: 4 },
  duck:      { red: 8, rosé: 3, white: 2, sparkling: 1 },
  vegetable: { white: 7, rosé: 6, sparkling: 5, red: 3 },
  appetizer: { sparkling: 8, white: 7, rosé: 7, red: 3 },
  salad:     { white: 8, rosé: 7, sparkling: 5, red: 2 },
  dessert:   { sparkling: 6, rosé: 3, white: 4, red: 1 },
};

// Cooking method modifiers — ảnh hưởng đến body/weight yêu cầu của rượu
const COOKING_MODIFIERS: Record<string, {
  bodyMin?: number;
  bodyMax?: number;
  tanninBonus?: number;
  acidBonus?: number;
  sweetBonus?: number;
  priceBonus?: number;
}> = {
  grilled:  { bodyMin: 3, tanninBonus: 1 },
  stew:     { bodyMin: 3.5, tanninBonus: 0.5 },
  rich:     { bodyMin: 3, tanninBonus: 0.5 },
  light:    { bodyMax: 3.5, acidBonus: 1 },
  spicy:    { acidBonus: 1.5, sweetBonus: 1 },
  premium:  { priceBonus: 1 },
};

/**
 * Calculate pairing score between a dish and a wine (0-100)
 */
export function getPairingScore(dish: DishData, wine: WineData): number {
  // Explicit curated match = highest priority
  if (dish.suggestedWineIds?.includes(wine.id)) return 100;

  const dt = dish.pairingTags || [];
  if (dt.length === 0) return 0;

  // Only consider wines ≤ 3M
  if (wine.price > 3000000) return 0;

  let score = 0;

  // 1. PROTEIN-WINE TYPE COMPATIBILITY (max ~30 pts)
  let proteinScore = 0;
  let proteinCount = 0;
  dt.forEach(tag => {
    const matrix = PROTEIN_WINE_MATRIX[tag];
    if (matrix) {
      proteinScore += (matrix[wine.type] || 0);
      proteinCount++;
    }
  });
  if (proteinCount > 0) score += Math.round((proteinScore / proteinCount) * 3);

  // 2. COOKING METHOD & BODY MATCHING (max ~20 pts)
  let bodyScore = 20;
  const wineBody = wine.characteristics?.body ?? 3;
  const wineTannin = wine.characteristics?.tannin ?? 2;
  const wineAcidity = wine.characteristics?.acidity ?? 3;

  dt.forEach(tag => {
    const mod = COOKING_MODIFIERS[tag];
    if (mod) {
      if (mod.bodyMin && wineBody < mod.bodyMin) bodyScore -= 5;
      if (mod.bodyMax && wineBody > mod.bodyMax) bodyScore -= 5;
      if (mod.tanninBonus && wineTannin >= 3) bodyScore += mod.tanninBonus * 2;
      if (mod.acidBonus && wineAcidity >= 3.5) bodyScore += mod.acidBonus * 2;
    }
  });
  score += Math.min(bodyScore, 25);

  // 3. TAG OVERLAP BONUS (max ~20 pts)
  const wt = wine.pairingTags || [];
  const matched = dt.filter(t => wt.includes(t)).length;
  score += Math.round((matched / Math.max(dt.length, 1)) * 20);

  // 4. PRICE TIER APPROPRIATENESS (max ~10 pts)
  const dishPrice = dish.price || 200000;
  const ratio = wine.price / dishPrice;
  if (ratio >= 0.5 && ratio <= 3) score += 10;
  else if (ratio >= 0.3 && ratio <= 5) score += 5;

  // 5. SOMMELIER PENALTY
  if (wine.type === 'red' && (dt.includes('oyster') || (dt.includes('seafood') && dt.includes('light')))) {
    score -= 15;
  }
  if ((wine.type === 'white' || wine.type === 'sparkling') && dt.includes('steak')) {
    score -= 10;
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Get top wine suggestions for a dish
 */
export function getSuggestedWines(
  dish: DishData,
  wines: WineData[],
  limit: number = 5
): PairingResult[] {
  const results = wines
    .filter(w => w.pairingTags && w.pairingTags.length > 0)
    .map(w => ({ wine: w, score: getPairingScore(dish, w) }))
    .sort((a, b) => b.score - a.score)
    .filter(s => s.score > 25);

  return results.slice(0, Math.max(3, Math.min(limit, results.length)));
}

/**
 * Get similar wines based on type, country, tags, price
 */
export function getSimilarWines(
  wine: WineData & { country?: string },
  allWines: (WineData & { country?: string })[],
  limit: number = 3
): (WineData & { country?: string })[] {
  return allWines
    .filter(w => w.id !== wine.id)
    .map(w => {
      let s = 0;
      if (w.type === wine.type) s += 3;
      if (w.country === wine.country) s += 2;
      s += (w.pairingTags || []).filter(t => (wine.pairingTags || []).includes(t)).length;
      if (Math.abs(w.price - wine.price) / wine.price < 0.3) s += 2;
      return { wine: w, score: s };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(s => s.wine);
}
