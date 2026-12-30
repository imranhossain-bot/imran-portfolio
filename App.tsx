import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowDownRight,
  ArrowUp,
  Award,
  Check,
  Code2,
  Command,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  Send,
  Sparkles,
  Terminal,
  User,
  X,
} from "lucide-react";
import {
  CERTIFICATES,
  CREATIVE_INTERESTS,
  EDUCATION,
  PROFILE,
  PROJECTS,
  ROLES,
  SKILLS,
  type CertificateItem,
} from "./data/portfolioData";
import ParticleBackground from "./components/ParticleBackground";
import CustomCursor from "./components/CustomCursor";
import MagneticButton from "./components/MagneticButton";
import TiltCard3D from "./components/TiltCard3D";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Terminal", href: "#terminal" },
  { label: "Skills", href: "#skills" },
  { label: "Education", href: "#education" },
  { label: "Projects", href: "#projects" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];

type TerminalLine = { type: "cmd" | "out"; text: string };

export default function App() {
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [certCategory, setCertCategory] = useState("All");
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const cmdInputRef = useRef<HTMLInputElement>(null);

  const [termInput, setTermInput] = useState("");
  const [termHistory, setTermHistory] = useState<TerminalLine[]>([
    { type: "out", text: "Welcome to ImranOS v1.0. Type 'help' to see available commands." },
  ]);
  const termEndRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [formStatus, setFormStatus] = useState<"idle" | "error" | "notice">("idle");
  const [formMsg, setFormMsg] = useState("");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 25,
    restDelta: 0.001,
  });

  // Always start from the very top on page load / refresh
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => setShowTopBtn(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setSelectedCert(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 50);
    } else {
      setCmdQuery("");
    }
  }, [cmdOpen]);

  // Only auto-scroll terminal after user runs a command
  useEffect(() => {
    if (termHistory.length > 1) {
      termEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [termHistory]);

  const categories = ["All", ...Array.from(new Set(CERTIFICATES.map((c) => c.category)))];
  const filteredCerts =
    certCategory === "All"
      ? CERTIFICATES
      : CERTIFICATES.filter((c) => c.category === certCategory);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const runTerminalCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setTermHistory([]);
      return;
    }

    let output = "";
    switch (cmd) {
      case "help":
        output =
          "Available commands:\n  whoami    - About Imran Hossain\n  skills    - Technical skills list\n  projects  - Academic & personal projects\n  certs     - Certificates count & issuers\n  contact   - Email, GitHub, LinkedIn, CodeChef\n  clear     - Clear terminal screen";
        break;
      case "whoami":
        output = `${PROFILE.name} | ${PROFILE.degree}\n${PROFILE.university}\nClass 12 (WBCHSE): ${PROFILE.class12Score} | Class 10 (WBBSE): ${PROFILE.class10Score}`;
        break;
      case "skills":
        output = SKILLS.map((s) => `* ${s.name} (${s.level})`).join("\n");
        break;
      case "projects":
        output = PROJECTS.map((p, i) => `${i + 1}. [${p.status}] ${p.title}`).join("\n");
        break;
      case "certs":
        output =
          `Total Certificates: ${CERTIFICATES.length}\n` +
          CERTIFICATES.map((c) => `* ${c.title} -- ${c.issuer}`).join("\n");
        break;
      case "contact":
        output = `Email:    ${PROFILE.email}\nPhone:    ${PROFILE.phone}\nGitHub:   ${PROFILE.github}\nLinkedIn: ${PROFILE.linkedin}\nCodeChef: ${PROFILE.codechef}`;
        break;
      default:
        output = `Command not found: '${raw}'. Type 'help' to see available commands.`;
    }

    setTermHistory((prev) => [
      ...prev,
      { type: "cmd", text: raw },
      { type: "out", text: output },
    ]);
  };

  const handleTermKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      runTerminalCommand(termInput);
      setTermInput("");
    }
  };

  const commandActions = [
    ...NAV_LINKS.map((l) => ({
      label: `Go to ${l.label}`,
      hint: "Section",
      action: () => {
        setCmdOpen(false);
        document.querySelector(l.href)?.scrollIntoView({ behavior: "smooth" });
      },
    })),
    {
      label: "Copy Email Address",
      hint: PROFILE.email,
      action: () => {
        handleCopyEmail();
        setCmdOpen(false);
      },
    },
    {
      label: "Open GitHub Profile",
      hint: "External",
      action: () => {
        window.open(PROFILE.github, "_blank", "noreferrer");
        setCmdOpen(false);
      },
    },
    {
      label: "Open LinkedIn Profile",
      hint: "External",
      action: () => {
        window.open(PROFILE.linkedin, "_blank", "noreferrer");
        setCmdOpen(false);
      },
    },
    {
      label: "Open CodeChef Profile",
      hint: "External",
      action: () => {
        window.open(PROFILE.codechef, "_blank", "noreferrer");
        setCmdOpen(false);
      },
    },
  ].filter((a) => a.label.toLowerCase().includes(cmdQuery.toLowerCase()));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setFormStatus("error");
      setFormMsg("Please fill in your name, email, and message.");
      return;
    }
    setFormStatus("notice");
    setFormMsg(
      "Validation passed! Connect a backend or email service (like EmailJS/Formspree) to deliver messages directly."
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#030712] text-slate-50">
        <ParticleBackground />
        <CustomCursor />

        <motion.div
          style={{ scaleX }}
          className="fixed left-0 right-0 top-0 z-[100] h-[3px] origin-left bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400"
        />

        <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.12, 1], x: [0, 30, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-blue-600/20 blur-[120px]"
          />
          <motion.div
            animate={{ scale: [1, 1.15, 1], y: [0, -35, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-24 top-1/3 h-[460px] w-[460px] rounded-full bg-violet-600/18 blur-[130px]"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1], x: [0, -25, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-0 left-1/3 h-[340px] w-[340px] rounded-full bg-cyan-500/12 blur-[120px]"
          />
        </div>

        <AnimatePresence>
          {loading && (
            <motion.div
              key="loader"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
              className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#030712]"
            >
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="flex flex-col items-center gap-4"
              >
                <div className="font-display flex h-24 w-24 items-center justify-center rounded-3xl border border-white/15 bg-slate-900/80 text-4xl font-bold tracking-tight text-gradient shadow-2xl">
                  {PROFILE.initials}
                </div>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: 140 }}
                  transition={{ duration: 0.9, ease: "easeInOut" }}
                  className="h-1 rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {cmdOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCmdOpen(false)}
              className="fixed inset-0 z-[10001] flex items-start justify-center bg-black/70 px-4 pt-24 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: -12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: -12 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-panel w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
              >
                <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
                  <Search size={18} className="text-cyan-400" />
                  <input
                    ref={cmdInputRef}
                    type="text"
                    value={cmdQuery}
                    onChange={(e) => setCmdQuery(e.target.value)}
                    placeholder="Type a command or search..."
                    className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  />
                  <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-400">
                    ESC
                  </kbd>
                </div>
                <div className="max-h-72 overflow-y-auto p-2">
                  {commandActions.length === 0 ? (
                    <p className="p-4 text-center text-xs text-slate-500">No matching commands.</p>
                  ) : (
                    commandActions.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={item.action}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-slate-200 transition hover:bg-blue-600/20 hover:text-cyan-300"
                      >
                        <span>{item.label}</span>
                        <span className="text-[11px] text-slate-500">{item.hint}</span>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-[#030712]/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <a href="#home" className="font-display text-lg font-bold tracking-tight">
              <span className="text-gradient">{PROFILE.initials}</span>
              <span className="ml-2 hidden text-slate-200 sm:inline">{PROFILE.name}</span>
            </a>

            <nav className="hidden items-center gap-6 md:flex">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="relative text-sm font-medium text-slate-300 transition hover:text-cyan-400 after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-cyan-400 after:transition-all hover:after:w-full"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
                title="Command Palette (Ctrl + K)"
              >
                <Command size={13} /> K
              </button>
            </nav>

            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="rounded-lg border border-white/10 p-2 text-slate-200"
                aria-label="Open Command Palette"
              >
                <Search size={18} />
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="rounded-lg border border-white/10 p-2 text-slate-200"
                aria-label="Toggle Menu"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {menuOpen && (
              <motion.nav
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-t border-white/10 bg-[#030712]/95 px-6 md:hidden"
              >
                <div className="flex flex-col gap-4 py-5">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="text-sm font-medium text-slate-300 hover:text-cyan-400"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main>
          <section
            id="home"
            className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center gap-12 px-6 pb-20 pt-32 lg:flex-row lg:justify-between"
          >
            <div className="max-w-2xl text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300"
              >
                <Sparkles size={14} className="animate-pulse" />
                {PROFILE.university}
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-6xl"
              >
                Hi, I&apos;m <span className="text-gradient">{PROFILE.name}.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="mt-3 text-xl font-semibold text-slate-200 sm:text-2xl"
              >
                Building Ideas Into Technology.
              </motion.p>

              <div className="mt-3 h-7 text-base font-medium text-blue-400">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROLES[roleIndex]}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35 }}
                    className="inline-block"
                  >
                    {ROLES[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="mt-5 text-base leading-relaxed text-slate-400"
              >
                A Computer Science student passionate about programming, technology, creative
                problem-solving, and exploring innovative digital solutions. Press{" "}
                <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-xs text-cyan-300">
                  Ctrl + K
                </kbd>{" "}
                anytime to navigate like a pro.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.4 }}
                className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start"
              >
                <MagneticButton
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:scale-105 hover:brightness-110"
                >
                  Explore My Work <ArrowDownRight size={16} />
                </MagneticButton>
                <MagneticButton
                  href={PROFILE.resumeUrl}
                  download
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-3 text-sm font-semibold text-slate-200 backdrop-blur transition hover:scale-105 hover:bg-white/10"
                >
                  <Download size={16} /> Download Resume
                </MagneticButton>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="relative flex items-center justify-center"
            >
              <TiltCard3D
                className="rounded-[2.2rem] bg-gradient-to-br from-blue-500 via-violet-500 to-cyan-400 p-[2px] shadow-2xl shadow-blue-500/25"
                glowColor="rgba(167, 139, 250, 0.35)"
              >
                <div className="h-72 w-72 overflow-hidden rounded-[2.1rem] bg-slate-900 sm:h-80 sm:w-80">
                  <img
                    src={PROFILE.photoUrl}
                    alt={PROFILE.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              </TiltCard3D>

              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="glass-panel absolute -left-6 top-8 hidden rounded-2xl px-4 py-2.5 text-xs font-medium text-cyan-300 shadow-lg sm:flex sm:items-center sm:gap-2"
              >
                <Code2 size={15} /> Java | HTML | CSS
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="glass-panel absolute -right-6 bottom-8 hidden rounded-2xl px-4 py-2.5 text-xs font-medium text-violet-300 shadow-lg sm:flex sm:items-center sm:gap-2"
              >
                <Cpu size={15} /> ESP32 &amp; Logisim
              </motion.div>
            </motion.div>
          </section>

          <section id="about" className="mx-auto max-w-6xl px-6 py-24">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="grid gap-10 lg:grid-cols-12"
            >
              <div className="glass-panel rounded-3xl p-8 transition hover:border-cyan-400/30 lg:col-span-7">
                <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
                  <User size={14} /> About Me
                </div>
                <h2 className="font-display mb-5 text-3xl font-bold">
                  Driven by curiosity &amp; clean engineering.
                </h2>
                <p className="leading-relaxed text-slate-300">
                  I am Imran Hossain, a Computer Science and Engineering student at KL University,
                  Hyderabad. I enjoy exploring programming, web development, and modern technologies.
                  I have experience with Java, HTML, and CSS and continuously work on improving my
                  technical and creative skills. My goal is to develop meaningful digital solutions
                  and grow as a software developer.
                </p>
                <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
                  <span className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5">
                    English: {PROFILE.english}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5">
                    Status: {PROFILE.experience}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5">
                    Internships: {PROFILE.internship}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:col-span-5">
                {[
                  { label: "Class 12 (WBCHSE)", value: PROFILE.class12Score },
                  { label: "Class 10 (WBBSE)", value: "85%" },
                  { label: "Degree", value: "B.Tech CSE" },
                  { label: "Location", value: "Hyderabad" },
                ].map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, scale: 0.92 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                  >
                    <TiltCard3D className="glass-panel h-full rounded-2xl p-6 transition hover:border-blue-500/40">
                      <div className="flex h-full flex-col justify-center gap-1">
                        <span className="font-display text-2xl font-bold text-gradient">
                          {item.value}
                        </span>
                        <span className="text-xs text-slate-400">{item.label}</span>
                      </div>
                    </TiltCard3D>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </section>

          <section id="terminal" className="mx-auto max-w-4xl px-6 py-20">
            <div className="mb-8 text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
                <Terminal size={14} /> Interactive Console
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
                Try My Live Terminal
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Click a quick command or type{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-emerald-300">help</code>{" "}
                and press Enter.
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#020617]/95 shadow-2xl shadow-emerald-500/5"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/80 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono text-xs text-slate-400">imran@klu-hyderabad:~</span>
                <div className="flex gap-1.5">
                  {["whoami", "skills", "certs", "clear"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => runTerminalCommand(c)}
                      className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-emerald-300 transition hover:bg-emerald-500/20"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-64 overflow-y-auto p-5 font-mono text-xs leading-relaxed sm:text-sm">
                {termHistory.map((line, idx) => (
                  <div key={idx} className="mb-2 whitespace-pre-wrap">
                    {line.type === "cmd" ? (
                      <div className="text-cyan-300">
                        <span className="text-emerald-400">imran@klu:~$</span> {line.text}
                      </div>
                    ) : (
                      <div className="text-slate-300">{line.text}</div>
                    )}
                  </div>
                ))}
                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-emerald-400">imran@klu:~$</span>
                  <input
                    type="text"
                    value={termInput}
                    onChange={(e) => setTermInput(e.target.value)}
                    onKeyDown={handleTermKey}
                    placeholder="type 'help'..."
                    className="w-full bg-transparent text-cyan-200 placeholder:text-slate-600 focus:outline-none"
                  />
                </div>
                <div ref={termEndRef} />
              </div>
            </motion.div>
          </section>

          <section id="skills" className="mx-auto max-w-6xl px-6 py-24">
            <div className="mb-12 text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Capabilities
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
                Technical Skills
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SKILLS.map((skill, idx) => (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.04 }}
                >
                  <TiltCard3D className="glass-panel h-full rounded-2xl p-6 transition hover:border-cyan-400/50">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-display text-lg font-semibold">{skill.name}</h3>
                      <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
                        {skill.level}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{skill.description}</p>
                    <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{
                          width:
                            skill.level === "Intermediate"
                              ? "68%"
                              : skill.level === "Beginner"
                              ? "35%"
                              : "55%",
                        }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, delay: 0.1 }}
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                      />
                    </div>
                  </TiltCard3D>
                </motion.div>
              ))}
            </div>
          </section>

          <section id="education" className="mx-auto max-w-4xl px-6 py-24">
            <div className="mb-12 text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-violet-400">
                Academic Journey
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Education</h2>
            </div>

            <div className="relative space-y-8 border-l border-blue-500/30 pl-8">
              {EDUCATION.map((edu, idx) => (
                <motion.div
                  key={edu.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  whileHover={{ x: 8 }}
                  className="glass-panel relative rounded-2xl p-6 transition hover:border-blue-400/40"
                >
                  <span className="absolute -left-[43px] top-6 flex h-6 w-6 items-center justify-center rounded-full border border-blue-400 bg-[#030712] text-blue-400">
                    <GraduationCap size={13} />
                  </span>
                  <span className="text-xs font-semibold text-cyan-400">{edu.period}</span>
                  <h3 className="font-display mt-1 text-xl font-bold">{edu.title}</h3>
                  <p className="text-sm font-medium text-slate-300">{edu.institution}</p>
                  <p className="mt-2 text-sm text-slate-400">{edu.details}</p>
                </motion.div>
              ))}
            </div>
          </section>

          <section id="projects" className="mx-auto max-w-6xl px-6 py-24">
            <div className="mb-12 text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Selected Work
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Projects</h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {PROJECTS.map((project, idx) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                >
                  <TiltCard3D
                    className="glass-panel flex h-full flex-col justify-between rounded-3xl p-7 transition hover:border-violet-400/50"
                    glowColor="rgba(167, 139, 250, 0.25)"
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300">
                            <FolderKanban size={14} /> {project.category}
                          </span>
                          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
                            {project.status}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold leading-snug text-slate-50">
                          {project.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-slate-400">
                          {project.summary}
                        </p>
                      </div>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </TiltCard3D>
                </motion.div>
              ))}
            </div>
          </section>

          <section id="certificates" className="mx-auto max-w-6xl px-6 py-24">
            <div className="mb-10 text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                Credentials
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
                Certificates &amp; Achievements
              </h2>
            </div>

            {CERTIFICATES.length === 0 ? (
              <div className="glass-panel mx-auto max-w-2xl rounded-3xl p-10 text-center">
                <Award className="mx-auto mb-3 text-cyan-400" size={32} />
                <p className="text-sm text-slate-300">
                  Certificate gallery is ready. Upload your real certificate images into{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-300">
                    public/certificates/
                  </code>
                  .
                </p>
              </div>
            ) : (
              <>
                <div className="mb-8 flex flex-wrap justify-center gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCertCategory(cat)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                        certCategory === cat
                          ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-500/20"
                          : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {filteredCerts.map((cert) => (
                      <motion.div
                        layout
                        key={cert.id}
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.3 }}
                      >
                        <TiltCard3D
                          className="glass-panel group h-full rounded-2xl p-5 transition hover:border-cyan-400/50"
                          glowColor="rgba(56, 189, 248, 0.25)"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedCert(cert)}
                            className="h-full w-full text-left"
                          >
                            <div className="mb-3 h-40 w-full overflow-hidden rounded-xl bg-slate-900">
                              <img
                                src={cert.fileUrl}
                                alt={cert.title}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            </div>
                            <h3 className="font-display text-base font-bold">{cert.title}</h3>
                            <p className="mt-1 text-xs text-slate-400">
                              {cert.issuer} | {cert.date}
                            </p>
                          </button>
                        </TiltCard3D>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </>
            )}

            <AnimatePresence>
              {selectedCert && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedCert(null)}
                  className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.92, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="glass-panel relative max-h-[90vh] w-full max-w-3xl overflow-auto rounded-3xl p-6"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCert(null)}
                      className="absolute right-4 top-4 rounded-full bg-white/10 p-2 hover:bg-white/20"
                      aria-label="Close viewer"
                    >
                      <X size={18} />
                    </button>
                    <h3 className="font-display mb-1 text-xl font-bold">{selectedCert.title}</h3>
                    <p className="mb-4 text-xs text-slate-400">
                      {selectedCert.issuer} | {selectedCert.date}
                    </p>
                    <img
                      src={selectedCert.fileUrl}
                      alt={selectedCert.title}
                      className="w-full rounded-xl"
                    />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <section className="mx-auto max-w-6xl px-6 py-24">
            <div className="mb-12 text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-violet-400">
                Personal Exploration
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
                Creative Tools &amp; Interests
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Areas of personal learning and exploration (distinct from professional experience).
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CREATIVE_INTERESTS.map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
                  <TiltCard3D className="glass-panel h-full rounded-2xl p-6 transition hover:border-violet-400/40">
                    <h3 className="font-display text-base font-semibold text-slate-100">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.description}</p>
                  </TiltCard3D>
                </motion.div>
              ))}
            </div>
          </section>

          <section id="contact" className="mx-auto max-w-6xl px-6 pb-28 pt-24">
            <div className="mb-12 text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Get In Touch
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Contact</h2>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <div className="glass-panel flex items-center justify-between rounded-2xl p-5 transition hover:border-cyan-400/40">
                  <a href={`mailto:${PROFILE.email}`} className="flex items-center gap-4">
                    <Mail className="text-cyan-400" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">Email</p>
                      <p className="text-sm font-medium">{PROFILE.email}</p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/10"
                    title="Copy Email"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={13} className="text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} /> Copy
                      </>
                    )}
                  </button>
                </div>

                <a
                  href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}
                  className="glass-panel flex items-center gap-4 rounded-2xl p-5 transition hover:border-cyan-400/40"
                >
                  <Phone className="text-blue-400" size={20} />
                  <div>
                    <p className="text-xs text-slate-400">Phone</p>
                    <p className="text-sm font-medium">{PROFILE.phone}</p>
                  </div>
                </a>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel flex items-center justify-between rounded-2xl p-5 transition hover:border-violet-400/40"
                >
                  <div className="flex items-center gap-4">
                    <Code2 className="text-violet-400" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">GitHub</p>
                      <p className="text-sm font-medium">github.com/imranhossain-bot</p>
                    </div>
                  </div>
                  <ExternalLink size={16} className="text-slate-400" />
                </a>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel flex items-center justify-between rounded-2xl p-5 transition hover:border-blue-400/40"
                >
                  <div className="flex items-center gap-4">
                    <ExternalLink className="text-blue-400" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">LinkedIn</p>
                      <p className="text-sm font-medium">in/imran-hossain-66861a315</p>
                    </div>
                  </div>
                  <ExternalLink size={16} className="text-slate-400" />
                </a>

                <a
                  href={PROFILE.codechef}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel flex items-center justify-between rounded-2xl p-5 transition hover:border-amber-400/40"
                >
                  <div className="flex items-center gap-4">
                    <Code2 className="text-amber-400" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">CodeChef</p>
                      <p className="text-sm font-medium">codechef.com/users/imran_30407</p>
                    </div>
                  </div>
                  <ExternalLink size={16} className="text-slate-400" />
                </a>

                <div className="glass-panel flex items-center gap-4 rounded-2xl p-5">
                  <MapPin className="text-cyan-400" size={20} />
                  <div>
                    <p className="text-xs text-slate-400">Location</p>
                    <p className="text-sm font-medium">{PROFILE.location}</p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="glass-panel space-y-4 rounded-3xl p-8 lg:col-span-7"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Your Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <textarea
                  rows={5}
                  placeholder="Your Message"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-7 py-3 text-sm font-semibold text-white transition hover:scale-105 hover:brightness-110"
                >
                  <Send size={15} /> Send Message
                </button>

                <AnimatePresence>
                  {formStatus !== "idle" && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`text-xs font-medium ${
                        formStatus === "error" ? "text-rose-400" : "text-cyan-300"
                      }`}
                    >
                      {formMsg}
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </section>
        </main>

        <AnimatePresence>
          {showTopBtn && (
            <motion.button
              type="button"
              onClick={scrollToTop}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              whileHover={{ scale: 1.1 }}
              className="fixed bottom-6 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-600/30"
              aria-label="Back to top"
            >
              <ArrowUp size={18} />
            </motion.button>
          )}
        </AnimatePresence>

        <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-500">
          &copy; 2026 {PROFILE.name}. Built with React, TypeScript, Tailwind CSS &amp; Framer Motion.
        </footer>
      </div>
    </MotionConfig>
  );
}