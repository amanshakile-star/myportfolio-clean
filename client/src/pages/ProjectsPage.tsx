import React, { useEffect, useMemo, useState } from 'react';
import { Search, AlertCircle, RefreshCw } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { SectionHeading } from '../components/common/SectionHeading';
import { ProjectCard } from '../components/common/ProjectCard';
import { PageTransition, Reveal } from '../components/common/MotionPrimitives';
import { Project, ProjectCategory } from '../types';
import {
  INITIAL_PROJECTS,
  PROJECT_CATEGORIES,
  normalizeProjectCategory,
} from '../data/initialData';
import { fetchProjects } from '../lib/api';

export const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ProjectCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'COMPLETED' | 'IN_DEVELOPMENT'>('ALL');
  const [search, setSearch] = useState('');

  const loadProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProjects();
      setProjects(data);
    } catch {
      setError('Unable to load projects from database. Showing cached projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (
        categoryFilter !== 'ALL' &&
        normalizeProjectCategory(p.categoryName) !== categoryFilter
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && p.status !== statusFilter) {
        return false;
      }
      if (q) {
        const match =
          p.title.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.technologies.some((t) => t.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [projects, categoryFilter, statusFilter, search]);

  const completed = filteredProjects.filter((p) => p.status === 'COMPLETED');
  const inProgress = filteredProjects.filter((p) => p.status === 'IN_DEVELOPMENT');

  return (
    <PageTransition>
      <SeoHead
        title="Projects"
        description="Web applications, Progressive Web Apps, and mobile applications developed by Abdushekur Aman."
      />

      <div className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Reveal>
          <SectionHeading
            badge="Portfolio"
            title="Projects"
            subtitle="Completed applications and projects currently in development across Web, PWA, and Mobile."
          />
        </Reveal>

        {/* Controls: Search + Category Filter + Status Filter */}
        <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Category Filter Pills */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter by category"
            >
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                aria-pressed={categoryFilter === 'ALL'}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  categoryFilter === 'ALL'
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                }`}
              >
                All Categories ({projects.length})
              </button>
              {PROJECT_CATEGORIES.map((cat) => {
                const count = projects.filter(
                  (p) => normalizeProjectCategory(p.categoryName) === cat
                ).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    aria-pressed={categoryFilter === cat}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      categoryFilter === cat
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or tech..."
                aria-label="Search projects"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Status Filter Row */}
          <div
            className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-white/5"
            role="group"
            aria-label="Filter by status"
          >
            <span className="text-[11px] font-medium text-slate-500 mr-1">
              Status:
            </span>
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              aria-pressed={statusFilter === 'ALL'}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                statusFilter === 'ALL'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('COMPLETED')}
              aria-pressed={statusFilter === 'COMPLETED'}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                statusFilter === 'COMPLETED'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400'
              }`}
            >
              Completed
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('IN_DEVELOPMENT')}
              aria-pressed={statusFilter === 'IN_DEVELOPMENT'}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                statusFilter === 'IN_DEVELOPMENT'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400'
              }`}
            >
              In Progress
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300 text-xs flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </span>
            <button
              type="button"
              onClick={loadProjects}
              className="inline-flex items-center gap-1 font-semibold hover:underline"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-72 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-dark-card animate-pulse"
              />
            ))}
          </div>
        ) : (
          <>
            {completed.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Completed Projects ({completed.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {completed.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </div>
            )}

            {inProgress.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Projects in Progress ({inProgress.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {inProgress.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </div>
            )}

            {filteredProjects.length === 0 && (
              <div className="text-center py-14 rounded-2xl border border-dashed border-slate-300 dark:border-white/10 space-y-3">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No matching projects found
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('ALL');
                    setStatusFilter('ALL');
                    setSearch('');
                  }}
                  className="px-4 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-medium"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </PageTransition>
  );
};
