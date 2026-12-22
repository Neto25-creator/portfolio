import { ArrowUpRight, Download, Github, X } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  if (!project) return null;

  return (
    <div
      data-ui-interactive="true"
      className="fixed inset-0 z-50 flex justify-end bg-black/80"
      onClick={onClose}
    >
      <aside
        className="relative flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto border-l border-white/25 bg-[#070709] p-6 md:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-5">
            <div className="space-y-1.5">
              <div className="font-mono text-[11px] tracking-[0.2em] text-white/50">
                {project.index} // {project.deviceLabel}
              </div>
              <div className="font-mono text-[10px] tracking-[0.18em] text-white/75">
                {project.category}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes do projeto"
              className="flex h-10 w-10 items-center justify-center border border-white/25 text-white transition-colors hover:bg-white hover:text-black"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Title & summary */}
          <div className="space-y-3">
            <h2 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl font-bold tracking-tight text-white">
              {project.title}
            </h2>
            <p className="font-mono text-xs leading-relaxed tracking-[0.06em] text-white/70">
              {project.subtitle}
            </p>
            <p className="pt-2 text-sm leading-relaxed text-white/75">
              {project.summary}
            </p>
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-3 border border-white/20">
            {project.metrics.map((m, idx) => (
              <div
                key={m.label}
                className={`p-4 ${idx < project.metrics.length - 1 ? 'border-r border-white/20' : ''}`}
              >
                <div className="font-mono text-[10px] tracking-[0.16em] text-white/45">
                  {m.label}
                </div>
                <div className="mt-1.5 font-[family-name:var(--font-display)] text-lg md:text-xl font-bold text-white">
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          {/* Highlights */}
          <div className="space-y-3">
            <div className="font-mono text-[10px] tracking-[0.2em] text-white/45">
              DESTAQUES DE ENGENHARIA
            </div>
            <ul className="space-y-2.5">
              {project.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 border-l border-white/30 pl-3.5 text-sm leading-relaxed text-white/80"
                >
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Stack */}
          <div className="space-y-3">
            <div className="font-mono text-[10px] tracking-[0.2em] text-white/45">
              TECNOLOGIAS
            </div>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="border border-white/20 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] tracking-[0.1em] text-white/85"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-6 sm:flex-row">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 border border-white bg-white px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-black transition-colors hover:bg-transparent hover:text-white"
          >
            <Github className="h-4 w-4" />
            <span>VER NO GITHUB</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          {project.secondaryLink && (
            <a
              href={project.secondaryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 border border-white/30 bg-transparent px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <Download className="h-4 w-4" />
              <span>{project.secondaryLink.label}</span>
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}
