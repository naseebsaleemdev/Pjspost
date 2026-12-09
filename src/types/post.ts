export type PostTemplateId =
  | 'classic'
  | 'split_showcase'
  | 'magazine_hero'
  | 'clean_card'
  | 'minimalist';

export interface PostTemplateOption {
  id: PostTemplateId;
  name: string;
  subtitle: string;
}

export const POST_TEMPLATES: PostTemplateOption[] = [
  { id: 'classic', name: 'Classic Port Deal', subtitle: 'Original PJS layout' },
  { id: 'split_showcase', name: 'Split Gallery', subtitle: 'Hero + right vertical strip' },
  { id: 'magazine_hero', name: 'Bold Full-Bleed', subtitle: 'Large hero with overlay' },
  { id: 'clean_card', name: 'Showroom Clean', subtitle: 'Light frame + top header' },
  { id: 'minimalist', name: 'Minimalist', subtitle: 'White frame + floating price' },
];

export interface CarPostData {
  templateId: PostTemplateId;
  heroImage: string;
  heroPositionY: number;
  heroZoom: number;
  detailImages: [string, string, string, string, string];
  logoImage: string;
  dealBadge: string;
  carTitleMain: string;
  carTitleHighlight: string;
  pricePrefix: string;
  priceAmount: string;
  priceSubLine1: string;
  priceSubLine2: string;
  arrivalLine1: string;
  arrivalDate: string;
  spec1Label: string;
  spec1Value: string;
  spec2Label: string;
  spec2Value: string;
  spec3Label: string;
  spec3Value: string;
  spec4Label: string;
  spec4Value: string;
  carYear: string;
  steering: string;
  color: string;
  seats: string;
  tagline: string;
  socialFb: string;
  socialIg: string;
  email: string;
  website: string;
  showBottomWatermark: boolean;
}

export interface SavedDraft {
  id: string;
  title: string;
  updatedAt: number;
  data: CarPostData;
}

export const DEFAULT_POST_DATA: CarPostData = {
  templateId: 'classic',
  heroImage: '/assets/sample-hero.jpg',
  heroPositionY: 50,
  heroZoom: 1,
  detailImages: [
    '/assets/sample-thumb-1.jpg',
    '/assets/sample-thumb-2.jpg',
    '/assets/sample-thumb-3.jpg',
    '/assets/sample-thumb-4.jpg',
    '/assets/sample-thumb-5.jpg',
  ],
  logoImage: '/assets/pjs-logo.png',
  dealBadge: 'PORT BALANCE DEAL',
  carTitleMain: 'HONDA FIT 2016',
  carTitleHighlight: 'HYBRID',
  pricePrefix: 'C&F US $',
  priceAmount: '5,610',
  priceSubLine1: 'LANDED',
  priceSubLine2: 'PRICE',
  arrivalLine1: 'Arriving Castries Port',
  arrivalDate: '12 January',
  spec1Label: 'Mileage',
  spec1Value: '89,258 km',
  spec2Label: 'Engine',
  spec2Value: '1,500 cc',
  spec3Label: 'Fuel',
  spec3Value: 'Hybrid',
  spec4Label: 'Transmission',
  spec4Value: 'Automatic',
  carYear: '2016',
  steering: 'RHD',
  color: 'Blue',
  seats: '5',
  tagline: 'Pay the balance. Get the Bill of Lading.',
  socialFb: 'PJS Venture',
  socialIg: 'PJS Venture',
  email: 'pjsventture@gmail.com',
  website: 'www.pjsventure.com',
  showBottomWatermark: false,
};

export const YARIS_CROSS_DATA: CarPostData = {
  ...DEFAULT_POST_DATA,
  heroImage: '',
  heroPositionY: 50,
  heroZoom: 1,
  detailImages: ['', '', '', '', ''],
  carTitleMain: 'TOYOTA YARIS CROSS 2022',
  carTitleHighlight: 'HYBRID',
  pricePrefix: 'C&F US $',
  priceAmount: '13,750',
  priceSubLine1: 'LANDED',
  priceSubLine2: 'PRICE',
  spec1Value: '108,537 km',
  spec2Value: '1,500 cc',
  spec3Value: 'Hybrid',
  spec4Value: 'Automatic',
  carYear: '2022',
  steering: 'RHD',
  color: 'Silver',
  seats: '5',
};

export const BLANK_VEHICLE_DATA: CarPostData = {
  ...DEFAULT_POST_DATA,
  heroImage: '',
  heroPositionY: 50,
  heroZoom: 1,
  detailImages: ['', '', '', '', ''],
  carTitleMain: '',
  carTitleHighlight: '',
  priceAmount: '',
  arrivalDate: '',
  spec1Value: '',
  spec2Value: '',
  spec3Value: '',
  spec4Value: '',
  carYear: '',
  steering: 'RHD',
  color: '',
  seats: '5',
};
