import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, BarChart3, Download, ExternalLink, FileText, Github } from 'lucide-react';
import { MRP_PDF_URL } from '../config/portfolioConfig';
import { PortfolioProject } from '../types/portfolio';
import { isSafeHref } from '../utils/validation';

interface ProjectsSectionProps {
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject) => void;
}

function MrpCoverCard() {
  return (
    <div className="w-full h-full bg-[#FAF8F5] text-[#0E0E10] p-5 sm:p-6 flex flex-col items-center justify-between text-center border-b border-white/10">
      <div className="w-12 h-12 rounded-md bg-gradient-to-br from-[#0F4C81] to-[#E05A2B] flex items-center justify-center text-white font-bold text-xs tracking-wider shadow-sm">
        IPSA
      </div>
      <div className="my-2">
        <p className="text-[10px] font-semibold tracking-[0.16em] text-[#52525B] uppercase">
          Major Research Project
        </p>
        <p
          className="mt-1.5 text-xs sm:text-sm font-bold leading-snug text-[#09090B] max-w-[260px]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          A Study on Personal Budgeting and Financial Stress Among Students in Indore
        </p>
        <p className="mt-1.5 text-[10px] italic text-[#52525B]">
          Submitted to Devi Ahilya University, Indore
        </p>
      </div>
      <div className="w-full pt-2 border-t border-black/10 flex items-center justify-between text-[9px] text-[#52525B]">
        <span>Guide: Mr. Piyush Kumar Laad</span>
        <span className="font-semibold text-[#09090B]">MBA (FT) · 2025–27</span>
      </div>
    </div>
  );
}

export function PowerBiPlaceholderCover({ title }: { title: string }) {
  const bars = [42, 68, 54, 84, 72, 95, 63];
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#141416] via-[#1A1311] to-[#0E0E10] p-5 sm:p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs text-[#A69F99]">
        <span className="inline-flex items-center gap-1.5 text-[#EA6534] font-medium">
          <BarChart3 className="w-3.5 h-3.5" />
          Power BI · Power Query
        </span>
        <span className="font-mono text-[11px] tabular-nums">8,045 rows</span>
      </div>

      <div className="my-3 grid grid-cols-3 gap-2.5">
        <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
          <p className="text-[10px] text-[#A69F99]">Transactions</p>
          <p className="text-sm font-bold text-white tabular-nums">8,045</p>
        </div>
        <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
          <p className="text-[10px] text-[#A69F99]">Countries</p>
          <p className="text-sm font-bold text-[#EA6534] tabular-nums">15</p>
        </div>
        <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
          <p className="text-[10px] text-[#A69F99]">Visuals</p>
          <p className="text-sm font-bold text-white">Trend · Map</p>
        </div>
      </div>

      <div className="flex items-end gap-2 h-14 px-1">
        {bars.map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-sm bg-gradient-to-t from-[#C84419] to-[#EA6534]"
            style={{ height: `${h}%`, opacity: 0.65 + (i % 3) * 0.12 }}
          />
        ))}
      </div>
      <p className="mt-2 text-[10px] text-[#A69F99] truncate">{title}</p>
    </div>
  );
}

export function ProjectsSection({ projects, onSelectProject }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [cardGlow, setCardGlow] = useState<{ id: string; x: number; y: number } | null>(null);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    projects.forEach((p) => {
      if (p.category.trim()) unique.add(p.category.trim());
    });
    return ['All', ...Array.from(unique)];
  }, [projects]);

  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : 'All';

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((p) => p.category.trim() === activeCategory);
  }, [projects, activeCategory]);

  return (
    <section
      id="projects"
      className="relative z-10 bg-[#08080A] max-w-6xl mx-auto px-5 sm:px-8 lg:pl-20 py-20 sm:py-28 border-t border-white/10"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#EA6534]">
            03 · Work ({String(projects.length).padStart(2, '0')})
          </p>
          <h2 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Projects & Case Studies
          </h2>
        </div>

        {categories.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter projects"
            className="inline-flex items-center gap-1 p-1 bg-[#0E0E10] border border-white/10 rounded-xl overflow-x-auto max-w-full"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-white' : 'text-[#A69F99] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projectFilterActive"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-[#E05A2B] -z-0"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <motion.div layout className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout">
          {filtered.map((project) => {
            const isMrp = project.id === 'proj-mrp-research' || project.liveUrl.toLowerCase().endsWith('.pdf');
            const isPowerBiFallback = project.id === 'proj-retail-transaction-dashboard' && !project.imageUrl;
            const hasGithub = isSafeHref(project.repoUrl);
            const pdfHref =
              !project.liveUrl || project.liveUrl.includes('MRP_Project_kaushik_jain_')
                ? MRP_PDF_URL
                : project.liveUrl;
            const hasPdf = isMrp && isSafeHref(pdfHref);

            return (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 26, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                whileHover={{ y: -6 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setCardGlow({
                    id: project.id,
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }}
                onMouseLeave={() => setCardGlow((prev) => (prev?.id === project.id ? null : prev))}
                className="relative group rounded-2xl bg-[#0E0E10] border border-white/10 hover:border-[#EA6534]/60 overflow-hidden flex flex-col transition-colors shadow-[0_14px_38px_rgba(0,0,0,0.34)]"
              >
                {cardGlow?.id === project.id && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
                    style={{
                      background: `radial-gradient(320px circle at ${cardGlow.x}px ${cardGlow.y}px, rgba(234, 101, 52, 0.16), transparent 68%)`,
                    }}
                  />
                )}
                {/* Clickable thumbnail */}
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="relative w-full aspect-[16/10] overflow-hidden bg-[#141416] text-left cursor-pointer border-b border-white/10"
                >
                  {project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain bg-[#141416] transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  ) : isMrp ? (
                    <MrpCoverCard />
                  ) : isPowerBiFallback ? (
                    <PowerBiPlaceholderCover title={project.title} />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#1C1411] to-[#0E0E10] p-6 flex flex-col justify-between">
                      <span className="font-mono text-xs text-[#EA6534]">{project.year}</span>
                      <p className="text-xl font-bold text-white leading-snug">{project.title}</p>
                    </div>
                  )}

                  <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0E0E10]/90 border border-[#EA6534]/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 -rotate-45 group-hover:rotate-0 transition-all duration-300">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>

                {/* Body */}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#A69F99]">
                    <span className="truncate">
                      {project.category} · <span className="font-mono tabular-nums">{project.year}</span>
                    </span>
                    {project.role && <span className="text-[#EA6534] shrink-0">{project.role}</span>}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="mt-2.5 text-left cursor-pointer"
                  >
                    <h3 className="text-lg sm:text-xl font-semibold text-white group-hover:text-[#EA6534] transition-colors leading-snug">
                      {project.title}
                    </h3>
                  </button>

                  <p className="mt-2.5 text-sm text-[#A69F99] leading-relaxed flex-1">
                    {project.summary}
                  </p>

                  <p className="mt-4 pt-4 border-t border-white/10 text-xs text-[#F5F0EB]/70">
                    {project.technologies.join(' · ')}
                  </p>

                  {/* Action row */}
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>View Details</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>

                    {hasPdf && (
                      <>
                        <a
                          href={pdfHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#E05A2B] hover:bg-[#EA6534] rounded-lg transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Open PDF</span>
                        </a>
                        <a
                          href={pdfHref}
                          download="MRP_Project_Kaushik_Jain.pdf"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F5F0EB] border border-white/20 hover:border-[#EA6534] rounded-lg transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </a>
                      </>
                    )}

                    {hasGithub && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#E05A2B] hover:bg-[#EA6534] rounded-lg transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>View on GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
