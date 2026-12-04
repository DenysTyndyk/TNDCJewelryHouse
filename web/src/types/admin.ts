import type { Currency, Locale, MetalColor, MetalType, ProductImage } from './catalog';

// Decimal fields come from the API as strings ("9000.00"), like in catalog.ts

export type AdminProductListItem = {
  id: number;
  slug: string;
  name: string | null;           // uk translation; null until added
  category_id: number;
  published_at: string | null;   // null = draft
  image: ProductImage | null;
  min_price_uah: string | null;
  stock_total: number;
};

export type AdminProductPage = {
  items: AdminProductListItem[];
  total: number;
  page: number;
  page_size: number;
};

export type AdminProduct = {
  id: number;
  category_id: number;
  slug: string;
  is_featured: boolean;
  published_at: string | null;
};

export type AdminTranslation = {
  locale: Locale;
  name: string;
  description: string | null;
  meta_title: string | null;
  meta_description: string | null;
};

export type AdminPrice = {
  variant_id: number;
  currency: Currency;
  price: string;
  sale_price: string | null;
  sale_starts_at: string | null;
  sale_ends_at: string | null;
  is_manual_override: boolean;
  is_active: boolean;
};

export type AdminVariant = {
  id: number;
  product_id: number;
  sku: string;
  size: string | null;
  length_mm: number | null;
  weight: string | null;
  metal_type: MetalType | null;
  metal_color: MetalColor | null;
  fineness: number | null;
  base_price: string;
  stock_quantity: number;
  prices: AdminPrice[];          // only in GET /admin/products/{id}
};

export type AdminImage = {
  id: number;
  product_id: number;
  variant_id: number | null;
  storage_key: string;
  url: string | null;
  alt_text: string | null;
  width: number | null;
  height: number | null;
  is_primary: boolean;
  sort_order: number;
};

export type ProductGemstoneLink = {
  id: number;
  product_id: number;
  gemstone_id: number;
  variant_id: number | null;
  gemstone_type: 'Natural' | 'LabGrown';
  quantity: number;
  carat: string | null;
  cut_type: string | null;
  color_grade: string | null;
  clarity_grade: string | null;
  setting_type: string | null;
  certificate_number: string | null;
  is_center_stone: boolean;
};

export type AdminProductDetail = AdminProduct & {
  translations: AdminTranslation[];
  variants: AdminVariant[];
  images: AdminImage[];
  gemstones: ProductGemstoneLink[];
};

export type Gemstone = { id: number; slug: string; name: string; kind: string | null };

export type ExchangeRate = {
  currency: Currency;
  rate_to_uah: string;
  source: 'manual' | 'nbu';
  updated_at: string;
};

export type MarketRate = { currency: Currency; rate_to_uah: string };
