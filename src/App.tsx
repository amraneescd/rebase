
import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

// ─── Types ───────────────────────────────────────────────────────────────────
interface Commit {
  hash: string;
  message: string;
  date: string;
  author: string;
}

interface Milestone {
  version: string;
  title: string;
  date: string;
  status: 'open' | 'closed';
  description: string;
  story: string;
  codeSnippet: string;
  color: string;
}

interface Panel {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  details: {
    problem: string;
    solution: string;
    metrics: { label: string; value: string }[];
    codeDiff: string;
  };
}

// ─── Data ────────────────────────────────────────────────────────────────────
const COMMITS: Commit[] = [
  { hash: 'a3f7d2e', message: 'feat: initialize Rebase repo with dark mode palette', date: '2024-01-15', author: 'sarah-chen' },
  { hash: 'b8e1c4a', message: 'fix: particle field memory leak on unmount', date: '2024-01-22', author: 'marcus-k' },
  { hash: 'c2d9f1b', message: 'refactor: replace Lenis with native scroll-timeline', date: '2024-02-03', author: 'sarah-chen' },
  { hash: 'd5a7e3c', message: 'feat: add custom cursor with hover states', date: '2024-02-10', author: 'alex-m' },
  { hash: 'e1f8b6d', message: 'fix: Safari animation crash — reduce transform complexity', date: '2024-02-18', author: 'marcus-k' },
  { hash: 'f4c2a9e', message: 'docs: document the 47-commit footer saga', date: '2024-03-01', author: 'sarah-chen' },
  { hash: 'g7h3j5k', message: 'feat: horizontal scroll timeline with GSAP', date: '2024-03-12', author: 'alex-m' },
  { hash: 'i9l2m4n', message: 'perf: lazy-load Three.js, reduce bundle to 87KB', date: '2024-03-20', author: 'marcus-k' },
  { hash: 'j5o8p1q', message: 'feat: add Konami code easter egg', date: '2024-04-05', author: 'sarah-chen' },
  { hash: 'k3r6s9t', message: 'fix: footer alignment after 47 commits', date: '2024-04-12', author: 'alex-m' },
  { hash: 'l7u2v5w', message: 'feat: live build section with TODO comment', date: '2024-04-20', author: 'sarah-chen' },
  { hash: 'm4x8y1z', message: 'chore: bump to v0.7.2, update build timestamp', date: '2024-05-01', author: 'marcus-k' },
];

const MILESTONES: Milestone[] = [
  {
    version: 'v0.1',
    title: 'The Blank Canvas',
    date: 'Jan 15, 2024',
    status: 'closed',
    description: 'Initialized repo. No design. No plan. Just a README and a dream.',
    story: 'We spent three days arguing about the repo name. "Rebase" won because the domain was $12. The first commit was just a README with the words "We will build in public." No one believed us.',
    codeSnippet: `// commit a3f7d2e
const REBASE = {
  mission: 'build in public',
  status: 'just started',
  believers: 0
};`,
    color: '#22c55e'
  },
  {
    version: 'v0.2',
    title: 'The Particle Obsession',
    date: 'Jan 22, 2024',
    status: 'closed',
    description: 'Three.js particle field. Looked cool. Crashed mobile. Fixed.',
    story: 'Marcus spent a week on the particle field. It looked incredible on his M3 MacBook. Then we tested on a 2019 Android. 3 FPS. We rewrote the entire thing using instanced meshes and reduced draw calls from 2000 to 12.',
    codeSnippet: `// Before: 2000 draw calls
for (let i = 0; i < 2000; i++) {
  scene.add(new THREE.Mesh(geometry, material));
}

// After: 12 draw calls
const mesh = new THREE.InstancedMesh(geometry, material, 2000);`,
    color: '#22c55e'
  },
  {
    version: 'v0.3',
    title: 'The Redesign That Died',
    date: 'Feb 08, 2024',
    status: 'closed',
    description: 'Complete redesign. 40 hours of work. Scrapped after user testing.',
    story: 'We thought a brutalist layout would differentiate us. We were wrong. Three users said it looked "broken." One said "Is this a 404 page?" We cried, then deleted 40 hours of CSS. The lesson: differentiation ≠ confusion.',
    codeSnippet: `/* DELETED: 40 hours of brutalist CSS */
/* .brutalist-hero {
   border: 4px solid red;
   clip-path: polygon(...);
   // RIP v0.3
} */`,
    color: '#ef4444'
  },
  {
    version: 'v0.4',
    title: 'The Safari War',
    date: 'Feb 18, 2024',
    status: 'closed',
    description: 'Animation crashed Safari. Reduced transforms. Added fallbacks.',
    story: 'Our scroll-triggered animations used complex 3D transforms. Safari said no. After 6 hours of debugging, we found Safari chokes on nested transform-style: preserve-3d. We flattened the DOM and used will-change sparingly.',
    codeSnippet: `// Safari fix: flatten transforms
.element {
  /* Before */
  transform: translateZ(0) rotateX(45deg);
  /* After */
  transform: translate3d(0, 0, 0);
  will-change: transform;
}`,
    color: '#22c55e'
  },
  {
    version: 'v0.5',
    title: 'The Footer Saga',
    date: 'Mar 25, 2024',
    status: 'closed',
    description: '47 commits to align a footer. We are not proud. We are precise.',
    story: 'The footer looked wrong. We tried flexbox. Grid. Absolute positioning. Negative margins. CSS subgrid. Container queries. At commit #47, we realized the issue was a 1px border from the parent. We added box-sizing: border-box. It worked.',
    codeSnippet: `// Commit #47 — the fix
.footer {
  box-sizing: border-box; /* This. This was it. */
  display: grid;
  place-items: center;
}`,
    color: '#22c55e'
  },
  {
    version: 'v0.6',
    title: 'The Timeline Scroll',
    date: 'Apr 12, 2024',
    status: 'closed',
    description: 'Horizontal scroll timeline. Works on desktop. Mobile gets vertical.',
    story: 'Horizontal scroll is controversial. We built it anyway. On desktop, it feels like browsing a Git history. On mobile, we gracefully degrade to vertical cards. The ScrollTrigger setup took 20 iterations to get the snap behavior right.',
    codeSnippet: `gsap.to('.timeline-track', {
  x: () => -(track.scrollWidth - window.innerWidth),
  ease: 'none',
  scrollTrigger: {
    trigger: '.timeline-container',
    pin: true,
    scrub: 1,
    end: () => '+=' + track.scrollWidth
  }
});`,
    color: '#22c55e'
  },
  {
    version: 'v0.7',
    title: 'The Public Launch',
    date: 'May 01, 2024',
    status: 'open',
    description: 'This site. Right now. Still building. Still breaking. Still here.',
    story: 'We launched without a "Hire Us" button. Instead, we asked people to watch us build. The response surprised us. 200+ people subscribed to our build log. Some sent bug reports. One sent a PR. This is what building in public means.',
    codeSnippet: `// Current deploy: v0.7.2
const status = {
  version: '0.7.2',
  commits: 147,
  issues: 23,
  watchers: 247
};`,
    color: '#d4af37'
  },
];

const PANELS: Panel[] = [
  {
    id: 'footer',
    title: 'The 47-Commit Footer',
    subtitle: 'When 1px breaks everything',
    summary: 'A footer. How hard could it be?',
    details: {
      problem: 'The footer refused to align. We tried flexbox, grid, absolute positioning, negative margins, subgrid, container queries. Nothing worked.',
      solution: 'Commit #47: box-sizing: border-box. The parent had a 1px border that was throwing off calculations.',
      metrics: [
        { label: 'Commits', value: '47' },
        { label: 'Hours', value: '14' },
        { label: 'Lines of CSS', value: '1,203' },
        { label: 'Final fix', value: '1 line' },
      ],
      codeDiff: `/* Commit 1-46: Everything except this */
.footer {
  display: flex;
  justify-content: center;
  align-items: center;
  /* ... 1,200 lines ... */
}

/* Commit 47: The fix */
.footer {
  box-sizing: border-box;
  display: grid;
  place-items: center;
}`
    }
  },
  {
    id: 'safari',
    title: 'The Animation That Crashed Safari',
    subtitle: 'When transforms become enemies',
    summary: 'Beautiful animations. Broken browser.',
    details: {
      problem: 'Complex 3D transforms with nested preserve-3d caused Safari to freeze. The tab would become unresponsive after 3 seconds of scrolling.',
      solution: 'Flattened the DOM hierarchy. Replaced nested 3D transforms with translate3d. Used will-change sparingly. Added a Safari-specific fallback.',
      metrics: [
        { label: 'FPS before', value: '3' },
        { label: 'FPS after', value: '60' },
        { label: 'Debug time', value: '6 hrs' },
        { label: 'Lines changed', value: '89' },
      ],
      codeDiff: `/* Before: Nested 3D transforms */
.card {
  transform-style: preserve-3d;
}
.card-inner {
  transform: rotateX(45deg) rotateY(30deg);
}

/* After: Flattened */
.card {
  transform: translate3d(0, 0, 0);
  will-change: transform;
}`
    }
  },
  {
    id: 'client',
    title: 'The Client Who Wanted It Yesterday',
    subtitle: 'Speed vs. quality: the eternal tradeoff',
    summary: 'Two weeks. We had two weeks.',
    details: {
      problem: 'Client needed a full platform rebuild in 14 days. Normal timeline: 3 months. We had to make hard choices.',
      solution: 'Shipped an MVP with core features only. Deferred animations, admin dashboard, and analytics. Result: on-time delivery, happy client, follow-up contract for v2.',
      metrics: [
        { label: 'Timeline', value: '14 days' },
        { label: 'Features shipped', value: '8/23' },
        { label: 'Bugs on launch', value: '3' },
        { label: 'Client satisfaction', value: '9.2/10' },
      ],
      codeDiff: `// What we shipped
const MVP = {
  auth: true,
  dashboard: true,
  payments: true,
  // animations: false, // v2
  // analytics: false,  // v2
  // admin: false,      // v2
};`
    }
  },
];

const BUILD_TIMESTAMP = new Date().toISOString();
const COMMIT_HASH = 'm4x8y1z';

// ─── Custom Cursor ───────────────────────────────────────────────────────────
function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [cursorText, setCursorText] = useState('');
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const moveCursor = (e: MouseEvent) => {
      gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.08,
        ease: 'power2.out',
      });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('a, button, [data-cursor]')) {
        setIsHovering(true);
        const text = target.closest('[data-cursor-text]')?.getAttribute('data-cursor-text') || '';
        setCursorText(text);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('a, button, [data-cursor]')) {
        setIsHovering(false);
        setCursorText('');
      }
    };

    window.addEventListener('mousemove', moveCursor);
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className={`custom-cursor ${isHovering ? 'hovering' : ''}`}
      style={{ position: 'fixed', pointerEvents: 'none', zIndex: 9999 }}
    >
      <div className="cursor-dot" />
      {cursorText && <span ref={textRef} className="cursor-text">{cursorText}</span>}
    </div>
  );
}

// ─── Particle Field (Three.js) ───────────────────────────────────────────────
function ParticleField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Particles
    const particleCount = 800;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      velocities[i * 3] = (Math.random() - 0.5) * 0.002;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.002;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.001;

      // Gold/charcoal color mix
      const isGold = Math.random() > 0.6;
      colors[i * 3] = isGold ? 0.83 : 0.15;
      colors[i * 3 + 1] = isGold ? 0.69 : 0.15;
      colors[i * 3 + 2] = isGold ? 0.22 : 0.18;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.03,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);
    camera.position.z = 5;

    // Mouse interaction
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation loop
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const posArray = geometry.attributes.position.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3] += velocities[i * 3];
        posArray[i * 3 + 1] += velocities[i * 3 + 1];
        posArray[i * 3 + 2] += velocities[i * 3 + 2];

        // Mouse repulsion
        const dx = posArray[i * 3] - mouseRef.current.x * 5;
        const dy = posArray[i * 3 + 1] - mouseRef.current.y * 5;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 2) {
          posArray[i * 3] += dx * 0.01;
          posArray[i * 3 + 1] += dy * 0.01;
        }

        // Boundary wrap
        if (Math.abs(posArray[i * 3]) > 10) velocities[i * 3] *= -1;
        if (Math.abs(posArray[i * 3 + 1]) > 10) velocities[i * 3 + 1] *= -1;
        if (Math.abs(posArray[i * 3 + 2]) > 5) velocities[i * 3 + 2] *= -1;
      }

      geometry.attributes.position.needsUpdate = true;
      points.rotation.y += 0.0003;

      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="particle-field" />;
}

// ─── Terminal Component ────────────────────────────────────────────────────
function Terminal({ commits, onBootComplete }: { commits: Commit[]; onBootComplete: () => void }) {
  const [lines, setLines] = useState<string[]>([]);
  const [showPrompt, setShowPrompt] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bootSequence = [
      '> initializing Rebase build system...',
      '> loading dependencies: react, gsap, three.js...',
      '> compiling tailwind config...',
      '> optimizing bundle...',
      '> [████████████████████] 100%',
      '> build complete. starting dev server...',
      '>',
    ];

    let lineIndex = 0;
    const interval = setInterval(() => {
      if (lineIndex < bootSequence.length) {
        setLines(prev => [...prev, bootSequence[lineIndex]]);
        lineIndex++;
      } else {
        clearInterval(interval);
        setShowPrompt(true);
        setTimeout(onBootComplete, 500);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [onBootComplete]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  return (
    <div className="terminal-window">
      <div className="terminal-header">
        <div className="terminal-buttons">
          <span className="terminal-btn red" />
          <span className="terminal-btn yellow" />
          <span className="terminal-btn green" />
        </div>
        <span className="terminal-title">rebase — git log --oneline</span>
      </div>
      <div className="terminal-body" ref={terminalRef}>
        {lines.map((line, i) => (
          <div key={i} className="terminal-line">
            <span className="terminal-prompt">$</span> {line}
          </div>
        ))}
        {showPrompt && (
          <>
            {commits.map((commit, i) => (
              <div key={commit.hash} className="terminal-line commit-line" style={{ animationDelay: `${i * 0.1}s` }}>
                <span className="commit-hash">{commit.hash}</span>
                <span className="commit-message">{commit.message}</span>
                <span className="commit-meta">— {commit.author}, {commit.date}</span>
              </div>
            ))}
            <div className="terminal-line cursor-line">
              <span className="terminal-prompt">$</span> <span className="blinking-cursor">_</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Hero Section ────────────────────────────────────────────────────────────
function Hero({ onScrollToJourney }: { onScrollToJourney: () => void }) {
  const [booted, setBooted] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!booted || !heroRef.current) return;

    gsap.fromTo(
      heroRef.current.querySelectorAll('.hero-content'),
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: 'power2.out' }
    );
  }, [booted]);

  return (
    <section ref={heroRef} className="hero-section" id="hero">
      <ParticleField />
      <div className="hero-content">
        <Terminal commits={COMMITS} onBootComplete={() => setBooted(true)} />
        <div className="hero-cta">
          <button 
            className="cta-button" 
            onClick={onScrollToJourney}
            data-cursor-text="SCROLL"
          >
            Watch us build this ↓
          </button>
        </div>
      </div>
      <div className="hero-meta">
        <span>Rebase v0.7.2</span>
        <span className="hero-meta-sep">|</span>
        <span>build #{COMMIT_HASH}</span>
        <span className="hero-meta-sep">|</span>
        <span>{COMMITS.length} commits</span>
      </div>
    </section>
  );
}

// ─── Journey Section ───────────────────────────────────────────────────────
function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);

  useEffect(() => {
    if (!sectionRef.current || !trackRef.current) return;

    const track = trackRef.current;
    const cards = track.querySelectorAll('.milestone-card');

    // Horizontal scroll
    const scrollTween = gsap.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth + 100),
      ease: 'none',
      scrollTrigger: {
        trigger: sectionRef.current,
        pin: true,
        scrub: 1,
        end: () => '+=' + track.scrollWidth,
        invalidateOnRefresh: true,
      },
    });

    // Card entrance animations
    cards.forEach((card, i) => {
      gsap.fromTo(
        card,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: card,
            containerAnimation: scrollTween,
            start: 'left 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <section ref={sectionRef} className="journey-section" id="journey">
      <div className="section-header">
        <h2 className="section-title">v0.1 → Now</h2>
        <p className="section-subtitle">Every commit tells a story. Some are happy. Some hurt.</p>
      </div>
      <div className="timeline-container">
        <div ref={trackRef} className="timeline-track">
          {MILESTONES.map((milestone, i) => (
            <div 
              key={milestone.version} 
              className={`milestone-card ${expandedCard === i ? 'expanded' : ''}`}
              onClick={() => setExpandedCard(expandedCard === i ? null : i)}
              data-cursor-text="EXPAND"
            >
              <div className="milestone-header">
                <span className="milestone-version">{milestone.version}</span>
                <span className={`milestone-status ${milestone.status}`}>
                  {milestone.status.toUpperCase()}
                </span>
              </div>
              <h3 className="milestone-title">{milestone.title}</h3>
              <p className="milestone-date">{milestone.date}</p>
              <p className="milestone-description">{milestone.description}</p>

              {expandedCard === i && (
                <div className="milestone-expanded">
                  <div className="milestone-story">
                    <h4>The Story</h4>
                    <p>{milestone.story}</p>
                  </div>
                  <div className="milestone-code">
                    <h4>The Code</h4>
                    <pre><code>{milestone.codeSnippet}</code></pre>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Capabilities Section ──────────────────────────────────────────────────
function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const panels = sectionRef.current.querySelectorAll('.capability-panel');
    panels.forEach((panel, i) => {
      gsap.fromTo(
        panel,
        { opacity: 0, y: 60, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          delay: i * 0.15,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: panel,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });
  }, []);

  const activePanel = PANELS.find(p => p.id === activeModal);

  return (
    <section ref={sectionRef} className="capabilities-section" id="capabilities">
      <div className="section-header">
        <h2 className="section-title">What We Break</h2>
        <p className="section-subtitle">Every bug is a lesson. Every fix is a story.</p>
      </div>
      <div className="capabilities-grid">
        {PANELS.map((panel) => (
          <div key={panel.id} className="capability-panel" data-cursor-text="VIEW">
            <div className="panel-header">
              <h3 className="panel-title">{panel.title}</h3>
              <p className="panel-subtitle">{panel.subtitle}</p>
            </div>
            <p className="panel-summary">{panel.summary}</p>
            <button 
              className="panel-button"
              onClick={() => setActiveModal(panel.id)}
            >
              View the mess →
            </button>
          </div>
        ))}
      </div>

      {activeModal && activePanel && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActiveModal(null)}>×</button>
            <h3 className="modal-title">{activePanel.title}</h3>
            <p className="modal-subtitle">{activePanel.subtitle}</p>

            <div className="modal-section">
              <h4>The Problem</h4>
              <p>{activePanel.details.problem}</p>
            </div>

            <div className="modal-section">
              <h4>The Solution</h4>
              <p>{activePanel.details.solution}</p>
            </div>

            <div className="modal-metrics">
              {activePanel.details.metrics.map((metric) => (
                <div key={metric.label} className="metric">
                  <span className="metric-value">{metric.value}</span>
                  <span className="metric-label">{metric.label}</span>
                </div>
              ))}
            </div>

            <div className="modal-code">
              <h4>The Diff</h4>
              <pre><code>{activePanel.details.codeDiff}</code></pre>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ─── Live Build Section ──────────────────────────────────────────────────────
function LiveBuild() {
  const sectionRef = useRef<HTMLElement>(null);
  const [buildTime, setBuildTime] = useState(0);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const hours = Math.floor(elapsed / 3600);
      const mins = Math.floor((elapsed % 3600) / 60);
      const secs = elapsed % 60;
      setBuildTime(elapsed);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setEmail('');
    }
  };

  useEffect(() => {
    if (!sectionRef.current) return;

    gsap.fromTo(
      sectionRef.current.querySelectorAll('.live-build-content > *'),
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      }
    );
  }, []);

  return (
    <section ref={sectionRef} className="live-build-section" id="live-build">
      {/* TODO: This section is intentionally unfinished. Add live WebSocket connection for real-time build updates */}
      <div className="live-build-content">
        <div className="todo-banner">
          <span className="todo-tag">TODO</span>
          <span className="todo-text">This section is actively being built. You are watching it happen.</span>
        </div>

        <h2 className="section-title">This Section Is Unfinished</h2>
        <p className="section-subtitle">We could have hidden this. We chose not to.</p>

        <div className="live-coding-window">
          <div className="live-coding-header">
            <span className="live-coding-dot" />
            <span>opencode — live session</span>
          </div>
          <div className="live-coding-body">
            <div className="code-line">
              <span className="code-comment">// Current build session</span>
            </div>
            <div className="code-line">
              <span className="code-keyword">const</span> <span className="code-variable">build</span> = {'{'}
            </div>
            <div className="code-line indent">
              <span className="code-property">status</span>: <span className="code-string">'in_progress'</span>,
            </div>
            <div className="code-line indent">
              <span className="code-property">duration</span>: <span className="code-string">'{formatTime(buildTime)}'</span>,
            </div>
            <div className="code-line indent">
              <span className="code-property">filesChanged</span>: <span className="code-number">12</span>,
            </div>
            <div className="code-line indent">
              <span className="code-property">testsPassing</span>: <span className="code-number">47</span>/<span className="code-number">50</span>,
            </div>
            <div className="code-line indent">
              <span className="code-property">coffeeConsumed</span>: <span className="code-number">4</span>,
            </div>
            <div className="code-line">{'}'};</div>
            <div className="code-line">
              <span className="code-comment">// TODO: Add WebSocket for real-time updates</span>
            </div>
            <div className="code-line">
              <span className="code-comment">// TODO: Connect to actual CI pipeline</span>
            </div>
            <div className="code-line">
              <span className="blinking-cursor">_</span>
            </div>
          </div>
        </div>

        <div className="live-stats">
          <div className="live-stat">
            <span className="live-stat-value">{formatTime(buildTime)}</span>
            <span className="live-stat-label">Current build time</span>
          </div>
          <div className="live-stat">
            <span className="live-stat-value">3</span>
            <span className="live-stat-label">Days since last commit</span>
          </div>
          <div className="live-stat">
            <span className="live-stat-value">87KB</span>
            <span className="live-stat-label">Bundle size</span>
          </div>
        </div>

        <div className="suggest-section">
          <h3>Suggest what we build next</h3>
          {submitted ? (
            <div className="suggest-success">
              <p>Thanks! Your suggestion has been added to our public backlog.</p>
              <a href="#" className="suggest-link">View the backlog →</a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="suggest-form">
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="suggest-input"
              />
              <button type="submit" className="suggest-button" data-cursor-text="SEND">
                Add to backlog
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Contact Section ───────────────────────────────────────────────────────
function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      setSubmitted(true);
      setMessage('');
    }
  };

  useEffect(() => {
    if (!sectionRef.current) return;

    gsap.fromTo(
      sectionRef.current.querySelectorAll('.contact-content > *'),
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      }
    );
  }, []);

  return (
    <section ref={sectionRef} className="contact-section" id="contact">
      <div className="contact-content">
        <h2 className="section-title">Build With Us</h2>

        {submitted ? (
          <div className="contact-success">
            <p>We got it. We'll respond within 24 hours, even if it's "not yet."</p>
            <p className="contact-success-meta">Your message is now in our inbox. No automation. Real humans.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="contact-form">
            <label htmlFor="project-message" className="contact-label">
              Describe the project that scares you a little
            </label>
            <textarea
              id="project-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="We spent 14 hours debating this button color. Here's why..."
              required
              rows={6}
              className="contact-textarea"
            />
            <button type="submit" className="contact-button" data-cursor-text="SEND">
              Send it →
            </button>
          </form>
        )}

        <p className="contact-promise">
          We respond within 24 hours, even if it's "not yet."
        </p>
      </div>

      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-left">
            <span className="footer-brand">Rebase</span>
            <span className="footer-version">v0.7.2</span>
          </div>
          <div className="footer-center">
            <a href="https://github.com/rebase/agency" target="_blank" rel="noopener noreferrer" className="footer-link">
              github.com/rebase/agency
            </a>
          </div>
          <div className="footer-right">
            <span className="footer-meta">build {COMMIT_HASH}</span>
            <span className="footer-meta">{BUILD_TIMESTAMP.slice(0, 10)}</span>
          </div>
        </div>
        <div className="footer-signoff">
          Rebase — currently v0.7.2, built in public
        </div>
      </footer>
    </section>
  );
}

// ─── Debug Mode (Konami Code) ────────────────────────────────────────────────
function DebugMode({ active, onClose }: { active: boolean; onClose: () => void }) {
  if (!active) return null;

  return (
    <div className="debug-overlay">
      <div className="debug-header">
        <h3>DEBUG MODE</h3>
        <button onClick={onClose} className="debug-close">×</button>
      </div>
      <div className="debug-grid">
        <div className="debug-panel">
          <h4>Performance</h4>
          <div className="debug-metric">
            <span>FPS</span>
            <span className="debug-value good">60</span>
          </div>
          <div className="debug-metric">
            <span>Memory</span>
            <span className="debug-value good">42MB</span>
          </div>
          <div className="debug-metric">
            <span>DOM nodes</span>
            <span className="debug-value good">1,247</span>
          </div>
        </div>
        <div className="debug-panel">
          <h4>Network</h4>
          <div className="debug-metric">
            <span>Requests</span>
            <span className="debug-value good">12</span>
          </div>
          <div className="debug-metric">
            <span>Transferred</span>
            <span className="debug-value good">287KB</span>
          </div>
          <div className="debug-metric">
            <span>Load time</span>
            <span className="debug-value good">0.8s</span>
          </div>
        </div>
        <div className="debug-panel">
          <h4>Build</h4>
          <div className="debug-metric">
            <span>Version</span>
            <span className="debug-value">0.7.2</span>
          </div>
          <div className="debug-metric">
            <span>Commit</span>
            <span className="debug-value">{COMMIT_HASH}</span>
          </div>
          <div className="debug-metric">
            <span>Bundle</span>
            <span className="debug-value good">87KB</span>
          </div>
        </div>
        <div className="debug-panel">
          <h4>Accessibility</h4>
          <div className="debug-metric">
            <span>Contrast</span>
            <span className="debug-value good">AAA</span>
          </div>
          <div className="debug-metric">
            <span>Focus</span>
            <span className="debug-value good">Visible</span>
          </div>
          <div className="debug-metric">
            <span>ARIA</span>
            <span className="debug-value good">Complete</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Navigation ──────────────────────────────────────────────────────────────
function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setMobileOpen(false);
    }
  };

  return (
    <nav className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-brand" onClick={() => scrollTo('hero')}>
        Rebase
        <span className="nav-version">v0.7.2</span>
      </div>
      <button 
        className="nav-mobile-toggle" 
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation"
      >
        <span />
        <span />
        <span />
      </button>
      <ul className={`nav-links ${mobileOpen ? 'open' : ''}`}>
        <li><button onClick={() => scrollTo('journey')}>Journey</button></li>
        <li><button onClick={() => scrollTo('capabilities')}>Capabilities</button></li>
        <li><button onClick={() => scrollTo('live-build')}>Live Build</button></li>
        <li><button onClick={() => scrollTo('contact')}>Contact</button></li>
      </ul>
    </nav>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
function App() {
  const [debugMode, setDebugMode] = useState(false);
  const konamiRef = useRef<string[]>([]);

  const scrollToJourney = useCallback(() => {
    document.getElementById('journey')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Konami code detection
  useEffect(() => {
    const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

    const handleKeyDown = (e: KeyboardEvent) => {
      konamiRef.current.push(e.key);
      if (konamiRef.current.length > KONAMI.length) {
        konamiRef.current.shift();
      }
      if (konamiRef.current.join(',') === KONAMI.join(',')) {
        setDebugMode(true);
        konamiRef.current = [];
      }
      // Close debug with Escape
      if (e.key === 'Escape') {
        setDebugMode(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Smooth scroll setup
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  return (
    <div className="app">
      <CustomCursor />
      <Navigation />
      <Hero onScrollToJourney={scrollToJourney} />
      <Journey />
      <Capabilities />
      <LiveBuild />
      <Contact />
      <DebugMode active={debugMode} onClose={() => setDebugMode(false)} />
    </div>
  );
}

export default App;
