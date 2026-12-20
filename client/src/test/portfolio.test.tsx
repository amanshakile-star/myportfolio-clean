import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import {
  INITIAL_PROJECTS,
  INITIAL_SETTINGS,
  TECHNICAL_SKILLS,
  WHAT_I_DO,
  normalizeProjectCategory,
} from '../data/initialData';
import {
  aggregateAnalytics,
  detectDeviceCategory,
  normalizeReferrer,
} from '../lib/analytics';
import { HeroSection } from '../components/home/HeroSection';
import { ProjectsPage } from '../pages/ProjectsPage';
import { AdminGuard } from '../components/admin/AdminGuard';
import { ContactPage } from '../pages/ContactPage';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';
import { AnalyticsEvent } from '../types';

vi.mock('../lib/firebase', () => ({
  isFirebaseConfigured: false,
  getFirebaseServices: () => null,
}));

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    fetchProjects: vi.fn().mockResolvedValue(INITIAL_PROJECTS),
    submitContactForm: vi.fn().mockResolvedValue({
      success: true,
      message: 'Message sent successfully!',
    }),
  };
});

describe('Portfolio verified project data & content', () => {
  it('keeps existing projects and includes DocuFlow, Hafzi Center, and Crossfill accurately', () => {
    const titles = INITIAL_PROJECTS.map((p) => p.title);
    expect(titles).toContain('Harmony Hotel');
    expect(titles).toContain('Note Taking Application (Memory Intelligence)');
    expect(titles).toContain('Aqua Link');
    expect(titles).toContain('Chessmate AI');
    expect(titles).toContain('DocuFlow');
    expect(titles).toContain('Hafzi Center');
    expect(titles).toContain('Crossfill');

    const docuFlow = INITIAL_PROJECTS.find((p) => p.slug === 'docuflow');
    expect(docuFlow?.categoryName).toBe('PWA');
    expect(docuFlow?.status).toBe('COMPLETED');
    expect(docuFlow?.links.find((l) => l.type === 'DEMO')?.url).toBe(
      'https://docu-flow-wine.vercel.app/'
    );

    const hafzi = INITIAL_PROJECTS.find((p) => p.slug === 'hafzi-center');
    expect(hafzi?.categoryName).toBe('Mobile');
    expect(hafzi?.status).toBe('COMPLETED');

    const crossfill = INITIAL_PROJECTS.find((p) => p.slug === 'crossfill');
    expect(crossfill?.categoryName).toBe('Mobile');
    expect(crossfill?.status).toBe('COMPLETED');

    const aquaLink = INITIAL_PROJECTS.find((p) => p.slug === 'aqua-link');
    expect(aquaLink?.coverImage).toBe('/images/aqua-link-cover.jpg');

    const chessmate = INITIAL_PROJECTS.find((p) => p.slug === 'chessmate-ai');
    expect(chessmate?.links.find((l) => l.type === 'DEMO')?.url).toBe(
      'https://chessmate-ai-d322b2534.vercel.app/'
    );
  });

  it('does not claim Telegram Mini Apps or Telegram Bots as skills', () => {
    const combined = JSON.stringify({
      INITIAL_SETTINGS,
      TECHNICAL_SKILLS,
      WHAT_I_DO,
    }).toLowerCase();
    expect(combined).not.toContain('telegram mini app');
    expect(combined).not.toContain('telegram bot');
  });

  it('normalizes categories cleanly into Web, PWA, and Mobile', () => {
    expect(normalizeProjectCategory('Web Development')).toBe('Web');
    expect(normalizeProjectCategory('PWA')).toBe('PWA');
    expect(normalizeProjectCategory('Progressive Web App')).toBe('PWA');
    expect(normalizeProjectCategory('Mobile')).toBe('Mobile');
    expect(normalizeProjectCategory('App Development')).toBe('Mobile');
  });
});

describe('Homepage project counts', () => {
  it('displays only the two project numbers and not project names in the hero', () => {
    render(
      <MemoryRouter>
        <HeroSection projects={INITIAL_PROJECTS} />
      </MemoryRouter>
    );

    expect(screen.getByTestId('completed-projects-count')).toHaveTextContent('7');
    expect(screen.getByTestId('inprogress-projects-count')).toHaveTextContent('0');
    expect(screen.queryByText('DocuFlow')).not.toBeInTheDocument();
    expect(screen.queryByText('Hafzi Center')).not.toBeInTheDocument();
    expect(screen.queryByText('Crossfill')).not.toBeInTheDocument();
    expect(screen.getByTestId('profile-photo-3d')).toBeInTheDocument();
    expect(screen.getByTestId('profile-photo-frame')).toHaveClass('rounded-full');
    expect(screen.getByTestId('tech-orbit-ring')).toBeInTheDocument();
    const badges = screen.getAllByTestId('floating-tech-badge');
    expect(badges).toHaveLength(4);
    expect(badges.map((b) => b.getAttribute('aria-label'))).toEqual([
      'HTML',
      'CSS',
      'JavaScript',
      'Firebase',
    ]);

    const portrait = screen.getByTestId('profile-photo-3d');
    fireEvent.pointerEnter(portrait, { pointerType: 'mouse' });
    fireEvent.pointerMove(portrait, { pointerType: 'mouse', clientX: 100, clientY: 100 });
    fireEvent.pointerLeave(portrait);
  });
});

describe('Projects page category & status filtering', () => {
  it('filters projects by Web, PWA, and Mobile', async () => {
    render(
      <MemoryRouter>
        <ProjectsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('DocuFlow')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /PWA/i }));
    expect(screen.getByText('DocuFlow')).toBeInTheDocument();
    expect(screen.queryByText('Harmony Hotel')).not.toBeInTheDocument();
    expect(screen.queryByText('Crossfill')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mobile/i }));
    expect(screen.getByText('Hafzi Center')).toBeInTheDocument();
    expect(screen.getByText('Crossfill')).toBeInTheDocument();
    expect(screen.queryByText('DocuFlow')).not.toBeInTheDocument();
  });
});

describe('AdminGuard security', () => {
  it('redirects unauthenticated users away from protected admin routes', async () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin']}>
            <Routes>
              <Route
                path="/admin"
                element={
                  <AdminGuard>
                    <div>Secret Admin Panel</div>
                  </AdminGuard>
                }
              />
              <Route path="/admin/login" element={<div>Admin Sign In</div>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.queryByText('Secret Admin Panel')).not.toBeInTheDocument();
      expect(screen.getByText('Admin Sign In')).toBeInTheDocument();
    });
  });
});

describe('Privacy-conscious visitor analytics', () => {
  it('aggregates visitors, unique visitors, page views, pages, referrers, and devices without country inference', () => {
    const now = Date.now();
    const events: AnalyticsEvent[] = [
      {
        type: 'pageview',
        path: '/',
        referrer: 'github.com',
        device: 'desktop',
        date: '2026-12-06',
        visitorId: 'visitor_11111111',
        sessionId: 'session_11111111',
        createdAtMs: now - 86400000,
      },
      {
        type: 'pageview',
        path: '/projects',
        referrer: 'github.com',
        device: 'desktop',
        date: '2026-12-06',
        visitorId: 'visitor_11111111',
        sessionId: 'session_11111111',
        createdAtMs: now - 86300000,
      },
      {
        type: 'pageview',
        path: '/projects/docuflow',
        referrer: 'Direct',
        device: 'mobile',
        date: '2026-12-07',
        visitorId: 'visitor_22222222',
        sessionId: 'session_22222222',
        createdAtMs: now - 1000,
      },
    ];

    const summary = aggregateAnalytics(events, 30);
    expect(summary.totalVisitors).toBe(2);
    expect(summary.uniqueVisitors).toBe(2);
    expect(summary.pageViews).toBe(3);
    expect(summary.visitorsOverTime).toHaveLength(2);
    expect(summary.topPages).toHaveLength(3);
    expect(summary.referrers[0]).toEqual({ source: 'github.com', count: 1 });
    expect(summary.devices.find((d) => d.device === 'desktop')?.count).toBe(1);
    expect(summary.devices.find((d) => d.device === 'mobile')?.count).toBe(1);
    expect('countries' in summary).toBe(false);
  });

  it('normalizes referrers and detects device categories', () => {
    expect(normalizeReferrer('', 'example.com')).toBe('Direct');
    expect(
      normalizeReferrer('https://www.github.com/amanshakile-star', 'example.com')
    ).toBe('github.com');
    expect(detectDeviceCategory('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', 390)).toBe('mobile');
    expect(detectDeviceCategory('Mozilla/5.0 (iPad; CPU OS 17_0)', 768)).toBe('tablet');
    expect(detectDeviceCategory('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 1440)).toBe('desktop');
  });
});

describe('Contact form validation', () => {
  it('validates required inputs before submitting', () => {
    render(
      <MemoryRouter>
        <ContactPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(screen.getByText(/Please provide your name/i)).toBeInTheDocument();
  });
});
