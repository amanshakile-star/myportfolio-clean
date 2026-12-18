import React from 'react';
import { SectionHeading } from '../common/SectionHeading';
import { TECHNICAL_SKILLS } from '../../data/initialData';
import { Reveal } from '../common/MotionPrimitives';

export const SkillsOverviewSection: React.FC = () => {
  return (
    <section className="py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <Reveal>
        <SectionHeading
          badge="Technologies"
          title="Technical Skills"
          subtitle="Selected tools and languages I work with across my projects."
        />
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TECHNICAL_SKILLS.map((cat, idx) => (
          <Reveal key={idx} delay={idx * 0.05}>
            <div className="h-full p-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-dark-card/90 backdrop-blur-md shadow-sm space-y-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-400/60 hover:shadow-[0_14px_35px_-10px_rgba(99,102,241,0.32)]">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-white/5 pb-2">
                {cat.category}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {cat.skills.map((skill, sIdx) => (
                  <span
                    key={sIdx}
                    className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400/60 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};
