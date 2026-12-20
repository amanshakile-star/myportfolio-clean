import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { INITIAL_PROJECTS, INITIAL_SETTINGS } from '../data/initialData';
import { HomePage } from '../pages/HomePage';
import { ProjectDetailPage } from '../pages/ProjectDetailPage';
import { ResumePage } from '../pages/ResumePage';
import { Navbar } from '../components/layout/Navbar';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { ThemeProvider } from '../context/ThemeContext';
import { AnalyticsEvent, ContactMessage, Project } from '../types';

let mockProjects: Project[] = [];
const mockAnalytics: AnalyticsEvent[] = [
  {
    id: 'ev-1',
    type: 'pageview',
    path: '/',
    referrer: 'github.com',
    device: 'desktop',
    date: '2026-12-07',
    visitorId: 'visitor_aaaaaaaa',
    sessionId: 'session_aaaaaaaa',
    createdAtMs: Date.now() - 10000,
  },
  {
    id: 'ev-2',
    type: 'pageview',
    path: '/projects/docuflow',
    referrer: 'Direct',
    device: 'mobile',
    date: '2026-12-07',
    visitorId: 'visitor_bbbbbbbb',
    sessionId: 'session_bbbbbbbb',
    createdAtMs: Date.now() - 5000,
  },
];
const mockMessages: ContactMessage[] = [
  {
    id: 'msg-1',
    name: 'Test Visitor',
    email: 'visitor@example.com',
    subject: 'Project Inquiry',
    message: 'Interested in collaborating on a web project.',
    isRead: false,
    createdAt: new Date().toISOString(),
  },
];

const mockAuthValue = {
  user: { uid: 'aKuN1GqEFyQtAjYbErnfQMkupca2', email: 'abdushakuraman7@gmail.com' },
  isAdmin: true,
  loading: false,
  firebaseReady: true,
  authError: null,
  login: vi.fn(),
  logout: vi.fn(),
};

vi.mock('../context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAuth: () => mockAuthValue,
}));

vi.mock('../lib/api', () => ({
  fetchProjects: vi.fn(async () => [...mockProjects]),
  fetchProjectBySlug: vi.fn(
    async (slug: string) => mockProjects.find((p) => p.slug === slug) || null
  ),
  fetchPortfolioSettings: vi.fn(async () => INITIAL_SETTINGS),
  createProject: vi.fn(async (input) => {
    const created: Project = { ...input, id: `fs-${Date.now()}` };
    mockProjects.push(created);
    return created;
  }),
  updateProject: vi.fn(async (id: string, input) => {
    mockProjects = mockProjects.map((p) =>
      p.id === id ? { ...p, ...input } : p
    );
  }),
  deleteProject: vi.fn(async (id: string) => {
    mockProjects = mockProjects.filter((p) => p.id !== id);
  }),
  reorderProjects: vi.fn(async (ordered: { id: string; order: number }[]) => {
    const orderMap = new Map(ordered.map((o) => [o.id, o.order]));
    mockProjects = mockProjects
      .map((p) => ({ ...p, order: orderMap.get(p.id) ?? p.order }))
      .sort((a, b) => a.order - b.order);
  }),
  seedInitialProjectsToFirestore: vi.fn(async () => 0),
  fetchAnalyticsEvents: vi.fn(async () => mockAnalytics),
  fetchContactMessages: vi.fn(async () => mockMessages),
  markContactMessageRead: vi.fn(async () => {}),
  deleteContactMessage: vi.fn(async () => {}),
  submitContactForm: vi.fn(async () => ({
    success: true,
    message: 'Message sent successfully!',
  })),
}));

beforeEach(() => {
  mockProjects = INITIAL_PROJECTS.map((p, idx) => ({
    ...p,
    id: `fs-proj-${idx + 1}`,
  }));
});

describe('Public Pages & Theme Integration', () => {
  it('renders HomePage with correct counts, profile photo, and Projects section', async () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(await screen.findByText('DocuFlow')).toBeInTheDocument();
    expect(document.title).toBe('Abdushekur Aman - Personal Portfolio');
    expect(screen.getByTestId('animated-background')).toBeInTheDocument();
    expect(screen.getByTestId('completed-projects-count')).toHaveTextContent('7');
    expect(screen.getByTestId('inprogress-projects-count')).toHaveTextContent('0');
    expect(screen.getByAltText('Abdushekur Aman')).toHaveAttribute('src', '/profile.png');
    expect(screen.getByText('Hafzi Center')).toBeInTheDocument();
    expect(screen.getByText('Crossfill')).toBeInTheDocument();
  });

  it('renders ProjectDetailPage for DocuFlow with its live demo link', async () => {
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/projects/docuflow']}>
          <Routes>
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: 'DocuFlow' })
    ).toBeInTheDocument();
    const demoLink = screen.getByRole('link', { name: /Live Demo/i });
    expect(demoLink).toHaveAttribute('href', 'https://docu-flow-wine.vercel.app/');
  });

  it('renders ResumePage with all 7 projects and CV download link', async () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <ResumePage />
        </MemoryRouter>
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/^DocuFlow/)).toBeInTheDocument();
      expect(screen.getByText(/^Crossfill/)).toBeInTheDocument();
    });
    const downloadLink = screen.getByRole('link', { name: /Download PDF CV/i });
    expect(downloadLink).toHaveAttribute('href', '/resume.pdf');
  });

  it('toggles dark and light theme and shows Admin icon linking to /admin when authenticated or /admin/login when signed out', () => {
    document.documentElement.classList.add('dark');
    mockAuthValue.isAdmin = true;
    const { rerender } = render(
      <ThemeProvider>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(screen.getByRole('link', { name: 'Admin Dashboard' })).toHaveAttribute(
      'href',
      '/admin'
    );

    mockAuthValue.isAdmin = false;
    rerender(
      <ThemeProvider>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </ThemeProvider>
    );
    expect(screen.getByRole('link', { name: 'Admin Sign In' })).toHaveAttribute(
      'href',
      '/admin/login'
    );

    const toggleBtn = screen.getByRole('button', { name: /Toggle Theme/i });
    fireEvent.click(toggleBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(toggleBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    mockAuthValue.isAdmin = true;
  });
});

describe('Admin Dashboard CRUD, Analytics & Messages', () => {
  it('supports adding with image URLs, editing, and deleting projects with confirmation', async () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <AdminDashboardPage />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(await screen.findByText('DocuFlow')).toBeInTheDocument();

    // Add a project using thumbnail URL and screenshot URL (no Firebase Storage)
    fireEvent.click(screen.getByRole('button', { name: /Add Project/i }));
    fireEvent.change(screen.getByPlaceholderText('e.g., DocuFlow'), {
      target: { value: 'Campus Hub' },
    });
    fireEvent.change(
      screen.getByPlaceholderText('One-sentence summary shown on project cards'),
      { target: { value: 'A campus utility PWA.' } }
    );
    fireEvent.change(
      screen.getByPlaceholderText('https://... or /images/project-cover.png'),
      { target: { value: 'https://example.com/thumb.png' } }
    );
    fireEvent.change(
      screen.getByPlaceholderText('Screenshot image URL (https://...)'),
      { target: { value: 'https://example.com/shot1.png' } }
    );
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Create Project/i }));

    expect(await screen.findByText('Campus Hub')).toBeInTheDocument();

    // Edit the added project
    const editButtons = screen.getAllByRole('button', { name: /^Edit$/i });
    fireEvent.click(editButtons[editButtons.length - 1]);
    fireEvent.change(screen.getByPlaceholderText('e.g., DocuFlow'), {
      target: { value: 'Campus Hub v2' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

    expect(await screen.findByText('Campus Hub v2')).toBeInTheDocument();

    // Delete with confirmation dialog
    const deleteButtons = screen.getAllByRole('button', { name: /^Delete$/i });
    fireEvent.click(deleteButtons[deleteButtons.length - 1]);
    expect(screen.getByText(/Delete Project\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(screen.queryByText('Campus Hub v2')).not.toBeInTheDocument();
    });
  }, 15000);

  it('displays visitor analytics charts and breakdowns without fake country data', async () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <AdminDashboardPage />
        </MemoryRouter>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Visitor Analytics/i }));

    expect(await screen.findByText('Total Visitors')).toBeInTheDocument();
    expect(screen.getByText('Unique Visitors')).toBeInTheDocument();
    expect(screen.getAllByText('Page Views').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Visitors Over Time')).toBeInTheDocument();
    expect(screen.getByText('Most Visited Pages')).toBeInTheDocument();
    expect(screen.getByText('Traffic Sources & Referrers')).toBeInTheDocument();
    expect(screen.getByText('Device Categories')).toBeInTheDocument();
    expect(screen.getAllByText('github.com').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Visitor Countries')).not.toBeInTheDocument();
  });

  it('displays contact messages inbox', async () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <AdminDashboardPage />
        </MemoryRouter>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Messages/i }));
    expect(await screen.findByText('Project Inquiry')).toBeInTheDocument();
  });

  it('shows Firebase configuration notice on AdminLoginPage when unconfigured', () => {
    mockAuthValue.user = null as never;
    mockAuthValue.isAdmin = false;
    mockAuthValue.firebaseReady = false;

    render(
      <ThemeProvider>
        <MemoryRouter>
          <AdminLoginPage />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(screen.getByText(/Firebase Configuration Required/i)).toBeInTheDocument();
  });
});
