export type DailyScanPoint = {
  date: string;
  count: number;
};

export type TopQrCode = {
  name: string;
  slug: string;
  scans: number;
};

export type AnalyticsOverview = {
  totalQrCodes: number;
  totalScans: number;
  scansLast30Days: number;
  topCountry: string;
  dailyScans: DailyScanPoint[];
  topQrCodes: TopQrCode[];
};
