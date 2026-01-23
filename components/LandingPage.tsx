import React from 'react';
import { FileText } from 'lucide-react';
import { TEMPLATES } from '../templates';

interface LandingPageProps {
  onSelectTemplate: (templateId: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onSelectTemplate }) => {
  const templates = [
    { id: 'blank', name: 'Blank Document', description: 'Create a new document from scratch' },
    { id: 'resume', name: 'Resume', description: 'Standard professional resume format' },
    { id: 'report', name: 'Business Report', description: 'Structured report for corporate use' },
    { id: 'academic', name: 'Academic Paper', description: 'Formal academic layout and styling' },
  ];

  const recentDocuments = [
    { id: '1', name: 'Q4 Roadmap.lumina', location: 'Documents', date: 'Jan 24, 2:30 PM' },
    { id: '2', name: 'Design System.lumina', location: 'Projects', date: 'Jan 23, 11:15 AM' },
    { id: '3', name: 'Meeting Notes.lumina', location: 'Documents', date: 'Jan 22, 4:45 PM' },
    { id: '4', name: 'Project Proposal.lumina', location: 'Desktop', date: 'Jan 20, 9:20 AM' },
  ];

  return (
    <div className="min-h-screen w-full bg-neutral-900 text-zinc-100 flex items-center justify-center">
      <main className="w-full max-w-3xl px-8 py-12">
        {/* Header */}
        <header className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight mb-1">
            Create or open a document
          </h1>
          <p className="text-sm text-zinc-400">
            Choose a template to get started, or continue working on a recent file.
          </p>
        </header>

        {/* Templates */}
        <section className="mb-14">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-4">
            New Document
          </h2>

          <div className="grid grid-cols-2 gap-4">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => onSelectTemplate(template.id)}
                className="group rounded-xl border border-white/10 bg-neutral-800/40 p-5 text-left transition
                           hover:bg-neutral-800/70 hover:border-white/15"
              >
                <div className="mb-4 flex items-center justify-center w-11 h-11 rounded-lg bg-neutral-700/60">
                  <FileText size={22} className="text-zinc-300" strokeWidth={1.5} />
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-1">
                    {template.name}
                  </h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    {template.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Recent Documents */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-3">
            Recent Documents
          </h2>

          <div className="divide-y divide-white/5 rounded-xl border border-white/10 overflow-hidden">
            {recentDocuments.map((doc) => (
              <button
                key={doc.id}
                className="w-full px-4 py-3 text-left bg-neutral-800/30
                           hover:bg-neutral-800/60 transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText size={16} className="text-zinc-500 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">
                        {doc.name}
                      </div>
                      <div className="text-xs text-zinc-500 truncate">
                        {doc.location}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-zinc-500 whitespace-nowrap">
                    {doc.date}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
