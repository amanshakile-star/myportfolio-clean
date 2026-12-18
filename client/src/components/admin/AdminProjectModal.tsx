import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2, AlertCircle, Image as ImageIcon } from 'lucide-react';
import {
  Project,
  ProjectCategory,
  ProjectImage,
  ProjectLink,
  ProjectStatus,
} from '../../types';
import {
  PROJECT_CATEGORIES,
  normalizeProjectCategory,
} from '../../data/initialData';

interface AdminProjectModalProps {
  isOpen: boolean;
  project: Project | null;
  nextOrder: number;
  onClose: () => void;
  onSave: (
    data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const AdminProjectModal: React.FC<AdminProjectModalProps> = ({
  isOpen,
  project,
  nextOrder,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [categoryName, setCategoryName] = useState<ProjectCategory>('Web');
  const [status, setStatus] = useState<ProjectStatus>('COMPLETED');
  const [order, setOrder] = useState<number>(nextOrder);
  const [featured, setFeatured] = useState(true);
  const [published, setPublished] = useState(true);
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [screenshotCaption, setScreenshotCaption] = useState('');
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [techInput, setTechInput] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (project) {
      setTitle(project.title);
      setSlug(project.slug);
      setSlugTouched(true);
      setCategoryName(normalizeProjectCategory(project.categoryName));
      setStatus(project.status);
      setOrder(project.order ?? nextOrder);
      setFeatured(project.featured);
      setPublished(project.published !== false);
      setSummary(project.summary);
      setDescription(project.description);
      setProblem(project.problem || '');
      setSolution(project.solution || '');
      setCoverImage(project.coverImage || '');
      setImages(project.images || []);
      setTechnologies(project.technologies || []);
      setDemoUrl(project.links.find((l) => l.type === 'DEMO')?.url || '');
      setGithubUrl(project.links.find((l) => l.type === 'GITHUB')?.url || '');
    } else {
      setTitle('');
      setSlug('');
      setSlugTouched(false);
      setCategoryName('Web');
      setStatus('COMPLETED');
      setOrder(nextOrder);
      setFeatured(true);
      setPublished(true);
      setSummary('');
      setDescription('');
      setProblem('');
      setSolution('');
      setCoverImage('');
      setImages([]);
      setTechnologies([]);
      setDemoUrl('');
      setGithubUrl('');
    }
    setTechInput('');
    setScreenshotUrl('');
    setScreenshotCaption('');
  }, [isOpen, project, nextOrder]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const addTechTokens = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setTechnologies((prev) => {
      const existing = new Set(prev.map((p) => p.toLowerCase()));
      const additions = parts.filter((p) => !existing.has(p.toLowerCase()));
      return [...prev, ...additions];
    });
    setTechInput('');
  };

  const handleAddScreenshot = () => {
    const trimmed = screenshotUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [
      ...prev,
      {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        url: trimmed,
        caption: screenshotCaption.trim() || undefined,
      },
    ]);
    setScreenshotUrl('');
    setScreenshotCaption('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const finalTitle = title.trim();
    const finalSlug = slugify(slug || title);
    if (!finalTitle) {
      setError('Project title is required.');
      return;
    }
    if (!finalSlug) {
      setError('Project slug is required.');
      return;
    }
    if (!summary.trim()) {
      setError('A concise project summary is required.');
      return;
    }

    const links: ProjectLink[] = [];
    if (demoUrl.trim()) {
      links.push({
        label: 'Live Demo',
        url: demoUrl.trim(),
        type: 'DEMO',
      });
    }
    if (githubUrl.trim()) {
      links.push({
        label: 'GitHub Repository',
        url: githubUrl.trim(),
        type: 'GITHUB',
      });
    }

    const payload: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> = {
      title: finalTitle,
      slug: finalSlug,
      summary: summary.trim(),
      description: description.trim() || summary.trim(),
      problem: problem.trim() || undefined,
      solution: solution.trim() || undefined,
      status,
      featured,
      published,
      order: Number.isFinite(Number(order)) ? Number(order) : nextOrder,
      coverImage: coverImage.trim() || undefined,
      categoryName,
      technologies,
      links,
      images,
    };

    setSaving(true);
    try {
      await onSave(payload, project?.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save project.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card shadow-xl my-8 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10">
          <h2
            id="project-modal-title"
            className="text-base font-bold text-slate-900 dark:text-white"
          >
            {project ? `Edit Project: ${project.title}` : 'Add New Project'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
        >
          {error && (
            <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Title & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., DocuFlow"
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="docuflow"
                className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Category, Status, Order */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category *
              </label>
              <select
                value={categoryName}
                onChange={(e) =>
                  setCategoryName(e.target.value as ProjectCategory)
                }
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="COMPLETED">Completed</option>
                <option value="IN_DEVELOPMENT">In Progress</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Display Order
              </label>
              <input
                type="number"
                min={1}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Summary & Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Short Summary *
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-sentence summary shown on project cards"
              className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed overview shown on the project detail page"
              className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Problem Addressed
              </label>
              <textarea
                rows={2}
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Solution Implemented
              </label>
              <textarea
                rows={2}
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Live Demo URL
              </label>
              <input
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                GitHub Repository URL
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Technologies */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Technologies Used
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addTechTokens(techInput);
                  }
                }}
                placeholder="Type technology and press Enter (e.g., React, TypeScript)"
                className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
              <button
                type="button"
                onClick={() => addTechTokens(techInput)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white text-xs font-medium hover:bg-slate-200 dark:hover:bg-white/15"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            {technologies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono bg-brand-500/10 text-brand-600 dark:text-brand-300 border border-brand-500/20"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() =>
                        setTechnologies((prev) => prev.filter((t) => t !== tech))
                      }
                      aria-label={`Remove ${tech}`}
                      className="hover:text-rose-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Thumbnail / Cover Image URL */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Thumbnail / Cover Image URL
            </label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://... or /images/project-cover.png"
              className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
            {coverImage && (
              <div className="relative w-40 aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-white/10">
                <img
                  src={coverImage}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Project Screenshots (URLs) */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Project Screenshots ({images.length})
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="url"
                value={screenshotUrl}
                onChange={(e) => setScreenshotUrl(e.target.value)}
                placeholder="Screenshot image URL (https://...)"
                className="sm:col-span-6 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
              <input
                type="text"
                value={screenshotCaption}
                onChange={(e) => setScreenshotCaption(e.target.value)}
                placeholder="Optional caption"
                className="sm:col-span-4 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
              <button
                type="button"
                onClick={handleAddScreenshot}
                disabled={!screenshotUrl.trim()}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 disabled:opacity-40 text-xs font-medium text-slate-700 dark:text-white"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                {images.map((img, idx) => (
                  <div
                    key={img.id || idx}
                    className="relative group rounded-lg overflow-hidden border border-slate-200 dark:border-white/10"
                  >
                    <img
                      src={img.url}
                      alt={img.caption || `Screenshot ${idx + 1}`}
                      className="w-full aspect-video object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove screenshot"
                      className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/70 text-white hover:bg-rose-600 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Published (visible on public portfolio)
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Featured
            </label>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-xs font-semibold shadow-sm"
            >
              {saving
                ? 'Saving...'
                : project
                  ? 'Save Changes'
                  : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
