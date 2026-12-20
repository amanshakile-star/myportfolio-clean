import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getFirebaseServices } from './firebase';
import {
  INITIAL_PROJECTS,
  INITIAL_SETTINGS,
  normalizeProjectCategory,
} from '../data/initialData';
import {
  AnalyticsEvent,
  ContactMessage,
  PortfolioSettings,
  Project,
} from '../types';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      cleaned[k] = v;
    }
  }
  return cleaned;
}

function filterProjectsLocally(
  projects: Project[],
  params?: {
    category?: string;
    status?: string;
    search?: string;
    featured?: boolean;
    includeUnpublished?: boolean;
  }
): Project[] {
  let result = [...projects].map((p) => ({
    ...p,
    categoryName: normalizeProjectCategory(p.categoryName),
  }));

  if (!params?.includeUnpublished) {
    result = result.filter((p) => p.published !== false);
  }
  if (params?.featured) {
    result = result.filter((p) => p.featured);
  }
  if (params?.category && params.category.toLowerCase() !== 'all') {
    const targetCat = normalizeProjectCategory(params.category);
    result = result.filter(
      (p) => normalizeProjectCategory(p.categoryName) === targetCat
    );
  }
  if (params?.status && params.status !== 'ALL') {
    result = result.filter((p) => p.status === params.status);
  }
  if (params?.search) {
    const s = params.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(s) ||
        p.summary.toLowerCase().includes(s) ||
        p.description.toLowerCase().includes(s) ||
        p.technologies.some((t) => t.toLowerCase().includes(s))
    );
  }
  return result.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

function resolveCoverImage(slug: string, rawCover?: string): string | undefined {
  if (
    slug === 'aqua-link' &&
    (!rawCover || rawCover.includes('photo-1548839140-29a749e1bc4e'))
  ) {
    return '/images/aqua-link-cover.jpg';
  }
  return rawCover || undefined;
}

function resolveProjectLinks(
  slug: string,
  links: Project['links']
): Project['links'] {
  if (slug === 'chessmate-ai' && !links.some((l) => l.type === 'DEMO')) {
    return [
      {
        label: 'Live Demo',
        url: 'https://chessmate-ai-d322b2534.vercel.app/',
        type: 'DEMO',
      },
      ...links,
    ];
  }
  return links;
}

function mapDocToProject(id: string, data: Record<string, unknown>): Project {
  const slug = String(data.slug || id);
  const rawLinks = Array.isArray(data.links)
    ? (data.links as Project['links'])
    : [];
  return {
    id,
    title: String(data.title || ''),
    slug,
    summary: String(data.summary || ''),
    description: String(data.description || ''),
    problem: data.problem ? String(data.problem) : undefined,
    solution: data.solution ? String(data.solution) : undefined,
    targetUsers: data.targetUsers ? String(data.targetUsers) : undefined,
    status: (data.status as Project['status']) || 'COMPLETED',
    featured: Boolean(data.featured),
    published: data.published !== false,
    order: typeof data.order === 'number' ? data.order : 999,
    coverImage: resolveCoverImage(slug, data.coverImage ? String(data.coverImage) : undefined),
    categoryName: normalizeProjectCategory(
      data.categoryName ? String(data.categoryName) : 'Web'
    ),
    architecture: data.architecture ? String(data.architecture) : undefined,
    frontendDetails: data.frontendDetails
      ? String(data.frontendDetails)
      : undefined,
    backendDetails: data.backendDetails ? String(data.backendDetails) : undefined,
    databaseDetails: data.databaseDetails
      ? String(data.databaseDetails)
      : undefined,
    myContributions: data.myContributions
      ? String(data.myContributions)
      : undefined,
    technologies: Array.isArray(data.technologies)
      ? data.technologies.map(String)
      : [],
    links: resolveProjectLinks(slug, rawLinks),
    images: Array.isArray(data.images) ? (data.images as Project['images']) : [],
    createdAt: data.createdAt ? String(data.createdAt) : undefined,
    updatedAt: data.updatedAt ? String(data.updatedAt) : undefined,
  };
}

export async function fetchProjects(params?: {
  category?: string;
  status?: string;
  search?: string;
  featured?: boolean;
  includeUnpublished?: boolean;
}): Promise<Project[]> {
  const services = getFirebaseServices();
  if (!services) {
    return filterProjectsLocally(INITIAL_PROJECTS, params);
  }

  try {
    const colRef = collection(services.db, 'projects');
    const q = params?.includeUnpublished
      ? query(colRef, orderBy('order', 'asc'))
      : query(colRef, where('published', '==', true), orderBy('order', 'asc'));

    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      const settingsSnap = await getDoc(
        doc(services.db, 'settings', 'portfolio')
      ).catch(() => null);
      const isSeeded = Boolean(settingsSnap?.data()?.projectsSeeded);
      if (isSeeded) {
        return [];
      }
      return filterProjectsLocally(INITIAL_PROJECTS, params);
    }

    const projects = snapshot.docs.map((d) =>
      mapDocToProject(d.id, d.data() as Record<string, unknown>)
    );
    return filterProjectsLocally(projects, params);
  } catch {
    return filterProjectsLocally(INITIAL_PROJECTS, params);
  }
}

export async function fetchProjectBySlug(
  slug: string
): Promise<Project | null> {
  const services = getFirebaseServices();
  if (!services) {
    return INITIAL_PROJECTS.find((p) => p.slug === slug) || null;
  }

  try {
    const q = query(
      collection(services.db, 'projects'),
      where('slug', '==', slug),
      where('published', '==', true),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const d = snap.docs[0];
      return mapDocToProject(d.id, d.data() as Record<string, unknown>);
    }

    const settingsSnap = await getDoc(
      doc(services.db, 'settings', 'portfolio')
    ).catch(() => null);
    if (settingsSnap?.data()?.projectsSeeded) {
      return null;
    }
    return INITIAL_PROJECTS.find((p) => p.slug === slug) || null;
  } catch {
    return INITIAL_PROJECTS.find((p) => p.slug === slug) || null;
  }
}

export async function fetchPortfolioSettings(): Promise<PortfolioSettings> {
  const services = getFirebaseServices();
  if (!services) return INITIAL_SETTINGS;

  try {
    const snap = await getDoc(doc(services.db, 'settings', 'portfolio'));
    if (!snap.exists()) return INITIAL_SETTINGS;
    return {
      ...INITIAL_SETTINGS,
      ...(snap.data() as Partial<PortfolioSettings>),
      cvUrl: INITIAL_SETTINGS.cvUrl,
    };
  } catch {
    return INITIAL_SETTINGS;
  }
}

export async function submitContactForm(formData: {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}): Promise<{ success: boolean; message: string; fallbackMailto?: string }> {
  if (formData.honeypot && formData.honeypot.trim().length > 0) {
    return {
      success: true,
      message: 'Your message has been received. Thank you for reaching out!',
    };
  }

  const recipient = INITIAL_SETTINGS.email;
  const mailtoSubject = encodeURIComponent(
    `[Portfolio Contact] ${formData.subject.trim()}`
  );
  const mailtoBody = encodeURIComponent(
    `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\nMessage:\n${formData.message.trim()}`
  );
  const mailtoUrl = `mailto:${recipient}?subject=${mailtoSubject}&body=${mailtoBody}`;

  const services = getFirebaseServices();
  if (services) {
    try {
      await addDoc(collection(services.db, 'contactMessages'), {
        name: formData.name.trim().slice(0, 100),
        email: formData.email.trim().slice(0, 150),
        subject: formData.subject.trim().slice(0, 150),
        message: formData.message.trim().slice(0, 3000),
        isRead: false,
        createdAt: new Date().toISOString(),
        createdAtMs: Date.now(),
      });
      return {
        success: true,
        message:
          'Message sent successfully! Thank you for reaching out — I will respond as soon as I can.',
        fallbackMailto: mailtoUrl,
      };
    } catch (err) {
      console.error('Firestore contact submission failed:', err);
    }
  }

  try {
    window.location.href = mailtoUrl;
  } catch (err) {
    console.error('Mailto fallback error:', err);
  }

  return {
    success: true,
    message:
      'Your default email client has been opened with your message addressed to abdushakuraman7@gmail.com.',
    fallbackMailto: mailtoUrl,
  };
}

// ============================================================================
// ADMIN CRUD, SETTINGS & ANALYTICS (PROTECTED BY FIRESTORE SECURITY RULES)
// ============================================================================

export async function createProject(
  input: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Project> {
  const services = getFirebaseServices();
  if (!services) {
    throw new Error('Firebase is not configured.');
  }

  const now = new Date().toISOString();
  const payload = stripUndefined({
    ...input,
    categoryName: normalizeProjectCategory(input.categoryName),
    createdAt: now,
    updatedAt: now,
  });

  const docRef = await addDoc(collection(services.db, 'projects'), payload);
  await setDoc(
    doc(services.db, 'settings', 'portfolio'),
    { projectsSeeded: true },
    { merge: true }
  );

  return { id: docRef.id, ...(payload as Omit<Project, 'id'>) };
}

export async function updateProject(
  id: string,
  input: Partial<Omit<Project, 'id' | 'createdAt'>>
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) {
    throw new Error('Firebase is not configured.');
  }

  const payload = stripUndefined({
    ...input,
    updatedAt: new Date().toISOString(),
  });
  if (input.categoryName) {
    payload.categoryName = normalizeProjectCategory(input.categoryName);
  }

  await updateDoc(doc(services.db, 'projects', id), payload);
}

export async function deleteProject(id: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) {
    throw new Error('Firebase is not configured.');
  }

  await deleteDoc(doc(services.db, 'projects', id));
}

export async function reorderProjects(
  orderedProjects: { id: string; order: number }[]
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) {
    throw new Error('Firebase is not configured.');
  }

  const batch = writeBatch(services.db);
  for (const item of orderedProjects) {
    batch.update(doc(services.db, 'projects', item.id), {
      order: item.order,
      updatedAt: new Date().toISOString(),
    });
  }
  await batch.commit();
}

export async function seedInitialProjectsToFirestore(): Promise<number> {
  const services = getFirebaseServices();
  if (!services) {
    throw new Error('Firebase is not configured.');
  }

  const existing = await getDocs(collection(services.db, 'projects'));
  const existingSlugs = new Set(
    existing.docs.map((d) => String(d.data().slug || ''))
  );

  const batch = writeBatch(services.db);
  let added = 0;
  const now = new Date().toISOString();

  for (const proj of INITIAL_PROJECTS) {
    if (existingSlugs.has(proj.slug)) continue;
    const refDoc = doc(collection(services.db, 'projects'));
    const { id: _ignoredId, ...rest } = proj;
    batch.set(
      refDoc,
      stripUndefined({
        ...rest,
        categoryName: normalizeProjectCategory(proj.categoryName),
        createdAt: now,
        updatedAt: now,
      })
    );
    added += 1;
  }

  batch.set(
    doc(services.db, 'settings', 'portfolio'),
    { projectsSeeded: true, updatedAt: serverTimestamp() },
    { merge: true }
  );

  await batch.commit();
  return added;
}

export async function fetchAnalyticsEvents(
  maxEvents = 2500
): Promise<AnalyticsEvent[]> {
  const services = getFirebaseServices();
  if (!services) return [];

  const q = query(
    collection(services.db, 'analyticsEvents'),
    orderBy('createdAtMs', 'desc'),
    limit(maxEvents)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<AnalyticsEvent, 'id'>),
  }));
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const services = getFirebaseServices();
  if (!services) return [];

  const q = query(
    collection(services.db, 'contactMessages'),
    orderBy('createdAtMs', 'desc'),
    limit(200)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: String(data.name || ''),
      email: String(data.email || ''),
      subject: String(data.subject || ''),
      message: String(data.message || ''),
      isRead: Boolean(data.isRead),
      createdAt: data.createdAt
        ? String(data.createdAt)
        : new Date(Number(data.createdAtMs || Date.now())).toISOString(),
    };
  });
}

export async function markContactMessageRead(
  id: string,
  isRead: boolean
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  await updateDoc(doc(services.db, 'contactMessages', id), { isRead });
}

export async function deleteContactMessage(id: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(services.db, 'contactMessages', id));
}
