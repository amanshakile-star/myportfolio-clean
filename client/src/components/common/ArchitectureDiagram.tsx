import React from 'react';
import {
  ArrowRight,
  ArrowDown,
  Database,
  Smartphone,
  Globe,
  Server,
  Cloud,
  Cpu,
  ShieldCheck,
} from 'lucide-react';

interface ArchitectureNode {
  title: string;
  role: string;
  tech: string;
  icon?: string;
}

interface ArchitectureDiagramProps {
  slug: string;
  title: string;
  summary?: string;
}

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  slug,
  title,
}) => {
  let nodes: ArchitectureNode[] = [];
  let protocolLabels: string[] = [];

  if (slug === 'harmony-hotel') {
    nodes = [
      { title: 'Guest Client', role: 'Browser Viewport', tech: 'Desktop & Mobile Browsers', icon: 'globe' },
      { title: 'Frontend SPA', role: 'UI Layer', tech: 'React + TypeScript + Vite', icon: 'globe' },
      { title: 'Edge Delivery', role: 'Static Hosting', tech: 'Vercel Edge Network', icon: 'cloud' },
      { title: 'Inquiry Flow', role: 'Client Validation', tech: 'Guest Service Sections', icon: 'server' },
    ];
    protocolLabels = ['HTTPS Request', 'Static Assets', 'UI Interaction'];
  } else if (slug === 'note-taking-application') {
    nodes = [
      { title: 'Client App', role: 'Web Workspace', tech: 'React + Tailwind CSS', icon: 'globe' },
      { title: 'Rich Editor', role: 'Formatting & Tags', tech: 'Note Organization UI', icon: 'cpu' },
      { title: 'Auth Service', role: 'User Sign-In', tech: 'Firebase Authentication', icon: 'shield' },
      { title: 'Cloud Sync', role: 'Document Storage', tech: 'Cloud Firestore', icon: 'database' },
    ];
    protocolLabels = ['UI Action', 'Auth Token', 'Realtime Sync'];
  } else if (slug === 'aqua-link') {
    nodes = [
      { title: 'Role Portals', role: 'Customer / Vendor', tech: 'React + TypeScript', icon: 'globe' },
      { title: 'Access Control', role: 'Permissions', tech: 'Firebase Auth & Rules', icon: 'shield' },
      { title: 'Issue Reports', role: 'Pipe Damage Tracking', tech: 'Order & Report Views', icon: 'server' },
      { title: 'Data Store', role: 'Orders & Reports', tech: 'Cloud Firestore', icon: 'database' },
    ];
    protocolLabels = ['Auth Context', 'Validated Write', 'Live Queries'];
  } else if (slug === 'docuflow') {
    nodes = [
      { title: 'Offline PWA', role: 'Service Worker', tech: 'React + Vite + Workbox', icon: 'smartphone' },
      { title: 'OCR Engine', role: 'Image to Text', tech: 'Tesseract.js (Local)', icon: 'cpu' },
      { title: 'PDF & Slides', role: 'Client Processing', tech: 'PDF.js + pdf-lib', icon: 'server' },
      { title: 'Local Storage', role: 'Zero Uploads', tech: 'Browser localStorage', icon: 'database' },
    ];
    protocolLabels = ['Local File Read', 'Web Worker', 'On-Device Save'];
  } else if (slug === 'hafzi-center') {
    nodes = [
      { title: 'Android UI', role: 'Student & Teacher', tech: 'Kotlin + Jetpack Compose', icon: 'smartphone' },
      { title: 'State Layer', role: 'ViewModels', tech: 'Coroutines & StateFlow', icon: 'cpu' },
      { title: 'Offline Cache', role: 'Local Persistence', tech: 'Room SQLite + DataStore', icon: 'database' },
      { title: 'Cloud Sync', role: 'Auth & Sync', tech: 'Firebase Auth & Firestore', icon: 'cloud' },
    ];
    protocolLabels = ['Compose Event', 'DAO Query', 'Cloud Sync'];
  } else if (slug === 'crossfill') {
    nodes = [
      { title: 'Puzzle UI', role: 'Material 3', tech: 'Kotlin + Jetpack Compose', icon: 'smartphone' },
      { title: 'Domain Engine', role: 'Board & Hints', tech: 'CrosswordBoardEngine', icon: 'cpu' },
      { title: 'Stage Catalog', role: '150 Offline Stages', tech: 'StageAccessPolicy', icon: 'server' },
      { title: 'Local Storage', role: 'Progress & Wallet', tech: 'Room SQLite + DataStore', icon: 'database' },
    ];
    protocolLabels = ['Grid Input', 'Use Case', 'Room Transaction'];
  } else {
    nodes = [
      { title: 'Client Interface', role: 'Presentation Tier', tech: 'React + TypeScript', icon: 'globe' },
      { title: 'Core Logic', role: 'State & Rules', tech: 'Client Engine', icon: 'cpu' },
      { title: 'Persistence', role: 'Storage Layer', tech: 'Local / Cloud Storage', icon: 'database' },
      { title: 'Delivery', role: 'Runtime Host', tech: 'Web / Mobile', icon: 'cloud' },
    ];
    protocolLabels = ['Input', 'Process', 'Store'];
  }

  const renderIcon = (type?: string) => {
    switch (type) {
      case 'smartphone':
        return <Smartphone className="w-5 h-5 text-indigo-400" />;
      case 'database':
        return <Database className="w-5 h-5 text-cyan-400" />;
      case 'server':
        return <Server className="w-5 h-5 text-emerald-400" />;
      case 'cloud':
        return <Cloud className="w-5 h-5 text-purple-400" />;
      case 'cpu':
        return <Cpu className="w-5 h-5 text-amber-400" />;
      case 'shield':
        return <ShieldCheck className="w-5 h-5 text-rose-400" />;
      default:
        return <Globe className="w-5 h-5 text-brand-400" />;
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-dark-surface/60 p-6 md:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-white/10">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-brand-500 font-semibold">
            Architecture Overview
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            {title}
          </h3>
        </div>
        <span className="text-[11px] px-2.5 py-1 rounded bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-slate-300 font-mono">
          Data Flow
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-stretch">
        {nodes.map((node, index) => (
          <div key={index} className="flex flex-col md:flex-row items-center gap-2">
            <div className="w-full h-full bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2.5">
                <div className="p-2 rounded-lg bg-slate-100 dark:bg-white/5">
                  {renderIcon(node.icon)}
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  0{index + 1}
                </span>
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {node.title}
              </div>
              <div className="text-[11px] text-brand-600 dark:text-brand-400 font-medium mt-0.5">
                {node.role}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1.5">
                {node.tech}
              </div>
            </div>

            {index < nodes.length - 1 && (
              <div className="flex md:flex-col items-center justify-center shrink-0 text-slate-400 py-1">
                <ArrowDown className="w-4 h-4 md:hidden" />
                <ArrowRight className="w-4 h-4 hidden md:block" />
                <span className="text-[10px] font-mono text-slate-400 ml-1 md:ml-0 md:mt-1 whitespace-nowrap">
                  {protocolLabels[index]}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
