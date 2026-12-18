import React from 'react';
import { SeoHead } from '../components/common/SeoHead';
import { SectionHeading } from '../components/common/SectionHeading';
import { PageTransition, Reveal } from '../components/common/MotionPrimitives';
import { TECHNICAL_SKILLS } from '../data/initialData';

export const SkillsPage: React.FC = () => {
  return (
    <PageTransition>
      <SeoHead
        title="Technical Skills"
        description="Compact overview of programming languages, web technologies, mobile tools, and backend services used by Abdushekur Aman."
      />

      <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Reveal>
          <SectionHeading
            badge="Applied Tools"
            title="Technical Skills"
            subtitle="Selected technologies I work with across web, PWA, mobile, and backend projects."
          />
        </Reveal>

        {/* 4 Compact Categories */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TECHNICAL_SKILLS.map((cat, idx) => (
            <Reveal key={idx} delay={idx * 0.05}>
              <div className="h-full p-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-dark-card/90 backdrop-blur-md shadow-sm space-y-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-400/60 hover:shadow-[0_14px_35px_-10px_rgba(99,102,241,0.32)]">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-white/5 pb-2">
                  {cat.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {cat.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-3 py-1 rounded-lg text-xs font-mono bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400/60 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Clarifying Note */}
        <Reveal delay={0.15}>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] text-xs text-slate-500 leading-relaxed">
            <strong className="text-slate-700 dark:text-slate-300">Note:</strong>{' '}
            These technologies reflect the core tools used across my projects.
            Some integrations were built with the help of AI coding tools, and I
            keep this list focused on technologies I actively understand and
            work with.
          </div>
        </Reveal>
      </div>
    </PageTransition>
  );
};
