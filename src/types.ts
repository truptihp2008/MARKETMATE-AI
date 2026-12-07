export type ShopCategory =
  | 'Food / Cafe'
  | 'Grocery / Fruits'
  | 'Clothing'
  | 'Salon'
  | 'Electronics'
  | 'Other';

export type LanguageOption = 'English' | 'Kannada' | 'Hindi';

export type TabId =
  | 'home'
  | 'essentials'
  | 'shop'
  | 'create'
  | 'campaign'
  | 'customers'
  | 'offers'
  | 'results';

export interface ShopProfile {
  ownerName?: string;
  shopName: string;
  cityArea: string;
  phone?: string;
  openHours?: string;
  tagline?: string;
  category: ShopCategory;
}

export interface CustomerGroup {
  emoji: string;
  group: string;
  reason: string;
}

export interface OfferIdea {
  title: string;
  detail: string;
}

export interface PostingStep {
  timeLabel: string;
  action: string;
}

export interface VideoAdData {
  headline: string;
  priceHighlight: string;
  emojis: string[];
  callToAction: string;
}

export interface CampaignIdea {
  title: string;
  summary: string;
}

export interface GeneratedAd {
  whatsappMessage: string;
  socialMediaCaption?: string;
  whoWillBuy: CustomerGroup[];
  offerIdea: OfferIdea;
  campaignIdea?: CampaignIdea;
  bestTimeToPost: PostingStep[];
  videoAd?: VideoAdData;
}

export interface CampaignLogItem {
  id: string;
  item: string;
  dateLabel: string;
}

export interface ResultsStats {
  peopleSaw: number;
  peopleMessaged: number;
  adsCreated: number;
  lastAdItem: string;
  history?: CampaignLogItem[];
}

export interface AiTipResponse {
  encouragement: string;
  tip: string;
}
