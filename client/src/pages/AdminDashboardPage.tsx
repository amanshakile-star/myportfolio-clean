import React, { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  LogOut,
  FolderKanban,
  BarChart3,
  Mail,
  Database,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/common/SeoHead';
import { StatusBadge } from '../components/common/StatusBadge';
import { PageTransition } from '../components/common/MotionPrimitives';
import { AdminProjectModal } from '../components/admin/AdminProjectModal';
import { AdminAnalyticsPanel } from '../components/admin/AdminAnalyticsPanel';
import {
  createProject,
  deleteContactMessage,
  deleteProject,
  fetchAnalyticsEvents,
  fetchContactMessages,
  fetchProjects,
  markContactMessageRead,
  reorderProjects,
  seedInitialProjectsToFirestore,
  updateProject,
} from '../lib/api';
import { AnalyticsEvent, ContactMessage, Project } from '../types';
import { normalizeProjectCategory } from '../data/initialData';

type AdminTab = 'projects' | 'analytics' | 'messages';

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');

  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const loadProjects = async () => {
    setLoadingProjects(true);
    try {
      const data = await fetchProjects({ includeUnpublished: true });
      setProjects(data);
    } catch {
      showToast('error', 'Failed to load projects from Firestore.');
    } finally {
      setLoadingProjects(false);
    }
  };

  const loadAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const evs = await fetchAnalyticsEvents();
      setAnalyticsEvents(evs);
    } catch {
      showToast('error', 'Failed to load visitor analytics.');
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const loadMessages = async () => {
    setLoadingMessages(true);
    try {
      const msgs = await fetchContactMessages();
      setMessages(msgs);
    } catch {
      showToast('error', 'Failed to load contact messages.');
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    loadProjects();
    loadAnalytics();
    loadMessages();
  }, []);

  const handleSaveProject = async (
    data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (existingId && !existingId.startsWith('proj-')) {
      await updateProject(existingId, data);
      showToast('success', `Updated "${data.title}".`);
    } else if (existingId && existingId.startsWith('proj-')) {
      await seedInitialProjectsToFirestore();
      const fresh = await fetchProjects({ includeUnpublished: true });
      const matched = fresh.find((p) => p.slug === data.slug);
      if (matched) {
        await updateProject(matched.id, data);
      } else {
        await createProject(data);
      }
      showToast('success', `Saved "${data.title}" to Firestore.`);
    } else {
      await createProject(data);
      showToast('success', `Created "${data.title}".`);
    }
    await loadProjects();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.id.startsWith('proj-')) {
        await seedInitialProjectsToFirestore();
        const fresh = await fetchProjects({ includeUnpublished: true });
        const matched = fresh.find((p) => p.slug === deleteTarget.slug);
        if (matched) {
          await deleteProject(matched.id);
        }
      } else {
        await deleteProject(deleteTarget.id);
      }
      showToast('success', `Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadProjects();
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to delete project.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const updated = [...projects];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    const reindexed = updated.map((p, idx) => ({ ...p, order: idx + 1 }));
    setProjects(reindexed);

    try {
      if (reindexed.some((p) => p.id.startsWith('proj-'))) {
        await seedInitialProjectsToFirestore();
        const fresh = await fetchProjects({ includeUnpublished: true });
        const slugToId = new Map(fresh.map((p) => [p.slug, p.id]));
        await reorderProjects(
          reindexed
            .map((p, idx) => ({
              id: slugToId.get(p.slug) || p.id,
              order: idx + 1,
            }))
            .filter((x) => !x.id.startsWith('proj-'))
        );
        await loadProjects();
      } else {
        await reorderProjects(
          reindexed.map((p) => ({ id: p.id, order: p.order }))
        );
      }
      showToast('success', 'Display order updated.');
    } catch {
      showToast('error', 'Failed to update display order.');
      await loadProjects();
    }
  };

  const handleSeedInitial = async () => {
    setSeeding(true);
    try {
      const count = await seedInitialProjectsToFirestore();
      showToast(
        'success',
        count > 0
          ? `Imported ${count} portfolio project(s) into Firestore.`
          : 'All initial projects are already in Firestore.'
      );
      await loadProjects();
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to import projects.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const hasUnsyncedInitialProjects = projects.some((p) =>
    p.id.startsWith('proj-')
  );

  return (
    <PageTransition>
      <SeoHead
        title="Admin Dashboard"
        description="Protected portfolio management and visitor analytics dashboard."
        noIndex
      />

      <div className="py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Portfolio Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Signed in as <span className="font-mono">{user?.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              title="Replace client/public/resume.pdf in your repository to update the static CV"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-brand-500"
            >
              <FileText className="w-3.5 h-3.5" />
              Static CV PDF
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Toast Alert */}
        {toast && (
          <div
            role="status"
            className={`p-3.5 rounded-xl flex items-center gap-2 text-xs border ${
              toast.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-300 border-rose-500/20'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'projects'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" />
              Projects ({projects.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Visitor Analytics
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'messages'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Messages ({messages.length})
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {activeTab === 'projects' && (
            <div className="flex items-center gap-2">
              {hasUnsyncedInitialProjects && (
                <button
                  type="button"
                  onClick={handleSeedInitial}
                  disabled={seeding}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold hover:bg-amber-500/20 disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" />
                  {seeding ? 'Syncing...' : 'Sync Projects to Firestore'}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Add Project
              </button>
            </div>
          )}
        </div>

        {/* PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card overflow-hidden shadow-sm">
            {loadingProjects ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Loading projects...
              </div>
            ) : projects.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No projects in Firestore yet.
                </p>
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleSeedInitial}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-white/10 text-xs font-medium"
                  >
                    Import Portfolio Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(null);
                      setModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
                  >
                    Create First Project
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-white/10">
                {projects.map((proj, index) => (
                  <div
                    key={proj.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-4 min-w-0">
                      <div className="flex flex-col items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(index, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${proj.title} up`}
                          className="p-1 rounded text-slate-400 hover:text-brand-500 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[11px] font-mono text-slate-400">
                          #{proj.order}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(index, 1)}
                          disabled={index === projects.length - 1}
                          aria-label={`Move ${proj.title} down`}
                          className="p-1 rounded text-slate-400 hover:text-brand-500 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {proj.coverImage && (
                        <img
                          src={proj.coverImage}
                          alt={proj.title}
                          className="w-16 h-11 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0 hidden xs:block"
                        />
                      )}

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {proj.title}
                          </h3>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
                            {normalizeProjectCategory(proj.categoryName)}
                          </span>
                          <StatusBadge status={proj.status} />
                          {!proj.published && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-slate-500">
                              Draft
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate max-w-xl">
                          {proj.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject(proj);
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-brand-500/40 hover:text-brand-500"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(proj)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <AdminAnalyticsPanel
            events={analyticsEvents}
            loading={loadingAnalytics}
            onRefresh={loadAnalytics}
          />
        )}

        {/* MESSAGES TAB */}
        {activeTab === 'messages' && (
          <div className="space-y-3">
            {loadingMessages ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-10 text-center text-xs text-slate-500">
                No contact messages yet.
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-2xl border p-5 space-y-2 transition-colors ${
                    msg.isRead
                      ? 'border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card'
                      : 'border-brand-500/40 bg-brand-500/[0.04]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {msg.subject}
                      </span>
                      <div className="text-xs text-slate-500 font-mono">
                        {msg.name} · {msg.email}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await markContactMessageRead(msg.id, !msg.isRead);
                          setMessages((prev) =>
                            prev.map((m) =>
                              m.id === msg.id ? { ...m, isRead: !m.isRead } : m
                            )
                          );
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                      >
                        {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteContactMessage(msg.id);
                          setMessages((prev) =>
                            prev.filter((m) => m.id !== msg.id)
                          );
                        }}
                        className="px-2.5 py-1 rounded-lg border border-rose-500/20 text-[11px] font-medium text-rose-500"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {msg.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <AdminProjectModal
        isOpen={modalOpen}
        project={editingProject}
        nextOrder={projects.length + 1}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveProject}
      />

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-6 space-y-4 shadow-xl">
            <h3
              id="delete-confirm-title"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              Delete Project?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you sure you want to delete{' '}
              <strong className="text-slate-900 dark:text-white">
                {deleteTarget.title}
              </strong>
              ? This will remove it from your public portfolio.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-semibold"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};
