import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Github, ArrowRight } from 'lucide-react';
import { Project } from '../../types';
import { StatusBadge } from './StatusBadge';
import { normalizeProjectCategory } from '../../data/initialData';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const liveLink = project.links.find((l) => l.type === 'DEMO')?.url;
  const githubLink = project.links.find(
    (l) =>
      l.type === 'GITHUB' &&
      l.url &&
      !l.label.toLowerCase().includes('private')
  )?.url;
  const category = normalizeProjectCategory(project.categoryName);

  const visibleTech = project.technologies.slice(0, 5);
  const extraCount = project.technologies.length - visibleTech.length;

  return (
    <article className="group relative rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-dark-card/90 backdrop-blur-md overflow-hidden shadow-sm flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-2 hover:border-brand-400/70 hover:shadow-[0_18px_45px_-12px_rgba(99,102,241,0.45)]">
      {/* Subtle top glow border accent on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-brand-400 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
      />

      <div>
        {/* Cover image */}
        <Link
          to={`/projects/${project.slug}`}
          className="block relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-dark-surface"
        >
          <img
            src={
              project.coverImage ||
              'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80'
            }
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-md bg-black/65 text-white backdrop-blur-md border border-white/10">
              {category}
            </span>
            <StatusBadge status={project.status} />
          </div>
        </Link>

        {/* Details */}
        <div className="p-5 space-y-2.5">
          <Link to={`/projects/${project.slug}`} className="block">
            <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors duration-200">
              {project.title}
            </h3>
          </Link>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
            {project.summary}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {visibleTech.map((t, i) => (
              <span
                key={i}
                className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-white/5 transition-all duration-200 group-hover:border-brand-500/30"
              >
                {t}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400">
                +{extraCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Links */}
      <div className="px-5 py-3 flex items-center justify-between border-t border-slate-100 dark:border-white/5 mt-1">
        <div className="flex items-center gap-3">
          {liveLink && (
            <a
              href={liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline active:scale-[0.97] transition-all"
            >
              <ExternalLink className="w-3 h-3" />
              Live Demo
            </a>
          )}
          {githubLink && (
            <a
              href={githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white active:scale-[0.97] transition-all"
            >
              <Github className="w-3 h-3" />
              GitHub
            </a>
          )}
        </div>

        <Link
          to={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-brand-500 active:scale-[0.97] transition-all"
        >
          Details
          <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
};
