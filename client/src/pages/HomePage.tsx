import React, { useEffect, useState } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { SpecializationSection } from '../components/home/SpecializationSection';
import { FeaturedProjectsSection } from '../components/home/FeaturedProjectsSection';
import { SkillsOverviewSection } from '../components/home/SkillsOverviewSection';
import { AboutPreviewSection } from '../components/home/AboutPreviewSection';
import { ContactCtaSection } from '../components/home/ContactCtaSection';
import { SeoHead } from '../components/common/SeoHead';
import { PageTransition } from '../components/common/MotionPrimitives';
import { AnimatedBackground } from '../components/common/AnimatedBackground';
import { fetchPortfolioSettings, fetchProjects } from '../lib/api';
import { Project } from '../types';
import { INITIAL_PROJECTS, INITIAL_SETTINGS } from '../data/initialData';

export const HomePage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [cvUrl, setCvUrl] = useState<string>(INITIAL_SETTINGS.cvUrl);
  const [loadingProjects, setLoadingProjects] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchProjects(), fetchPortfolioSettings()])
      .then(([projData, settingsData]) => {
        if (!mounted) return;
        setProjects(projData);
        if (settingsData?.cvUrl) {
          setCvUrl(settingsData.cvUrl);
        }
      })
      .finally(() => {
        if (mounted) setLoadingProjects(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <PageTransition>
      <SeoHead
        title="Full-Stack Developer"
        description="Official portfolio of Abdushekur Aman — Full-Stack Developer and Information Science student at Haramaya University, Harar, Ethiopia."
      />
      <div className="relative overflow-hidden">
        <AnimatedBackground />
        <div className="relative z-10 space-y-6">
          <HeroSection projects={projects} cvUrl={cvUrl} />
          <SpecializationSection />
          <FeaturedProjectsSection projects={projects} loading={loadingProjects} />
          <SkillsOverviewSection />
          <AboutPreviewSection />
          <ContactCtaSection />
        </div>
      </div>
    </PageTransition>
  );
};
