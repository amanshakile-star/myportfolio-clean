import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Github, Mail, Send, MapPin } from 'lucide-react';
import { Project } from '../../types';
import { ProfilePhoto, Reveal } from '../common/MotionPrimitives';

interface HeroSectionProps {
  projects: Project[];
  cvUrl?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  projects,
  cvUrl = '/resume.pdf',
}) => {
  const completedCount = projects.filter((p) => p.status === 'COMPLETED').length;
  const inProgressCount = projects.filter(
    (p) => p.status === 'IN_DEVELOPMENT'
  ).length;

  return (
    <section className="relative pt-10 pb-14 md:pt-16 md:pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          {/* Left Text & Details Column */}
          <div className="md:col-span-8 space-y-5 text-center md:text-left">
            <Reveal>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/80 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Information Science Student & Developer
              </div>
            </Reveal>

            <Reveal delay={0.04}>
              <div className="space-y-1.5">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Abdushekur Aman
                </h1>
                <p className="text-lg sm:text-xl font-semibold text-brand-600 dark:text-brand-400">
                  Full-Stack Developer
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mx-auto md:mx-0">
                I am Abdushekur Aman, a Full-Stack Developer and Information
                Science student at Haramaya University, based in Harar,
                Ethiopia. I build clean web applications, Progressive Web Apps,
                and mobile apps.
              </p>
            </Reveal>

            {/* Action Buttons */}
            <Reveal delay={0.12}>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 hover:-translate-y-0.5 active:scale-[0.97] text-white font-medium text-xs shadow-glow-sm hover:shadow-glow transition-all duration-200"
                >
                  View Projects
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/90 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 hover:-translate-y-0.5 active:scale-[0.97] text-slate-800 dark:text-white font-medium text-xs border border-slate-300 dark:border-white/15 hover:border-brand-400/50 transition-all duration-200"
                >
                  Contact Me
                </Link>

                <a
                  href={cvUrl}
                  download="Abdushekur_Aman_CV.pdf"
                  target={cvUrl.startsWith('http') ? '_blank' : undefined}
                  rel={cvUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/70 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 hover:text-brand-500 hover:border-brand-400/50 hover:-translate-y-0.5 active:scale-[0.97] font-medium text-xs border border-slate-300 dark:border-white/15 transition-all duration-200"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CV
                </a>
              </div>
            </Reveal>

            {/* Contact Quick-Links */}
            <Reveal delay={0.15}>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-500" />
                  Harar, Ethiopia
                </span>

                <a
                  href="mailto:abdushakuraman7@gmail.com"
                  className="flex items-center gap-1 hover:text-brand-500 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-brand-500" />
                  abdushakuraman7@gmail.com
                </a>

                <a
                  href="https://t.me/TheBrianic20"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-brand-500 transition-colors font-mono"
                >
                  <Send className="w-3.5 h-3.5 text-brand-500" />
                  @TheBrianic20
                </a>

                <a
                  href="https://github.com/amanshakile-star"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-brand-500 transition-colors font-mono"
                >
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </a>
              </div>
            </Reveal>

            {/* Project Statistics (TWO statistics only, numbers only, no project names) */}
            <Reveal delay={0.18}>
              <div className="pt-4 border-t border-slate-200 dark:border-white/10">
                <div className="grid grid-cols-2 max-w-xs gap-3 mx-auto md:mx-0">
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card shadow-sm text-center md:text-left transition-all duration-200 hover:border-brand-500/35">
                    <div
                      data-testid="completed-projects-count"
                      className="text-2xl font-extrabold text-slate-900 dark:text-white"
                    >
                      {completedCount}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                      Completed Projects
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card shadow-sm text-center md:text-left transition-all duration-200 hover:border-amber-500/35">
                    <div
                      data-testid="inprogress-projects-count"
                      className="text-2xl font-extrabold text-amber-500 dark:text-amber-400"
                    >
                      {inProgressCount}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                      Projects in Progress
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Profile Photograph with 3D tilt, lighting & floating verified tech icons */}
          <div className="md:col-span-4 flex justify-center">
            <ProfilePhoto src="/profile.png" alt="Abdushekur Aman" />
          </div>
        </div>
      </div>
    </section>
  );
};
