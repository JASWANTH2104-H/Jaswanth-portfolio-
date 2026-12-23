/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectShowcase } from './components/ProjectShowcase';
import { CapabilitiesExperience } from './components/CapabilitiesExperience';
import { WritingSection } from './components/WritingSection';
import { GoogleDocsSection } from './components/GoogleDocsSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';
import { LiveDemoModal } from './components/LiveDemoModal';
import { EssayModal } from './components/EssayModal';
import { ResumeModal } from './components/ResumeModal';
import { PROJECTS, ProjectItem, EssayItem } from './data/portfolioData';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [demoProject, setDemoProject] = useState<ProjectItem | null>(null);
  const [selectedEssay, setSelectedEssay] = useState<EssayItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [inquiryTopic, setInquiryTopic] = useState('Full-Time Role');

  const handleNavigateProject = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProject) return;
      const currentIndex = PROJECTS.findIndex((p) => p.id === selectedProject.id);
      if (currentIndex === -1) return;
      const nextIndex =
        direction === 'next'
          ? (currentIndex + 1) % PROJECTS.length
          : (currentIndex - 1 + PROJECTS.length) % PROJECTS.length;
      setSelectedProject(PROJECTS[nextIndex]);
    },
    [selectedProject]
  );

  const handleOpenDemo = useCallback((project: ProjectItem) => {
    setSelectedProject(null);
    setDemoProject(project);
  }, []);

  const handleOpenDetailsFromDemo = useCallback((project: ProjectItem) => {
    setDemoProject(null);
    setSelectedProject(project);
  }, []);

  const handleInquireFromProject = useCallback((topic: string) => {
    setSelectedProject(null);
    setInquiryTopic(topic);
    const target = document.getElementById('contact');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#111113] flex flex-col">
      <Header />

      <main className="flex-1">
        <Hero onOpenResume={() => setResumeOpen(true)} />
        <ProjectShowcase
          onSelectProject={setSelectedProject}
          onOpenDemo={handleOpenDemo}
        />
        <CapabilitiesExperience />
        <WritingSection onSelectEssay={setSelectedEssay} />
        <GoogleDocsSection />
      </main>

      <ContactSection preselectedTopic={inquiryTopic} />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNavigate={handleNavigateProject}
        onInquire={handleInquireFromProject}
        onOpenDemo={handleOpenDemo}
      />

      <LiveDemoModal
        project={demoProject}
        onClose={() => setDemoProject(null)}
        onOpenDetails={handleOpenDetailsFromDemo}
      />

      <EssayModal
        essay={selectedEssay}
        onClose={() => setSelectedEssay(null)}
      />

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
      />
    </div>
  );
}
