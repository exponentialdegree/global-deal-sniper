export type Platform = 'AliExpress' | 'Temu' | 'Jumia' | 'Konga';

export interface Deal {
  brand_model: string;
  price_estimate: string;
  benchmark_rival: string;
  why_winner: string;
  search_term: string;
  rating: number;
  platform: Platform;
  currency: 'USD' | 'NGN';
  delivery_estimate: string;
  pros: string[];
  cons: string[];
  review_summary: string;
}