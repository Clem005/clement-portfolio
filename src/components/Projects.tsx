import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import { revealCard, revealHeading, useReveal } from '../lib/motion';
import { absoluteUrl, tidyText } from '../lib/text';
import TiltCard from './TiltCard';

const GitHubLogo = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.02c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A4.8 4.8 0 0 0 8 18v4"></path>
  </svg>
);

interface ProjectType {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  outcomes: string;
}

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<ProjectType | null>(null);
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const reveal = useReveal();

  useEffect(() => {
    const fetchLiveProjects = async () => {
      try {
        const res = await fetch('/api/projects');
        const data: ProjectType[] = await res.json();
        // Tidy stray spacing from the database (wording unchanged).
        setProjects(data.map((project) => ({
          ...project,
          title: tidyText(project.title),
          description: tidyText(project.description),
          outcomes: tidyText(project.outcomes),
          liveUrl: absoluteUrl(project.liveUrl),
          tags: (project.tags ?? []).map(tidyText),
        })));
      } catch (error) {
        console.error("Failed to fetch projects from backend:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLiveProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; }
  }, [selectedProject]);

  // Close the details panel with Escape
  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedProject(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProject]);


  return (
    <section id="projects" className="w-full py-20 lg:py-32 bg-black flex justify-center px-4 md:px-8">
      <div className="max-w-6xl w-full flex flex-col items-center">
        
        <motion.h2
          variants={revealHeading}
          {...reveal}
          className="origin-bottom text-4xl md:text-5xl font-serif text-white mb-12 lg:mb-20 text-center tracking-wide"
        >
          Selected Projects
        </motion.h2>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" as const }} className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full" />
            <p className="text-white/50 tracking-widest text-xs uppercase">Loading Database...</p>
          </div>
        ) : projects.length === 0 ? (
          <p className="text-white/30 text-sm py-20">No projects found. Add some from the Admin Panel!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {projects.map((project, idx) => (
              <motion.div
                key={project.id}
                variants={revealCard}
                {...reveal}
                custom={idx % 3} // stagger cards that share a row
              >
              <TiltCard
                role="button"
                tabIndex={0}
                aria-label={`${project.title}. View project details`}
                onClick={() => setSelectedProject(project)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedProject(project); } }}
                className="group relative h-[400px] md:h-[450px] w-full rounded-2xl overflow-hidden cursor-pointer bg-white/5 border border-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <img 
                  src={project.imageUrl} 
                  alt={project.title} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => { 
                    e.currentTarget.src = `https://placehold.co/600x800/111111/ffffff?text=${encodeURIComponent(project.title)}` 
                  }}
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-60 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-500" />
                
                <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end translate-y-12 group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-500 ease-out">
                  <h3 className="text-xl md:text-2xl font-serif text-white mb-2 drop-shadow-md">
                    {project.title}
                  </h3>
                  
                  <div className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-500 delay-100">
                    <p className="text-[13px] md:text-sm text-white/80 mb-4 line-clamp-2 md:line-clamp-3 leading-relaxed">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {project.tags.slice(0, 3).map((tag, tagIdx) => (
                        <span key={tagIdx} className="text-[10px] tracking-wider uppercase text-white/90 bg-white/10 border border-white/10 px-2 py-1 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
              </motion.div>
            ))}
          </div>
        )}

      </div>

      {/* --- REBUILT SLIDE-UP MODAL --- */}
      {/* Rendered at the page root so the section's 3D transform can't affect its fixed positioning */}
      {createPortal(<AnimatePresence>
        {selectedProject && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              // PERFECT FLUID LAYOUT: Never exceeds 90vh, uses true Flex row/col
              className="glass-card w-full max-w-5xl bg-black border border-white/10 rounded-[2rem] flex flex-col md:flex-row overflow-hidden relative max-h-[90vh]"
            >
              
              {/* ABSOLUTE X BUTTON: Z-index completely above everything */}
              <button 
                onClick={() => setSelectedProject(null)}
                aria-label="Close"
                className="absolute top-4 right-4 md:top-6 md:right-6 text-white hover:text-white transition-colors bg-black/50 backdrop-blur-md border border-white/10 rounded-full p-2 z-50"
              >
                <X size={24} />
              </button>

              {/* LEFT SIDE: Image */}
              {/* On mobile: fixed 250px tall. On desktop/tablet: fluid height perfectly matching the text area! */}
              <div className="w-full md:w-[45%] h-[250px] md:h-auto relative flex-shrink-0 bg-white/5">
                <img 
                  src={selectedProject.imageUrl} 
                  alt={selectedProject.title} 
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.src = `https://placehold.co/600x800/111111/ffffff?text=${encodeURIComponent(selectedProject.title)}` }}
                />
              </div>

              {/* RIGHT SIDE: Details (Independent Scrolling Container) */}
              <div className="w-full md:w-[55%] flex flex-col overflow-y-auto p-6 md:p-10 pt-10 md:pt-12">
                
                {/* pr-12 ensures the text NEVER slides underneath the absolute X button */}
                <h3 className="text-3xl md:text-4xl font-serif text-white mb-6 pr-12">
                  {selectedProject.title}
                </h3>
                
                <p className="text-sm md:text-base text-white/70 font-light leading-relaxed mb-6">
                  {selectedProject.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-8">
                  {selectedProject.tags.map((tag, idx) => (
                    <span key={idx} className="text-xs tracking-wider uppercase text-white/80 bg-white/10 border border-white/10 px-3 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mb-8 p-5 bg-white/5 border border-white/10 rounded-xl">
                  <h4 className="text-[10px] tracking-widest text-white/50 uppercase mb-2">Key Outcome</h4>
                  <p className="text-sm text-white/90 font-medium leading-relaxed">
                    {selectedProject.outcomes}
                  </p>
                </div>

                <div className="flex flex-wrap gap-4 mt-auto pb-4">
                  {selectedProject.liveUrl && (
                    <a href={selectedProject.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-widest uppercase bg-white text-black hover:bg-white/80 transition-colors rounded-lg">
                      <ExternalLink size={16} /> Live Site
                    </a>
                  )}
                  {selectedProject.githubUrl && (
                    <a href={selectedProject.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-widest uppercase bg-transparent text-white border border-white/20 hover:bg-white/10 transition-colors rounded-lg">
                      <GitHubLogo /> GitHub
                    </a>
                  )}
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </section>
  );
}