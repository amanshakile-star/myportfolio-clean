export type ProjectStatus = 'COMPLETED' | 'IN_DEVELOPMENT' | 'ARCHIVED';
export type ProjectCategory = 'Web' | 'PWA' | 'Mobile';

export interface ProjectLink {
  id?: string;
  label: string;
  url: string;
  type: 'DEMO' | 'GITHUB' | 'DOCS' | 'EXTERNAL';
}

export interface ProjectImage {
  id?: string;
  url: string;
  caption?: string;
  order?: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  problem?: string;
  solution?: string;
  targetUsers?: string;
  status: ProjectStatus;
  featured: boolean;
  published: boolean;
  order: number;
  coverImage?: string;
  categoryName: ProjectCategory | string;
  architecture?: string;
  architectureDiagram?: string;
  frontendDetails?: string;
  backendDetails?: string;
  databaseDetails?: string;
  challenges?: string;
  myContributions?: string;
  technologies: string[];
  links: ProjectLink[];
  images?: ProjectImage[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string | Date;
}

export interface PortfolioSettings {
  ownerName: string;
  professionalTitle: string;
  location: string;
  university: string;
  educationField: string;
  githubUrl: string;
  telegramUrl?: string;
  telegramHandle?: string;
  email: string;
  vercelUrl: string;
  cvUrl: string;
  bio: string;
  tagline: string;
  projectsSeeded?: boolean;
  [key: string]: string | boolean | undefined;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName?: string;
}

export type DeviceCategory = 'desktop' | 'mobile' | 'tablet';

export interface AnalyticsEvent {
  id?: string;
  type: 'pageview';
  path: string;
  referrer: string;
  device: DeviceCategory;
  date: string; // YYYY-MM-DD
  visitorId: string; // anonymous random browser token (non-PII)
  sessionId: string; // anonymous random session token (non-PII)
  createdAtMs: number;
}

export interface AnalyticsSummary {
  totalVisitors: number; // total unique sessions
  uniqueVisitors: number; // distinct anonymous visitorIds
  pageViews: number; // total pageview events
  visitorsOverTime: { date: string; visitors: number; pageViews: number }[];
  topPages: { path: string; views: number; uniqueVisitors: number }[];
  referrers: { source: string; count: number }[];
  devices: { device: DeviceCategory; count: number; percentage: number }[];
}
