import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Cpu,
  Database,
  FileCode2,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
  CheckCircle,
  Terminal,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import TiltCard from '../components/common/TiltCard';
import ParticleField from '../components/three/ParticleField';
import ContactSection from '../components/landing/ContactSection';
import { useAuth } from '../context/AuthContext';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { useCountUp } from '../hooks/useCountUp';

const HeroSphereCanvas = lazy(() => import('../components/three/HeroSphereCanvas'));

function StatCounter({ value, suffix = '', decimals = 0, label, sublabel, start }) {
  const animated = useCountUp(value, start, 1350);
  const formatted = decimals > 0 ? animated.toFixed(decimals) : Math.round(animated).toLocaleString();

  return (
    <div className="glass-card rounded-2xl p-6 text-center">
      <div className="font-display text-3xl sm:text-4xl font-bold neon-text">
        {formatted}
        {suffix}
      </div>
      <div className="mt-2 text-sm font-semibold text-white">{label}</div>
      <div className="mt-1 text-xs text-slate-400">{sublabel}</div>
    </div>
  );
}

const FEATURES = [
  {
    icon: Users,
    title: 'Unified Student Registry',
    desc: 'Create, inspect, replace, patch, and remove student records with strict roll-number and email uniqueness.',
    accent: 'from-cyan-400 to-blue-500',
  },
  {
    icon: Search,
    title: 'Real-Time Search & Pagination',
    desc: 'Server-side MongoDB regex search, active/inactive filtering, marks sorting, and cursor-ready pagination.',
    accent: 'from-blue-400 to-indigo-500',
  },
  {
    icon: BarChart3,
    title: 'Live Performance Analytics',
    desc: 'MongoDB aggregation pipelines power interactive Recharts visualizations for cohort distribution and subject averages.',
    accent: 'from-purple-400 to-pink-500',
  },
  {
    icon: ShieldCheck,
    title: 'Zero-Trust JWT Auth',
    desc: 'Bcrypt-hashed credentials, 7-day JWT access tokens, silent refresh rotation, and route-level guards.',
    accent: 'from-emerald-400 to-cyan-500',
  },
  {
    icon: Layers,
    title: 'Clean MVC Architecture',
    desc: 'Modular Express controllers, Mongoose schemas, validation middleware, and centralized error handling.',
    accent: 'from-amber-400 to-orange-500',
  },
  {
    icon: Globe,
    title: 'Cloud-Native Ready',
    desc: 'Configured out of the box for Vercel frontend hosting, Render Node services, and MongoDB Atlas clusters.',
    accent: 'from-violet-400 to-cyan-400',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Authenticate Securely',
    desc: 'Register or sign in with bcrypt-salted credentials to receive a signed 7-day JWT and refresh token.',
  },
  {
    step: '02',
    title: 'Manage Cohort Records',
    desc: 'Add students with subject-level marks, toggle active status, and query paginated datasets instantaneously.',
  },
  {
    step: '03',
    title: 'Analyze & Optimize',
    desc: 'Inspect live MongoDB aggregations across grade brackets, subject averages, and recent academic activity.',
  },
];

const TECH_STACK = [
  { name: 'React 18 + Vite', role: 'Component UI & bundling', color: 'text-cyan-300 border-cyan-500/30' },
  { name: 'Three.js + R3F', role: 'Interactive WebGL 3D sphere', color: 'text-purple-300 border-purple-500/30' },
  { name: 'Tailwind CSS', role: 'Glassmorphism design system', color: 'text-sky-300 border-sky-500/30' },
  { name: 'Framer Motion', role: 'Scroll-linked choreography', color: 'text-pink-300 border-pink-500/30' },
  { name: 'Recharts', role: 'Responsive analytics charts', color: 'text-emerald-300 border-emerald-500/30' },
  { name: 'Node.js + Express', role: 'RESTful MVC API layer', color: 'text-lime-300 border-lime-500/30' },
  { name: 'MongoDB + Mongoose', role: 'Schema validation & aggregations', color: 'text-green-300 border-green-500/30' },
  { name: 'JWT + bcryptjs', role: 'Stateless auth & hashing', color: 'text-amber-300 border-amber-500/30' },
];

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/students?page=1&limit=10&search=ra&sort=marks', desc: 'Paginated query + search + sort' },
  { method: 'GET', path: '/api/students/:id', desc: 'Fetch single student record' },
  { method: 'POST', path: '/api/students', desc: 'Create validated student entry' },
  { method: 'PUT', path: '/api/students/:id', desc: 'Replace complete student document' },
  { method: 'PATCH', path: '/api/students/:id', desc: 'Partially update selected fields' },
  { method: 'DELETE', path: '/api/students/:id', desc: 'Delete student from MongoDB' },
  { method: 'POST', path: '/api/auth/register | /login | /refresh', desc: 'JWT auth lifecycle (7d expiry)' },
  { method: 'POST', path: '/api/contact', desc: 'Persist landing page inquiries' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const reducedMotion = useReducedMotionPref();
  const scrollProgressRef = useRef(0);
  const statsSectionRef = useRef(null);
  const [statsVisible, setStatsVisible] = useState(false);

  const { scrollYProgress } = useScroll();
  const heroParallaxY = useTransform(scrollYProgress, [0, 0.3], [0, reducedMotion ? 0 : 70]);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      scrollProgressRef.current = latest;
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  useEffect(() => {
    const el = statsSectionRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#030712] text-slate-100">
      <ParticleField reducedMotion={reducedMotion} />

      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-grid-pattern bg-[size:48px_48px] opacity-30" />
      <div className="pointer-events-none fixed -top-40 left-1/4 z-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/3 -right-32 z-0 h-[420px] w-[420px] rounded-full bg-purple-600/15 blur-[140px]" />

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030712]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" aria-label="StudentVerse Home">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <a href="#about" className="hover:text-cyan-300 transition-colors">About</a>
            <a href="#features" className="hover:text-cyan-300 transition-colors">Features</a>
            <a href="#architecture" className="hover:text-cyan-300 transition-colors">API</a>
            <a href="#security" className="hover:text-cyan-300 transition-colors">Security</a>
            <a href="#contact" className="hover:text-cyan-300 transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary">
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary hidden sm:inline-flex">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* 1. HERO SECTION */}
        <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              style={{ y: heroParallaxY }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300 shadow-glow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Assisted Full-Stack Academic Architecture
              </div>

              <div className="space-y-4">
                <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white">
                  STUDENT<span className="neon-text">VERSE</span>
                </h1>
                <p className="text-lg sm:text-xl font-medium text-cyan-200/90">
                  Smarter Student Management. One Connected Platform.
                </p>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-slate-400">
                  An intelligent full-stack student data platform combining interactive 3D WebGL
                  telemetry, JWT-secured RESTful APIs, MongoDB aggregations, and real-time cohort
                  analytics.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-primary px-7 py-3.5 text-base">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="#features" className="btn-secondary px-7 py-3.5 text-base">
                  Explore Features
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-lg">
                <div>
                  <div className="font-display text-xl font-bold text-white">6 REST</div>
                  <div className="text-xs text-slate-400">CRUD Endpoints</div>
                </div>
                <div>
                  <div className="font-display text-xl font-bold text-cyan-300">7-Day</div>
                  <div className="text-xs text-slate-400">JWT Security</div>
                </div>
                <div>
                  <div className="font-display text-xl font-bold text-purple-300">MVC</div>
                  <div className="text-xs text-slate-400">MongoDB Atlas</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="glass-panel relative rounded-3xl p-2 sm:p-4 overflow-hidden">
                <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-full border border-white/10 bg-slate-950/70 px-3 py-1 text-[11px] font-mono text-cyan-300 backdrop-blur-md">
                  Interactive 3D Data Sphere • Drag or Scroll
                </div>
                <Suspense
                  fallback={
                    <div className="flex h-[380px] sm:h-[460px] lg:h-[540px] items-center justify-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-14 w-14 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
                        <span className="text-xs font-mono text-slate-400">
                          Initializing 3D WebGL Sphere...
                        </span>
                      </div>
                    </div>
                  }
                >
                  <HeroSphereCanvas scrollRef={scrollProgressRef} reducedMotion={reducedMotion} />
                </Suspense>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. ABOUT STUDENTVERSE */}
        <section id="about" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="glass-panel rounded-3xl p-8 sm:p-12 grid gap-8 lg:grid-cols-2 items-center"
            >
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                  About StudentVerse
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
                  Built for Modern Academic Intelligence
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
                  StudentVerse bridges high-craft SaaS design with production-grade full-stack
                  engineering. Instead of static spreadsheets or fragmented tools, administrators
                  manage student cohorts, subject evaluations, and active enrollments inside a single
                  real-time system backed by MongoDB Atlas.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { icon: Database, label: 'Persistent MongoDB Store', val: 'Indexed & Validated' },
                  { icon: Zap, label: 'Instant Query Engine', val: 'Search, Filter & Sort' },
                  { icon: KeyRound, label: 'Encrypted Credentials', val: '12-Round Bcrypt Salting' },
                  { icon: Cpu, label: 'Aggregation Telemetry', val: 'Real-Time Recharts UI' },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <item.icon className="h-5 w-5 text-cyan-400" />
                    <div className="mt-3 text-sm font-semibold text-white">{item.label}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{item.val}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. FEATURES SECTION WITH 3D CARD TILT */}
        <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-mono uppercase tracking-widest text-purple-400">
                Platform Capabilities
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
                Engineered for Speed, Clarity & Control
              </h2>
              <p className="mt-3 text-sm text-slate-400">
                Every workflow connects end-to-end with verified API contracts, schema validation,
                and interactive visual feedback.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat, idx) => (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                >
                  <TiltCard disabled={reducedMotion} className="h-full">
                    <div className="glass-card h-full rounded-2xl p-6 flex flex-col">
                      <div
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${feat.accent} p-[1px]`}
                      >
                        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-slate-950">
                          <feat.icon className="h-5 w-5 text-cyan-300" />
                        </div>
                      </div>
                      <h3 className="mt-5 font-display text-lg font-semibold text-white">
                        {feat.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">{feat.desc}</p>
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS */}
        <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                Workflow
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
                From Login to Live Cohort Insights
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="glass-panel rounded-2xl p-7 relative overflow-hidden"
                >
                  <div className="font-mono text-4xl font-bold text-cyan-500/25">{item.step}</div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. TECHNOLOGY STACK */}
        <section id="tech-stack" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-purple-400">
                  Technology Stack
                </span>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
                  Modern MERN + 3D Web Stack
                </h2>
              </div>
              <p className="text-sm text-slate-400 max-w-md">
                Separated frontend and backend services engineered for independent scaling on Vercel
                and Render.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TECH_STACK.map((tech) => (
                <div
                  key={tech.name}
                  className={`glass-panel rounded-2xl p-5 border ${tech.color.split(' ')[1]}`}
                >
                  <div className={`font-display text-base font-semibold ${tech.color.split(' ')[0]}`}>
                    {tech.name}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{tech.role}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. API ARCHITECTURE */}
        <section id="architecture" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                  MVC REST Architecture
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  Clean Separation of Concerns
                </h2>
                <p className="text-sm leading-relaxed text-slate-400">
                  Requests flow through Helmet security headers, CORS origin validation, JWT
                  authentication guards, and express-validator rules before reaching isolated MVC
                  controllers and Mongoose schemas.
                </p>
                <div className="glass-panel rounded-2xl p-5 space-y-3 font-mono text-xs">
                  <div className="flex items-center gap-2 text-cyan-300">
                    <Server className="h-4 w-4" />
                    <span>React Client → Express Router → Middleware</span>
                  </div>
                  <div className="flex items-center gap-2 text-purple-300">
                    <FileCode2 className="h-4 w-4" />
                    <span>Controllers → Mongoose Models → MongoDB Atlas</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-300">
                    <Terminal className="h-4 w-4" />
                    <span>Consistent HTTP Codes: 200 · 201 · 204 · 400 · 401 · 404 · 500</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 glass-panel rounded-2xl p-6 overflow-hidden">
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-xs text-slate-300">RESTful Endpoints</span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                    JSON Envelope
                  </span>
                </div>
                <div className="space-y-2.5">
                  {API_ENDPOINTS.map((ep) => (
                    <div
                      key={ep.path}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/5 bg-slate-950/60 px-4 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="shrink-0 rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono font-semibold text-cyan-300">
                          {ep.method}
                        </span>
                        <code className="truncate font-mono text-slate-200">{ep.path}</code>
                      </div>
                      <span className="text-slate-400 shrink-0">{ep.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. SECURITY FEATURES */}
        <section id="security" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="glass-panel rounded-3xl p-8 sm:p-12">
              <div className="max-w-2xl">
                <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
                  Security First
                </span>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
                  Defense-in-Depth Data Protection
                </h2>
              </div>
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    icon: Lock,
                    title: 'Bcrypt Password Hashing',
                    desc: '12-round salted bcrypt hashes ensure plain-text passwords are never persisted or returned.',
                  },
                  {
                    icon: KeyRound,
                    title: '7-Day JWT + Refresh',
                    desc: 'Stateless Bearer tokens paired with automatic refresh rotation on 401 expiry.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Helmet & Strict CORS',
                    desc: 'Hardened HTTP security headers and allowlisted origin policies across environments.',
                  },
                  {
                    icon: CheckCircle,
                    title: 'Schema & Input Validation',
                    desc: 'Dual validation via express-validator and Mongoose schema rules prevents malformed data.',
                  },
                ].map((sec) => (
                  <div key={sec.title} className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                    <sec.icon className="h-5 w-5 text-emerald-400" />
                    <h3 className="mt-3 font-display text-base font-semibold text-white">
                      {sec.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{sec.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. STATISTICS SECTION */}
        <section id="stats" ref={statsSectionRef} className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center max-w-xl mx-auto mb-12">
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                Platform Benchmarks
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
                Built for Academic Reliability
              </h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <StatCounter
                value={100}
                suffix="%"
                label="REST API Coverage"
                sublabel="GET, POST, PUT, PATCH, DELETE"
                start={statsVisible}
              />
              <StatCounter
                value={7}
                suffix=" Days"
                label="JWT Token Lifecycle"
                sublabel="With automatic refresh endpoint"
                start={statsVisible}
              />
              <StatCounter
                value={12}
                suffix=" Rounds"
                label="Bcrypt Salt Factor"
                sublabel="Zero plain-text password storage"
                start={statsVisible}
              />
              <StatCounter
                value={99.9}
                decimals={1}
                suffix="%"
                label="Schema Integrity"
                sublabel="Unique roll & email constraints"
                start={statsVisible}
              />
            </div>
          </div>
        </section>

        {/* 9. CALL TO ACTION + CONTACT FORM */}
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl text-center glass-card rounded-3xl p-10 sm:p-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Ready to Launch Your <span className="neon-text">StudentVerse</span> Workspace?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
              Create an administrator account in seconds, explore live MongoDB-backed charts, and
              manage your entire student registry effortlessly.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-primary px-8 py-3.5">
                {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-secondary px-8 py-3.5">
                Sign In to Console
              </Link>
            </div>
          </div>
        </section>

        <ContactSection />
      </main>

      {/* 10. PROFESSIONAL FOOTER */}
      <footer className="relative z-10 border-t border-white/10 bg-[#020611]/90 py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <Logo />
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <a href="#about" className="hover:text-cyan-300 transition-colors">About</a>
            <a href="#features" className="hover:text-cyan-300 transition-colors">Features</a>
            <a href="#architecture" className="hover:text-cyan-300 transition-colors">API Architecture</a>
            <a href="#contact" className="hover:text-cyan-300 transition-colors">Contact</a>
            <Link to="/login" className="hover:text-cyan-300 transition-colors">Dashboard Login</Link>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} STUDENTVERSE • AI-Assisted Software Development Lab
          </p>
        </div>
      </footer>
    </div>
  );
}
