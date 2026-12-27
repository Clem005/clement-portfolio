import { useRef, type RefObject } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { revealGroup, revealHeading, revealItem, useReveal } from '../lib/motion';
import { useMediaQuery } from '../lib/media';

interface FeaturedProject {
  id: string;
  title: string;
  kind: string;
  description: string;
  facts: { value: string; label: string }[];
  url: string;
  /** Screenshot shown in the browser window, with its pixel size. */
  page: { src: string; width: number; height: number };
  phone: string;
  /** Light the window casts behind itself, in the product's own colour. */
  glow: string;
}

// Screenshots rather than live iframes: Concordly refuses to be embedded
// (X-Frame-Options: DENY), and a picture costs far less than loading two apps.
const featured: FeaturedProject[] = [
  {
    id: 'concordly',
    title: 'Concordly',
    kind: 'AI governance platform',
    description:
      'Concordly checks each AI system a business runs against POPIA, the EU AI Act and the law in every market it serves. It marks the exact clauses that apply and says what to fix first.',
    facts: [
      { value: '156', label: 'legal obligations' },
      { value: '18', label: 'rule packs' },
      { value: '11', label: 'plain questions' },
    ],
    url: 'https://concordly.vercel.app/',
    page: { src: '/featured/concordly-page.webp', width: 1440, height: 4320 },
    phone: '/featured/concordly-phone.webp',
    glow: 'rgb(52 92 235 / 0.34)',
  },
  {
    id: 'arena-pools',
    title: 'Arena Pools',
    kind: 'Real-time multiplayer game',
    description:
      'Ten players, ninety seconds, one pool. Take credits from your rivals, guard your own and finish in the top three to split it. Bots fill empty seats, so a round always starts, and it is all play money.',
    facts: [
      { value: '10', label: 'players a round' },
      { value: '90s', label: 'on the clock' },
      { value: 'Top 3', label: 'split the pool' },
    ],
    url: 'https://arena-poolz.vercel.app/',
    page: { src: '/featured/arena-pools-page.webp', width: 1920, height: 1200 },
    phone: '/featured/arena-pools-phone.webp',
    glow: 'rgb(52 200 224 / 0.26)',
  },
];

/** Height / width of the visible page area inside the browser window. */
const VIEW_RATIO = 10 / 16;

/**
 * One project: a browser window that stands up in 3D as it scrolls into view, with
 * the page moving inside it, above a short description. Side by side, the two
 * windows start angled towards each other; stacked (phones), the turn is gentler.
 *
 * The window is always fully upright while the section heading is still on screen.
 * `heldBy` is the scroll track when the section holds still (large screens): both
 * windows then follow the track, whose position is not affected by the hold.
 */
function Card({ project, side, paired, heldBy }: {
  project: FeaturedProject;
  side: 1 | -1;
  paired: boolean;
  heldBy: RefObject<HTMLDivElement | null> | null;
}) {
  const reduceMotion = useReducedMotion();
  const reveal = useReveal();
  const windowRef = useRef<HTMLDivElement>(null);
  const target = heldBy ?? windowRef;

  // 1. Standing up: done by the time the whole window is in view.
  const { scrollYProgress: entering } = useScroll({
    target,
    offset: heldBy ? ['start 0.9', 'start 0.35'] : ['start end', 'end 0.88'],
  });
  // 2. Using the site: only starts once the window is upright.
  const { scrollYProgress: browsing } = useScroll({
    target,
    offset: heldBy ? ['start 0.15', 'start -0.7'] : ['end 0.8', 'start start'],
  });
  // A little weight, so the window glides instead of tracking the wheel exactly.
  const enter = useSpring(entering, { stiffness: 220, damping: 34, mass: 0.4 });
  const browse = useSpring(browsing, { stiffness: 140, damping: 30, mass: 0.4 });

  const turn = paired ? side : side * 0.4;
  const rotateX = useTransform(enter, [0, 1], [50, 0]);
  const rotateY = useTransform(enter, [0, 1], [32 * turn, 0]);
  const scale = useTransform(enter, [0, 1], [0.76, 1]);
  const phoneY = useTransform(() => 80 * (1 - enter.get()) - 24 * browse.get());
  const glowScale = useTransform(enter, [0, 1], [0.6, 1.1]);

  // Tall screenshots scroll inside the window; single-screen ones start close and pull back.
  const { page } = project;
  const pageRatio = page.height / page.width;
  const isTall = pageRatio > VIEW_RATIO + 0.01;
  const maxShift = isTall ? (1 - VIEW_RATIO / pageRatio) * 100 : 0;
  const pageY = useTransform(browse, [0, 1], ['0%', `-${maxShift}%`]);
  const pageScale = useTransform(enter, [0, 1], isTall ? [1, 1] : [1.45, 1]);

  return (
    <article aria-labelledby={`flagship-${project.id}`} className="flex flex-col min-w-0">
      <div ref={windowRef} className="relative w-full [perspective:1200px]">
        <motion.div
          aria-hidden="true"
          className="absolute -inset-[18%] pointer-events-none"
          style={{ background: `radial-gradient(closest-side, ${project.glow}, transparent)`, scale: reduceMotion ? 1 : glowScale }}
        />
        <motion.a
          href={project.url}
          target="_blank"
          rel="noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          className="relative block [transform-style:preserve-3d]"
          style={reduceMotion ? undefined : { rotateX, rotateY, scale }}
        >
          {/* Browser window */}
          <div className="rounded-xl overflow-hidden border border-white/15 bg-[#0b0b0c] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]">
            <div className="flex items-center gap-1.5 h-7 px-3 border-b border-white/10 bg-[#161617]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
              <span className="mx-auto pr-9 text-[11px] text-white/50">{new URL(project.url).host}</span>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden">
              <motion.img
                src={page.src}
                width={page.width}
                height={page.height}
                alt=""
                loading="lazy"
                decoding="async"
                className="block w-full h-auto origin-top"
                style={reduceMotion ? undefined : { y: pageY, scale: pageScale }}
              />
            </div>
          </div>

          {/* Phone, floating in front of the window's outer edge */}
          <motion.div
            className={`absolute -bottom-[8%] w-[19%] ${side === 1 ? 'left-[3%] xl:-left-[4%]' : 'right-[3%] xl:-right-[4%]'}`}
            style={reduceMotion ? undefined : { y: phoneY, z: 70 }}
          >
            <div className="rounded-[14%/7%] overflow-hidden border-[3px] border-[#1d1d1f] outline-1 outline-white/20 bg-black shadow-[0_24px_48px_rgba(0,0,0,0.75)]">
              <img src={project.phone} alt="" loading="lazy" decoding="async" className="block w-full aspect-[390/844] object-cover object-top" />
            </div>
          </motion.div>
        </motion.a>
      </div>

      <motion.div variants={revealGroup} {...reveal} className="flex-1 flex flex-col items-start mt-14 lg:mt-16">
        <motion.p variants={revealItem} className="text-sm text-white/55 mb-2">{project.kind}</motion.p>
        <motion.h3 variants={revealHeading} id={`flagship-${project.id}`} className="text-3xl lg:text-4xl font-serif text-white mb-4 origin-bottom">
          {project.title}
        </motion.h3>
        {/* flex-1 keeps the facts and buttons of both cards on the same line */}
        <motion.p variants={revealItem} className="flex-1 text-sm lg:text-[15px] text-white/75 font-light leading-relaxed max-w-[56ch] mb-6">
          {project.description}
        </motion.p>
        <motion.dl variants={revealItem} className="flex gap-6 lg:gap-8 mb-7">
          {project.facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse justify-end">
              <dt className="text-xs text-white/55 mt-1">{fact.label}</dt>
              <dd className="font-serif text-xl lg:text-2xl text-white whitespace-nowrap">{fact.value}</dd>
            </div>
          ))}
        </motion.dl>
        <motion.div variants={revealItem}>
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-white text-black hover:bg-white/85 transition-colors rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Visit {project.title}
            <ArrowUpRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </motion.div>
      </motion.div>
    </article>
  );
}

export default function Featured() {
  const reveal = useReveal();
  const trackRef = useRef<HTMLDivElement>(null);
  const paired = useMediaQuery('(min-width: 768px)');
  // Hold the heading and both windows on screen for a moment, where they fit together.
  const held = useMediaQuery('(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');

  return (
    // The glow and tilted windows reach past the edges: clip them so the page never scrolls sideways
    <section id="flagship" className="w-full bg-black py-20 lg:py-28 px-5 md:px-8 overflow-clip">
      {/* 100px clears the navbar */}
      <div ref={trackRef} className="relative">
        <div className={held ? 'sticky top-[100px]' : ''}>
          <motion.h2
            variants={revealHeading}
            {...reveal}
            className="text-4xl md:text-5xl font-serif text-white text-center tracking-wide mb-12 origin-bottom"
          >
            Flagship Projects
          </motion.h2>
          <div className="max-w-[1120px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-16 gap-y-20">
            {featured.map((project, i) => (
              // Remount when the hold switches on or off so scroll tracking re-binds
              <Card key={`${project.id}-${held}`} project={project} side={i % 2 === 0 ? 1 : -1} paired={paired} heldBy={held ? trackRef : null} />
            ))}
          </div>
        </div>
        {/* How long the scene holds. Must be an element: sticky can't move into padding. */}
        {held && <div aria-hidden="true" className="h-[55vh]" />}
      </div>
    </section>
  );
}
