import { addDoc, collection } from 'firebase/firestore';
import { getFirebaseServices } from './firebase';
import { AnalyticsEvent, AnalyticsSummary, DeviceCategory } from '../types';

const VISITOR_KEY = 'pf_anon_vid';
const SESSION_KEY = 'pf_anon_sid';

export function detectDeviceCategory(
  userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '',
  screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1280
): DeviceCategory {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet';
  }
  if (/mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  if (screenWidth > 0 && screenWidth < 640) return 'mobile';
  if (
    screenWidth >= 640 &&
    screenWidth < 1024 &&
    typeof window !== 'undefined' &&
    'ontouchstart' in window
  ) {
    return 'tablet';
  }
  return 'desktop';
}

export function normalizeReferrer(
  referrerUrl = typeof document !== 'undefined' ? document.referrer : '',
  currentHost = typeof window !== 'undefined' ? window.location.hostname : ''
): string {
  if (!referrerUrl) return 'Direct';
  try {
    const parsed = new URL(referrerUrl);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const selfHost = currentHost.replace(/^www\./, '').toLowerCase();
    if (!host || host === selfHost) return 'Direct';
    if (host === 't.co') return 'x.com';
    if (host === 'l.instagram.com') return 'instagram.com';
    if (host === 'lm.facebook.com' || host === 'l.facebook.com') {
      return 'facebook.com';
    }
    return host.slice(0, 120);
  } catch {
    return 'Direct';
  }
}

function generateAnonymousToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
}

function getOrCreateToken(storage: Storage | undefined, key: string): string {
  if (!storage) return generateAnonymousToken();
  try {
    const existing = storage.getItem(key);
    if (existing && existing.length >= 8 && existing.length <= 64) {
      return existing;
    }
    const created = generateAnonymousToken();
    storage.setItem(key, created);
    return created;
  } catch {
    return generateAnonymousToken();
  }
}

let lastTrackedPath = '';
let lastTrackedTime = 0;

export async function trackPageView(rawPath: string): Promise<void> {
  const path = (rawPath || '/').split('?')[0].slice(0, 200) || '/';
  if (path.startsWith('/admin')) return;

  const now = Date.now();
  if (path === lastTrackedPath && now - lastTrackedTime < 3000) {
    return;
  }
  lastTrackedPath = path;
  lastTrackedTime = now;

  const services = getFirebaseServices();
  if (!services) return;

  const visitorId = getOrCreateToken(
    typeof localStorage !== 'undefined' ? localStorage : undefined,
    VISITOR_KEY
  );
  const sessionId = getOrCreateToken(
    typeof sessionStorage !== 'undefined' ? sessionStorage : undefined,
    SESSION_KEY
  );

  const event: Omit<AnalyticsEvent, 'id'> = {
    type: 'pageview',
    path,
    referrer: normalizeReferrer(),
    device: detectDeviceCategory(),
    date: new Date(now).toISOString().slice(0, 10),
    visitorId,
    sessionId,
    createdAtMs: now,
  };

  try {
    await addDoc(collection(services.db, 'analyticsEvents'), event);
  } catch {
    // Analytics must never interrupt public navigation
  }
}

export function aggregateAnalytics(
  events: AnalyticsEvent[],
  rangeDays?: number
): AnalyticsSummary {
  const now = Date.now();
  const cutoff = rangeDays ? now - rangeDays * 24 * 60 * 60 * 1000 : 0;
  const filtered = cutoff
    ? events.filter((e) => (e.createdAtMs || 0) >= cutoff)
    : events;

  const uniqueVisitorIds = new Set<string>();
  const uniqueSessionIds = new Set<string>();

  const dailyMap = new Map<string, { sessions: Set<string>; pageViews: number }>();
  const pageMap = new Map<string, { views: number; visitors: Set<string> }>();
  const referrerMap = new Map<string, Set<string>>();
  const deviceMap = new Map<DeviceCategory, Set<string>>([
    ['desktop', new Set()],
    ['mobile', new Set()],
    ['tablet', new Set()],
  ]);

  for (const ev of filtered) {
    const vid = ev.visitorId || 'anon';
    const sid = ev.sessionId || vid;
    uniqueVisitorIds.add(vid);
    uniqueSessionIds.add(sid);

    const dateKey =
      ev.date || new Date(ev.createdAtMs || now).toISOString().slice(0, 10);
    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, { sessions: new Set(), pageViews: 0 });
    }
    const dayEntry = dailyMap.get(dateKey)!;
    dayEntry.sessions.add(sid);
    dayEntry.pageViews += 1;

    const pagePath = ev.path || '/';
    if (!pageMap.has(pagePath)) {
      pageMap.set(pagePath, { views: 0, visitors: new Set() });
    }
    const pageEntry = pageMap.get(pagePath)!;
    pageEntry.views += 1;
    pageEntry.visitors.add(vid);

    const ref = ev.referrer || 'Direct';
    if (!referrerMap.has(ref)) {
      referrerMap.set(ref, new Set());
    }
    referrerMap.get(ref)!.add(sid);

    const dev: DeviceCategory =
      ev.device === 'mobile' || ev.device === 'tablet' ? ev.device : 'desktop';
    deviceMap.get(dev)!.add(sid);
  }

  const visitorsOverTime = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({
      date,
      visitors: data.sessions.size,
      pageViews: data.pageViews,
    }));

  const topPages = Array.from(pageMap.entries())
    .map(([path, data]) => ({
      path,
      views: data.views,
      uniqueVisitors: data.visitors.size,
    }))
    .sort((a, b) => b.views - a.views);

  const referrers = Array.from(referrerMap.entries())
    .map(([source, sessions]) => ({ source, count: sessions.size }))
    .sort((a, b) => b.count - a.count);

  const totalDeviceSessions = Array.from(deviceMap.values()).reduce(
    (sum, s) => sum + s.size,
    0
  );
  const devices = (['desktop', 'mobile', 'tablet'] as DeviceCategory[]).map(
    (device) => {
      const count = deviceMap.get(device)?.size || 0;
      const percentage =
        totalDeviceSessions > 0
          ? Math.round((count / totalDeviceSessions) * 100)
          : 0;
      return { device, count, percentage };
    }
  );

  return {
    totalVisitors: uniqueSessionIds.size,
    uniqueVisitors: uniqueVisitorIds.size,
    pageViews: filtered.length,
    visitorsOverTime,
    topPages,
    referrers,
    devices,
  };
}
