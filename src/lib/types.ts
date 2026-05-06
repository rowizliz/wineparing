// Shared types for the Sélection ecosystem

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  phone: string | null;
  logoUrl: string | null;
}

export interface MenuItem {
  id: string;
  name: string;
  nameEn: string | null;
  category: string;
  categoryIcon: string | null;
  price: number;
  priceUnit: string | null;
  description: string | null;
  descriptionEn: string | null;
  imageUrl: string | null;
  pairingTags: string[];
}

export interface Wine {
  id: string;
  name: string;
  country: string;
  countryFlag: string | null;
  region: string;
  type: string;
  grapes: string[];
  vintage: string | null;
  abv: string | null;
  price: number;
  description: string | null;
  imageUrl: string | null;
  servingTemp: string | null;
  tastingNotes: string[];
  characteristics: Record<string, number> | null;
  foodPairing: string[];
  pairingTags: string[];
}
