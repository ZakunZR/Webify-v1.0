export interface PlatformInfo {
  name: string;
  confidence: number;
  evidence: string;
}

export interface LanguageInfo {
  name: string;
  percentageEstimate: number;
  role: string;
}

export interface LibraryInfo {
  name: string;
  type: string;
}

export interface ThemeInfo {
  name: string;
  id?: string;
}

export interface ScanResult {
  detected: boolean;
  siteName: string;
  url: string;
  platform: PlatformInfo;
  languages: LanguageInfo[];
  frameworksAndLibraries: LibraryInfo[];
  hostingAndCdn: string;
  analyticsAndTrackers: string[];
  summary: string;
  theme?: ThemeInfo | null;
  resolvedIp?: string;
  ipAsn?: string;
  ipIsp?: string;
  ipOrg?: string;
  ipCountry?: string;
  ipCity?: string;
  dnsRecords?: {
    mx?: string[];
    ns?: string[];
    a?: string[];
  } | null;
}

export interface ScanHistoryItem {
  id: string;
  url: string;
  timestamp: string;
  siteName: string;
  platform: string;
  result: ScanResult;
}
