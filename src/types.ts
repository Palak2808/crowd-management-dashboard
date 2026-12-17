export interface SiteZone {
  zoneId: string;
  name: string;
  securityLevel?: string;
}
export interface Site {
  siteId: string;
  name: string;
  timezone: string;
  country?: string;
  city?: string;
  zones?: SiteZone[];
}
export interface EntryRecord {
  personId: string;
  personName: string;
  zoneId?: string;
  zoneName?: string;
  severity?: string;
  entryUtc?: number;
  entryLocal?: string;
  exitUtc?: number | null;
  exitLocal?: string | null;
  dwellMinutes?: number | null;
}
export interface PageResult {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryRecord[];
}
export interface SeriesPoint {
  hour?: string;
  timestamp?: number;
  time?: string;
  count?: number;
  occupancy?: number;
  male?: number;
  female?: number;
  [key: string]: unknown;
}
