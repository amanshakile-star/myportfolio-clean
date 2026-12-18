import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Project, ProjectCategory } from '../../types';
import { SectionHeading } from '../common/SectionHeading';
import { ProjectCard } from '../common/ProjectCard';
import { Reveal } from '../common/MotionPrimitives';
import {
  PROJECT_CATEGORIES,
  normalizeProjectCategory,
} from '../../data/initialData';

interface FeaturedProjectsSectionProps {
  projects: Project[];
  loading?: boolean;
}

export const FeaturedProjectsSection: React.FC<
  FeaturedProjectsSectionProps
> = ({ projects, loading = false }) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'ALL' | ProjectCategory
  >('ALL');

  const filtered =
    selectedCategory === 'ALL'
      ? projects
      : projects.filter(
          (p) => normalizeProjectCategory(p.categoryName) === selectedCategory
        );

  const completedProjects = filtered.filter((p) => p.status === 'COMPLETED');
  const inProgressProjects = filtered.filter(
    (p) => p.status === 'IN_DEVELOPMENT'
  );

  return (
    <section className="py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <Reveal>
        <SectionHeading
          badge="Software Projects"
          title="Projects"
          subtitle="Completed applications and projects currently in development across Web, PWA, and Mobile."
        />
      </Reveal>

      {/* Category Filter */}
      <div
        className="flex flex-wrap items-center justify-center gap-2"
        role="group"
        aria-label="Filter projects by category"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory('ALL')}
          aria-pressed={selectedCategory === 'ALL'}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-[0.98] ${
            selectedCategory === 'ALL'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
          }`}
        >
          All ({projects.length})
        </button>

        {PROJECT_CATEGORIES.map((category) => {
          const count = projects.filter(
            (p) => normalizeProjectCategory(p.categoryName) === category
          ).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              aria-pressed={selectedCategory === category}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-[0.98] ${
                selectedCategory === category
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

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
          {/* Completed Projects Group */}
          {completedProjects.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Completed Projects ({completedProjects.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {completedProjects.map((project, idx) => (
                  <Reveal key={project.id} delay={Math.min(idx * 0.05, 0.2)}>
                    <ProjectCard project={project} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* Projects In Progress Group */}
          {inProgressProjects.length > 0 && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Projects in Progress ({inProgressProjects.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {inProgressProjects.map((project, idx) => (
                  <Reveal key={project.id} delay={Math.min(idx * 0.05, 0.2)}>
                    <ProjectCard project={project} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-10 rounded-2xl border border-dashed border-slate-300 dark:border-white/10 text-xs text-slate-500">
              No projects found in the {selectedCategory} category.
            </div>
          )}
        </>
      )}

      <div className="text-center pt-2">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-brand-500/40 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
        >
          Browse All Projects & Filters
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
};
