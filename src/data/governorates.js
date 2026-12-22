// Egypt's 27 governorates with the coordinates of each capital (approximate, for drawing and for
// straight-line distances). Geography, not statistics.
export const GOVERNORATES = [
  { key: 'cairo', ar: 'القاهرة', en: 'Cairo', lat: 30.044, lon: 31.236 },
  { key: 'giza', ar: 'الجيزة', en: 'Giza', lat: 30.013, lon: 31.209 },
  { key: 'qalyubia', ar: 'القليوبية', en: 'Qalyubia', lat: 30.466, lon: 31.184 },
  { key: 'alexandria', ar: 'الإسكندرية', en: 'Alexandria', lat: 31.2, lon: 29.919 },
  { key: 'beheira', ar: 'البحيرة', en: 'Beheira', lat: 31.034, lon: 30.468 },
  { key: 'matrouh', ar: 'مطروح', en: 'Matrouh', lat: 31.354, lon: 27.237 },
  { key: 'kafr-el-sheikh', ar: 'كفر الشيخ', en: 'Kafr El Sheikh', lat: 31.111, lon: 30.94 },
  { key: 'gharbia', ar: 'الغربية', en: 'Gharbia', lat: 30.788, lon: 31.0 },
  { key: 'monufia', ar: 'المنوفية', en: 'Monufia', lat: 30.559, lon: 31.009 },
  { key: 'dakahlia', ar: 'الدقهلية', en: 'Dakahlia', lat: 31.041, lon: 31.378 },
  { key: 'damietta', ar: 'دمياط', en: 'Damietta', lat: 31.417, lon: 31.814 },
  { key: 'sharqia', ar: 'الشرقية', en: 'Sharqia', lat: 30.587, lon: 31.502 },
  { key: 'port-said', ar: 'بورسعيد', en: 'Port Said', lat: 31.266, lon: 32.302 },
  { key: 'ismailia', ar: 'الإسماعيلية', en: 'Ismailia', lat: 30.596, lon: 32.272 },
  { key: 'suez', ar: 'السويس', en: 'Suez', lat: 29.966, lon: 32.549 },
  { key: 'north-sinai', ar: 'شمال سيناء', en: 'North Sinai', lat: 31.131, lon: 33.798 },
  { key: 'south-sinai', ar: 'جنوب سيناء', en: 'South Sinai', lat: 28.241, lon: 33.622 },
  { key: 'faiyum', ar: 'الفيوم', en: 'Faiyum', lat: 29.308, lon: 30.842 },
  { key: 'beni-suef', ar: 'بني سويف', en: 'Beni Suef', lat: 29.074, lon: 31.097 },
  { key: 'minya', ar: 'المنيا', en: 'Minya', lat: 28.11, lon: 30.75 },
  { key: 'asyut', ar: 'أسيوط', en: 'Asyut', lat: 27.181, lon: 31.183 },
  { key: 'sohag', ar: 'سوهاج', en: 'Sohag', lat: 26.557, lon: 31.695 },
  { key: 'qena', ar: 'قنا', en: 'Qena', lat: 26.164, lon: 32.727 },
  { key: 'luxor', ar: 'الأقصر', en: 'Luxor', lat: 25.687, lon: 32.639 },
  { key: 'aswan', ar: 'أسوان', en: 'Aswan', lat: 24.089, lon: 32.899 },
  { key: 'red-sea', ar: 'البحر الأحمر', en: 'Red Sea', lat: 27.257, lon: 33.811 },
  { key: 'new-valley', ar: 'الوادي الجديد', en: 'New Valley', lat: 25.439, lon: 30.546 },
];

export const JEDDAH = { ar: 'جدة', en: 'Jeddah', lat: 21.485, lon: 39.192 };

// Great-circle distance in kilometres.
export function distanceKm(a, b) {
  const r = (d) => (d * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLon = r(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export const govByKey = (key) => GOVERNORATES.find((g) => g.key === key);
