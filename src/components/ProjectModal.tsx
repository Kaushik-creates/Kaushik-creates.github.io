import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Download, ExternalLink, FileText, Github, X } from 'lucide-react';
import { MRP_PDF_URL } from '../config/portfolioConfig';
import { PortfolioProject } from '../types/portfolio';
import { isSafeHref } from '../utils/validation';
import { PowerBiPlaceholderCover } from './ProjectsSection';

interface ProjectModalProps {
  project: PortfolioProject | null;
  allProjects: PortfolioProject[];
  onClose: () => void;
  onNavigate: (project: PortfolioProject) => void;
}

export function ProjectModal({ project, allProjects, onClose, onNavigate }: ProjectModalProps) {
  const [imageZoomed, setImageZoomed] = useState(false);

  useEffect(() => {
    setImageZoomed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const currentIndex = allProjects.findIndex((p) => p.id === project.id);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (imageZoomed) setImageZoomed(false);
        else onClose();
      } else if (event.key === 'ArrowRight' && allProjects.length > 1 && !imageZoomed) {
        onNavigate(allProjects[(currentIndex + 1) % allProjects.length]);
      } else if (event.key === 'ArrowLeft' && allProjects.length > 1 && !imageZoomed) {
        onNavigate(allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length]);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, allProjects, onClose, onNavigate, imageZoomed]);

  if (!project) return null;

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const isPdf = project.id === 'proj-mrp-research' || project.liveUrl.toLowerCase().endsWith('.pdf');
  const hasLive = !isPdf && isSafeHref(project.liveUrl);
  const hasRepo = isSafeHref(project.repoUrl);
  const pdfHref =
    !project.liveUrl || project.liveUrl.includes('MRP_Project_kaushik_jain_')
      ? MRP_PDF_URL
      : project.liveUrl;

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0E0E10] text-[#F5F0EB] rounded-2xl border border-[#EA6534]/40 shadow-2xl"
        >
          {/* Sticky top bar */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-[#0E0E10]/95 backdrop-blur-md border-b border-white/10">
            <p className="text-xs text-[#A69F99] truncate">
              {project.category} · <span className="font-mono tabular-nums">{project.year}</span>
              {project.role ? ` · ${project.role}` : ''}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="w-9 h-9 rounded-lg border border-white/15 hover:border-[#EA6534] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Two-step click behavior: projects with GitHub link open repoUrl on clicking the preview image */}
          {project.imageUrl ? (
            hasRepo ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title} on GitHub`}
                className="group relative w-full bg-[#141416] border-b border-white/10 overflow-hidden block cursor-pointer"
              >
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/9] object-contain bg-[#141416] transition-transform duration-300 group-hover:scale-[1.015]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E0E10]/90 border border-[#EA6534]/50 text-xs font-medium text-white shadow-lg transition-colors group-hover:bg-[#E05A2B]">
                  <Github className="w-3.5 h-3.5" />
                  <span>Click image to open on GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setImageZoomed((z) => !z)}
                className="w-full bg-[#141416] border-b border-white/10 overflow-hidden block cursor-zoom-in"
                aria-label="Toggle full-size preview image"
              >
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className={`w-full transition-all duration-300 ${
                    imageZoomed ? 'max-h-none object-contain' : 'aspect-[16/9] object-cover object-top'
                  }`}
                />
              </button>
            )
          ) : project.id === 'proj-retail-transaction-dashboard' && hasRepo ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.title} on GitHub`}
              className="group relative w-full aspect-[16/9] bg-[#141416] border-b border-white/10 overflow-hidden block cursor-pointer"
            >
              <PowerBiPlaceholderCover title={project.title} />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E0E10]/90 border border-[#EA6534]/50 text-xs font-medium text-white shadow-lg transition-colors group-hover:bg-[#E05A2B]">
                <Github className="w-3.5 h-3.5" />
                <span>Click preview to open on GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </span>
            </a>
          ) : null}

          {/* Body */}
          <div className="p-6 sm:p-8">
            <h2
              id="project-modal-title"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
            >
              {project.title}
            </h2>

            <p className="mt-4 text-base text-[#F5F0EB]/85 leading-relaxed">{project.summary}</p>

            {project.details && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white">Overview</h3>
                <p className="mt-2.5 text-sm text-[#A69F99] leading-[1.75] whitespace-pre-line">
                  {project.details}
                </p>
              </div>
            )}

            {project.highlights.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white">Key Findings & Outcomes</h3>
                <ul className="mt-3 space-y-2.5">
                  {project.highlights.map((item) => (
                    <li key={item} className="text-sm text-[#F5F0EB]/85 flex gap-3 leading-relaxed">
                      <span aria-hidden="true" className="text-[#EA6534] shrink-0">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.technologies.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white">Tools & Methods</h3>
                <p className="mt-2 text-sm text-[#A69F99]">{project.technologies.join(' · ')}</p>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isPdf && isSafeHref(pdfHref) && (
                <>
                  <a
                    href={pdfHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#E05A2B] hover:bg-[#EA6534] rounded-lg transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Open PDF Report</span>
                  </a>
                  <a
                    href={pdfHref}
                    download="MRP_Project_Kaushik_Jain.pdf"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#F5F0EB] border border-white/20 hover:border-[#EA6534] rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </a>
                </>
              )}

              {hasRepo && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#E05A2B] hover:bg-[#EA6534] rounded-lg transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>View on GitHub</span>
                </a>
              )}

              {hasLive && !hasRepo && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#E05A2B] hover:bg-[#EA6534] rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Link</span>
                </a>
              )}
            </div>
          </div>

          {/* Prev / Next */}
          {allProjects.length > 1 && (
            <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-t border-white/10 bg-[#141416]">
              <button
                type="button"
                onClick={() =>
                  onNavigate(allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length])
                }
                className="inline-flex items-center gap-2 text-xs font-medium text-[#A69F99] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <span className="font-mono text-xs text-[#A69F99] tabular-nums">
                {currentIndex + 1} / {allProjects.length}
              </span>
              <button
                type="button"
                onClick={() => onNavigate(allProjects[(currentIndex + 1) % allProjects.length])}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#A69F99] hover:text-white transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
