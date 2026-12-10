// সব সময় (সেকেন্ডে), রং, লেখা আর ক্যামেরা এখানে
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION = 52;
export const LEAD = 0.2; // শব্দের আগে ছবি
export const SFX_VOLUME = 0.25;
export const SFX_TRIM_FRAMES = 3; // pop ফাইলের শুরুর নীরবতা বাদ

export const C = {
  teal: '#19E3B1', amber: '#FFB020', gold: '#FFD43B', white: '#FFFFFF', navy: '#07121F',
};

export type Key = 'chapai' | 'moulvi' | 'kurigram' | 'panchagarh';
export const DISTRICTS: {
  key: Key; rank: string; name: string; color: string; km: number; decimals: number;
  rankAt: number; nameAt: number; borderAt: number; kmAt: number; end: number;
}[] = [
  {key: 'chapai', rank: '৪', name: 'চাঁপাইনবাবগঞ্জ', color: '#9B6BFF', km: 184, decimals: 0, rankAt: 6.14, nameAt: 9.82, borderAt: 11.84, kmAt: 13.2, end: 15.8},
  {key: 'moulvi', rank: '৩', name: 'মৌলভীবাজার', color: '#FF5DA2', km: 272, decimals: 0, rankAt: 15.9, nameAt: 21.18, borderAt: 22.88, kmAt: 24.28, end: 26.85},
  {key: 'kurigram', rank: '২', name: 'কুড়িগ্রাম', color: '#33C4FF', km: 278.28, decimals: 2, rankAt: 26.96, nameAt: 29.86, borderAt: 31.3, kmAt: 32.68, end: 36.5},
  {key: 'panchagarh', rank: '১', name: 'পঞ্চগড়', color: '#A6E22E', km: 286.87, decimals: 2, rankAt: 36.62, nameAt: 41.72, borderAt: 43.2, kmAt: 44.58, end: 48.3},
];

export const INTRO = {
  hook1: 'ভারতের সাথে বেশি সীমান্ত', hook2: 'কোন ৪ জেলার?',
  bdAt: 0.14, questionAt: 0.94, indiaAt: 2.7, end: 6.0,
};
export const OUTRO = {at: 48.4, title: 'শীর্ষ চার জেলা', cta: 'সাবস্ক্রাইব করুন'};
export const CREDIT = 'Imagery © Esri · Borders: geoBoundaries (CC BY 4.0), Natural Earth';

// ক্যামেরা: [সময়, লক্ষ্য, জুম যোগ, টিল্ট, ঘোরানো]
export type Target = 'world' | 'bd' | 'india' | Key;
export const CAMERA: [number, Target, number, number, number][] = [
  [0, 'world', 0, 0, 0],
  [1.9, 'bd', -0.1, 14, 0],
  [2.5, 'bd', 0, 16, -2],
  [3.7, 'india', 0, 12, 0],
  [4.9, 'india', 0.08, 15, -3],
  [6.0, 'bd', 0.15, 20, -5],
  [8.0, 'chapai', -0.9, 25, 0],
  [10.2, 'chapai', -0.15, 32, -6],
  [15.6, 'chapai', 0.15, 35, 4],
  [17.9, 'moulvi', -1.2, 25, 8],
  [21.4, 'moulvi', -0.15, 32, 0],
  [26.6, 'moulvi', 0.15, 35, -7],
  [28.9, 'kurigram', -1.1, 25, 0],
  [30.6, 'kurigram', -0.15, 32, 6],
  [36.3, 'kurigram', 0.15, 35, -4],
  [38.6, 'panchagarh', -1.1, 25, 0],
  [42.0, 'panchagarh', -0.15, 32, -6],
  [48.0, 'panchagarh', 0.15, 36, 5],
  [50.0, 'bd', -0.1, 14, 0],
  [52, 'world', 0, 0, 0],
];
export const WORLD = {lng: 84, lat: 23, zoom: 3.9};
