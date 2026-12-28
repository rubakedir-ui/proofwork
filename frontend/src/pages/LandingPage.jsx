import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  CheckCircle2,
  FolderKanban,
  GitCommitHorizontal,
  Github,
  History,
  Lock,
  Menu,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
  Activity,
  FileSearch,
  ChevronRight,
  Layers,
} from "lucide-react";
import { Logo } from "../components/Logo";
import { useWallet } from "../hooks/useWallet";
import { api } from "../services/api";
import { shortenAddress } from "../services/hash";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About", href: "#about" },
];

const features = [
  {
    title: "Transparent Contribution Tracking",
    description:
      "Track what each team member contributes to a project and make teamwork more transparent.",
    icon: GitCommitHorizontal,
    accent: "from-blue-500/20 to-indigo-500/10 border-blue-400/25 text-blue-300",
    glow: "bg-blue-500/10",
  },
  {
    title: "Blockchain Verification",
    description:
      "Use blockchain technology to provide verifiable and tamper-resistant contribution records.",
    icon: ShieldCheck,
    accent: "from-violet-500/20 to-purple-500/10 border-violet-400/25 text-violet-300",
    glow: "bg-violet-500/10",
  },
  {
    title: "Team Collaboration",
    description:
      "Organize projects, manage team members, and keep contributions connected to the right projects.",
    icon: Users,
    accent: "from-indigo-500/20 to-cyan-500/10 border-indigo-400/25 text-indigo-300",
    glow: "bg-indigo-500/10",
  },
  {
    title: "Verifiable Contribution History",
    description:
      "Access a transparent history of recorded contributions.",
    icon: History,
    accent: "from-purple-500/20 to-pink-500/10 border-purple-400/25 text-purple-300",
    glow: "bg-purple-500/10",
  },
];

const steps = [
  {
    number: "01",
    title: "Create a Project",
    description:
      "Create a project and organize your team members in one place.",
    icon: FolderKanban,
    color: "from-blue-500 to-indigo-500",
  },
  {
    number: "02",
    title: "Record Contributions",
    description:
      "Record and manage the contributions made by each team member.",
    icon: GitCommitHorizontal,
    color: "from-indigo-500 to-violet-500",
  },
  {
    number: "03",
    title: "Verify on Blockchain",
    description:
      "Store contribution proofs on blockchain to provide transparent and verifiable records.",
    icon: Blocks,
    color: "from-violet-500 to-purple-500",
  },
];

const SAMPLE_PREVIEW = {
  stats: {
    totalProjects: 6,
    teamMembers: 18,
    totalContributions: 42,
    verifiedRecords: 39,
    verificationRate: 93,
  },
  projects: [
    {
      projectId: "ums-core",
      title: "University Management System",
      status: "Active",
      members: 5,
      contributions: 18,
    },
    {
      projectId: "smart-grid",
      title: "Campus Energy Tracker",
      status: "Active",
      members: 4,
      contributions: 14,
    },
  ],
  activity: [
    { label: "Mon", total: 42, verified: 35 },
    { label: "Tue", total: 68, verified: 60 },
    { label: "Wed", total: 55, verified: 52 },
    { label: "Thu", total: 88, verified: 82 },
    { label: "Fri", total: 74, verified: 70 },
    { label: "Sat", total: 48, verified: 46 },
    { label: "Sun", total: 96, verified: 92 },
  ],
  recentContributions: [
    {
      contributionId: "ctr-api-014",
      title: "Student Registration API",
      projectTitle: "University Management System",
      contributorWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      category: "Backend",
      transactionStatus: "confirmed",
    },
    {
      contributionId: "ctr-ui-021",
      title: "Interactive Dashboard Views",
      projectTitle: "Campus Energy Tracker",
      contributorWallet: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
      category: "Frontend",
      transactionStatus: "confirmed",
    },
    {
      contributionId: "ctr-sol-008",
      title: "Proof Registry Access Rules",
      projectTitle: "University Management System",
      contributorWallet: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "Smart Contract",
      transactionStatus: "confirmed",
    },
  ],
};

const GITHUB_REPO_URL = "https://github.com/rubakedir-ui/proofwork";

export function LandingPage() {
  const { account, connectWallet, isConnecting } = useWallet();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [isLivePreview, setIsLivePreview] = useState(false);

  // Subtle navbar backdrop intensification on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Optionally read existing stats API for the visual preview without changing any app flow
  useEffect(() => {
    let active = true;
    api
      .getStats()
      .then((res) => {
        if (!active || !res?.stats) return;
        const hasRealData =
          res.stats.totalProjects > 0 || res.stats.totalContributions > 0;
        if (hasRealData) {
          setPreviewData({
            stats: res.stats,
            projects: (res.recentProjects || []).slice(0, 2).map((p) => ({
              projectId: p.projectId,
              title: p.title,
              status: p.status || "Active",
              members: p.members?.length || 1,
              contributions:
                typeof p.contributionCount === "number" ? p.contributionCount : null,
            })),
            activity: (() => {
              const slice = (res.activityChart || []).slice(-7);
              const maxVal = Math.max(
                1,
                ...slice.map((d) => d.contributions || 0)
              );
              return slice.map((d) => ({
                label: (d.date || "").split(" ")[1] || d.date || "",
                total:
                  (d.contributions || 0) > 0
                    ? Math.max(12, Math.round((d.contributions / maxVal) * 100))
                    : 4,
                verified:
                  (d.verified || 0) > 0
                    ? Math.max(10, Math.round((d.verified / maxVal) * 100))
                    : 4,
              }));
            })(),
            recentContributions: (res.recentContributions || []).slice(0, 3),
          });
          setIsLivePreview(true);
        }
      })
      .catch(() => {
        // Keep clearly labeled sample preview when backend/DB is not reachable
      });
    return () => {
      active = false;
    };
  }, []);

  const preview = previewData || SAMPLE_PREVIEW;

  return (
    <div id="home" className="min-h-screen flex flex-col bg-[#030612] text-slate-100 overflow-x-clip">
      {/* Sticky Navigation Bar */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#040817]/90 backdrop-blur-2xl border-b border-indigo-500/20 shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
            : "bg-[#030612]/65 backdrop-blur-xl border-b border-white/[0.06]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <a href="#home" className="shrink-0" aria-label="ProofWork Home">
            <Logo size="md" />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/[0.03] border border-white/[0.06]">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-4 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.06] transition-all duration-150"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Link to="/verify" className="btn-ghost text-xs sm:text-sm">
              Verify
            </Link>
            {account ? (
              <Link
                to="/dashboard"
                className="btn-primary py-2 px-4 text-xs sm:text-sm font-mono"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                {shortenAddress(account)}
              </Link>
            ) : (
              <button
                onClick={() => connectWallet(true)}
                disabled={isConnecting}
                className="btn-primary py-2 px-4 text-xs sm:text-sm"
              >
                <Wallet className="w-4 h-4" />
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-xl text-slate-300 hover:text-white bg-white/[0.04] border border-white/10 transition-colors"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-indigo-500/15 bg-[#050a1c]/95 backdrop-blur-2xl px-4 py-4 space-y-2 animate-fade-in">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/verify"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              Public Verifier
            </Link>
            <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
              {account ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary w-full font-mono text-xs"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-300" />
                  {shortenAddress(account)} · Open Dashboard
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    connectWallet(true);
                  }}
                  disabled={isConnecting}
                  className="btn-primary w-full"
                >
                  <Wallet className="w-4 h-4" />
                  {isConnecting ? "Connecting..." : "Connect Wallet"}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28 overflow-hidden">
        {/* Background Ambient Layers */}
        <div className="absolute inset-0 bg-grid-pattern bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_55%,transparent_100%)] pointer-events-none" />
        <div className="absolute -top-24 left-1/4 w-[520px] h-[360px] bg-blue-600/20 blur-[140px] rounded-full pointer-events-none" />
        <div className="absolute top-12 right-1/4 w-[460px] h-[340px] bg-purple-600/20 blur-[140px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/25 text-xs font-medium text-indigo-200 shadow-[0_0_24px_-8px_rgba(99,102,241,0.5)] animate-fade-in">
                <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                Web3 Group Project Verification Platform
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-tight text-white leading-[1.08] animate-slide-up">
                Every Contribution Deserves{" "}
                <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  Recognition.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300/90 max-w-xl mx-auto lg:mx-0 leading-relaxed animate-slide-up">
                Track, verify, and recognize every member&apos;s contribution to team
                projects using blockchain technology.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2 animate-slide-up">
                <Link
                  to="/dashboard"
                  className="btn-primary px-7 py-3.5 text-sm sm:text-base w-full sm:w-auto shadow-[0_0_32px_-8px_rgba(124,58,237,0.65)] hover:shadow-[0_0_38px_-6px_rgba(124,58,237,0.85)]"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#dashboard-preview"
                  className="btn-secondary px-7 py-3.5 text-sm sm:text-base w-full sm:w-auto bg-white/[0.04] hover:bg-white/[0.08]"
                >
                  Explore Projects
                  <ChevronRight className="w-4 h-4 text-indigo-300" />
                </a>
              </div>

              {/* Trust Highlights */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Tamper-evident proofs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                  Wallet-signed authorship
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-400" />
                  Instant public verification
                </span>
              </div>
            </div>

            {/* Hero Blockchain Dashboard Illustration */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-lg lg:max-w-none animate-float-slow">
                {/* Outer Glow */}
                <div className="absolute -inset-2 bg-gradient-to-tr from-blue-500/20 via-indigo-500/15 to-purple-500/25 blur-2xl rounded-3xl pointer-events-none" />

                {/* Main Glass Panel */}
                <div className="relative rounded-3xl bg-[#090f24]/85 backdrop-blur-2xl border border-indigo-400/20 p-5 sm:p-6 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)] overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-400/70 to-transparent" />

                  {/* Window Chrome */}
                  <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-white/[0.07]">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                      <span className="ml-2 text-[11px] font-mono text-slate-400">
                        proofwork.chain/proof-registry
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/12 text-emerald-300 border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Verified
                    </span>
                  </div>

                  {/* Mini Verification Flow */}
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-[#050918]/90 border border-indigo-500/15 p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/25 to-indigo-500/15 border border-blue-400/25 flex items-center justify-center shrink-0">
                          <GitCommitHorizontal className="w-5 h-5 text-blue-300" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            Student Registration Module
                          </p>
                          <p className="text-[11px] font-mono text-slate-400 truncate">
                            0x7099...79C8 · Backend Development
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    </div>

                    {/* Visual Connector */}
                    <div className="flex items-center justify-center">
                      <div className="h-5 w-px bg-gradient-to-b from-blue-400/60 to-purple-400/60" />
                    </div>

                    {/* Hash Fingerprint Box */}
                    <div className="rounded-2xl bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-purple-500/10 border border-indigo-400/25 p-4">
                      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-indigo-200 mb-1.5">
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="w-3 h-3 text-purple-300" />
                          Keccak-256 Proof Hash
                        </span>
                        <span className="text-emerald-300">Immutable</span>
                      </div>
                      <code className="block text-[11px] font-mono text-indigo-100/90 break-all">
                        0xbb4ff58a7a1f1be08bc542d59a6dd13964866bfbf1c08a704d2bc9d3a0f063ce
                      </code>
                    </div>

                    {/* Bottom Mini Metrics */}
                    <div className="grid grid-cols-3 gap-2.5 pt-2">
                      <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                        <p className="text-base font-bold text-white">100%</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Traceable</p>
                      </div>
                      <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                        <p className="text-base font-bold gradient-text">On-Chain</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Registry</p>
                      </div>
                      <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                        <p className="text-base font-bold text-emerald-300">Public</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Verification</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subtle Floating Pill */}
                <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -left-6 rounded-2xl bg-[#0b122c]/95 backdrop-blur-xl border border-indigo-400/25 px-4 py-2.5 shadow-xl">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Hash Match Confirmed</p>
                    <p className="text-[10px] text-slate-400">Verified against smart contract</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 sm:py-24 relative border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300 mb-3">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Everything Your Team Needs
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed">
              Everything you need to make teamwork more transparent, accountable, and fair.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="gradient-border-card p-6 flex flex-col relative overflow-hidden group"
                >
                  <div
                    className={`absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none ${feature.glow}`}
                  />
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br border flex items-center justify-center mb-5 shrink-0 ${feature.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2.5 leading-snug">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="py-20 sm:py-24 relative border-t border-white/[0.06] bg-gradient-to-b from-indigo-950/15 via-transparent to-transparent"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-purple-300 mb-3">
              Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              How ProofWork Works
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed">
              Three simple steps to make every contribution count.
            </p>
          </div>

          <div className="relative">
            {/* Horizontal connecting gradient line on desktop */}
            <div className="hidden lg:block absolute top-11 left-[16%] right-[16%] h-px bg-gradient-to-r from-blue-500/40 via-indigo-400/55 to-purple-500/40 pointer-events-none" />

            <div className="grid md:grid-cols-3 gap-6 lg:gap-8 relative">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.number} className="relative flex flex-col items-center text-center">
                    {/* Vertical connector for mobile/tablet */}
                    {index < steps.length - 1 && (
                      <div className="md:hidden absolute top-20 -bottom-6 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-indigo-400/50 to-purple-500/20 pointer-events-none" />
                    )}

                    {/* Step Icon Circle */}
                    <div className="relative mb-6">
                      <div
                        className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${step.color} p-[1px] shadow-[0_12px_36px_-12px_rgba(99,102,241,0.55)]`}
                      >
                        <div className="w-full h-full rounded-2xl bg-[#070d21] flex items-center justify-center">
                          <Icon className="w-7 h-7 text-indigo-200" />
                        </div>
                      </div>
                      <span className="absolute -top-2.5 -right-2.5 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#0c1433] border border-indigo-400/40 text-indigo-200 shadow-lg">
                        {step.number}
                      </span>
                    </div>

                    <div className="gradient-border-card w-full p-6 h-full">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-300/80 mb-1.5">
                        Step {index + 1}
                      </p>
                      <h3 className="text-lg font-semibold text-white mb-2.5">
                        {step.title}
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section
        id="dashboard-preview"
        className="py-20 sm:py-24 relative border-t border-white/[0.06]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300 mb-3">
                Dashboard Preview
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                A Clear View of Every Project
              </h2>
              <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed">
                Explore real-time team metrics, project progress, and blockchain verification
                status from one unified SaaS workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
                  isLivePreview
                    ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                    : "bg-indigo-500/10 text-indigo-200 border-indigo-400/25"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isLivePreview ? "bg-emerald-400 animate-pulse" : "bg-indigo-400"
                  }`}
                />
                {isLivePreview ? "Live Workspace Data" : "Sample Preview Data"}
              </span>
              <Link to="/dashboard" className="btn-secondary py-2 text-xs sm:text-sm">
                Open Dashboard
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* SaaS Browser Frame */}
          <div className="relative">
            <div className="absolute -inset-3 bg-gradient-to-r from-blue-600/15 via-indigo-600/10 to-purple-600/15 blur-3xl rounded-3xl pointer-events-none" />
            <div className="relative rounded-3xl bg-[#070d20]/90 backdrop-blur-2xl border border-indigo-400/20 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.9)] overflow-hidden">
              {/* Frame Top Bar */}
              <div className="px-5 py-3.5 border-b border-white/[0.07] bg-[#040817]/80 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400/75" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/75" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/75" />
                  <span className="ml-3 text-[11px] font-mono text-slate-400 hidden sm:inline">
                    app.proofwork / dashboard
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verification Engine Ready
                </span>
              </div>

              <div className="p-5 sm:p-7 space-y-6">
                {/* 4 Stat Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                  {[
                    {
                      label: "Total Projects",
                      value: preview.stats.totalProjects,
                      icon: FolderKanban,
                      color: "text-blue-300 bg-blue-500/15 border-blue-400/25",
                    },
                    {
                      label: "Team Members",
                      value: preview.stats.teamMembers,
                      icon: Users,
                      color: "text-indigo-300 bg-indigo-500/15 border-indigo-400/25",
                    },
                    {
                      label: "Recorded Contributions",
                      value: preview.stats.totalContributions,
                      icon: GitCommitHorizontal,
                      color: "text-violet-300 bg-violet-500/15 border-violet-400/25",
                    },
                    {
                      label: "Verified Records",
                      value: preview.stats.verifiedRecords,
                      icon: ShieldCheck,
                      color: "text-emerald-300 bg-emerald-500/15 border-emerald-400/25",
                    },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.label}
                        className="rounded-2xl bg-[#0a122a]/85 border border-white/[0.07] p-4 sm:p-5 hover:border-indigo-400/30 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="text-[11px] sm:text-xs font-medium text-slate-400 leading-tight">
                            {stat.label}
                          </span>
                          <div
                            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${stat.color}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                        </div>
                        <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                          {stat.value}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Middle Row: Activity Chart + Project Cards & Verification Status */}
                <div className="grid lg:grid-cols-12 gap-5">
                  {/* Activity Chart Preview */}
                  <div className="lg:col-span-7 rounded-2xl bg-[#0a122a]/75 border border-white/[0.07] p-5">
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div>
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                          <Activity className="w-4 h-4 text-indigo-400" />
                          Team Contribution Activity
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Submitted vs. blockchain-verified records
                        </p>
                      </div>
                      <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-indigo-400" />
                          Submitted
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          Verified
                        </span>
                      </div>
                    </div>

                    <div className="h-44 flex items-end justify-between gap-2 sm:gap-3 pt-4 px-1 border-b border-white/[0.06]">
                      {preview.activity.map((bar, idx) => (
                        <div
                          key={`${bar.label}-${idx}`}
                          className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
                        >
                          <div className="w-full max-w-[36px] flex items-end justify-center gap-1 h-full">
                            <div
                              style={{ height: `${bar.total}%` }}
                              className="w-1/2 rounded-t-md bg-gradient-to-t from-blue-600/70 to-indigo-400/90 group-hover:from-blue-500 group-hover:to-indigo-300 transition-all duration-300"
                            />
                            <div
                              style={{ height: `${bar.verified}%` }}
                              className="w-1/2 rounded-t-md bg-gradient-to-t from-emerald-600/70 to-emerald-400/90 group-hover:from-emerald-500 group-hover:to-emerald-300 transition-all duration-300"
                            />
                          </div>
                          <span className="text-[10px] text-slate-500 pb-2">
                            {bar.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Project Cards + Verification Rate */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[#0a122a]/85 to-indigo-500/10 border border-emerald-500/20 p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-white">
                          Verification Status
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-300">
                          {preview.stats.verificationRate ?? 0}% Verified
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          style={{
                            width: `${Math.min(100, preview.stats.verificationRate ?? 0)}%`,
                          }}
                          className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 transition-all duration-500"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2.5">
                        Cryptographic hash matches confirmed directly against the ProofWork smart contract.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {(preview.projects.length ? preview.projects : SAMPLE_PREVIEW.projects).map(
                        (proj) => (
                          <div
                            key={proj.projectId}
                            className="rounded-xl bg-[#0a122a]/80 border border-white/[0.07] p-3.5 flex items-center justify-between gap-3 hover:border-indigo-400/30 transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-white truncate">
                                {proj.title}
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {proj.members} {proj.members === 1 ? "member" : "members"}
                                {proj.contributions !== null
                                  ? ` · ${proj.contributions} contributions`
                                  : ` · ${proj.projectId}`}
                              </p>
                            </div>
                            <span className="shrink-0 px-2.5 py-1 rounded-full text-[10px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-400/25">
                              {proj.status}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Recent Contribution Records Preview */}
                <div className="rounded-2xl bg-[#0a122a]/70 border border-white/[0.07] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">
                      Recent Contribution Records
                    </h3>
                    <Link
                      to="/verify"
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors"
                    >
                      <FileSearch className="w-3.5 h-3.5" />
                      Public Verifier
                    </Link>
                  </div>
                  <div className="divide-y divide-white/[0.05]">
                    {(preview.recentContributions.length
                      ? preview.recentContributions
                      : SAMPLE_PREVIEW.recentContributions
                    ).map((item) => {
                      const verified = item.transactionStatus === "confirmed";
                      return (
                        <div
                          key={item.contributionId}
                          className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-white/[0.02] transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {item.projectTitle} ·{" "}
                              <span className="font-mono text-indigo-300/90">
                                {shortenAddress(item.contributorWallet)}
                              </span>
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[10px] text-slate-300">
                              {item.category}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                                verified
                                  ? "bg-emerald-500/12 text-emerald-300 border-emerald-500/30"
                                  : "bg-amber-500/12 text-amber-300 border-amber-500/30"
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {verified ? "Verified" : "Pending"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About ProofWork Section */}
      <section
        id="about"
        className="py-20 sm:py-24 relative border-t border-white/[0.06] bg-gradient-to-b from-transparent via-indigo-950/15 to-transparent"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Copy */}
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
                About ProofWork
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
                Building Trust Through{" "}
                <span className="gradient-text">Transparency</span>
              </h2>
              <p className="text-base text-slate-300/90 leading-relaxed">
                ProofWork is designed to make group projects more transparent and fair. By
                combining team collaboration with blockchain technology, it helps teams record
                contributions and create verifiable records of individual work.
              </p>
              <p className="text-sm text-slate-400 leading-relaxed">
                ProofWork is a blockchain-based group project contribution tracking and
                verification platform, developed by{" "}
                <span className="font-semibold gradient-text">Ruba KEDIR</span>.
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#0a122a]/85 border border-indigo-400/20">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 border border-indigo-400/30 flex items-center justify-center text-xs font-bold text-indigo-200">
                    RK
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-slate-400">
                      Developer
                    </p>
                    <p className="text-sm font-semibold gradient-text">Ruba KEDIR</p>
                  </div>
                </div>
                <Link to="/verify" className="btn-secondary py-2.5 text-xs sm:text-sm">
                  <FileSearch className="w-4 h-4 text-indigo-300" />
                  Try Public Verifier
                </Link>
              </div>
            </div>

            {/* Blockchain-Inspired Illustration */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl bg-[#070d20]/85 border border-indigo-400/20 p-6 sm:p-8 overflow-hidden shadow-card">
                <div className="absolute -top-16 -right-16 w-56 h-56 bg-purple-600/20 blur-[90px] rounded-full pointer-events-none" />
                <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-blue-600/15 blur-[90px] rounded-full pointer-events-none" />

                <div className="relative space-y-4">
                  {/* Block Node 1 */}
                  <div className="rounded-2xl bg-[#0c1534]/90 border border-blue-400/25 p-4 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5 text-blue-300" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">Team Collaboration</p>
                      <p className="text-xs text-slate-400 truncate">
                        Projects, members &amp; individual submissions
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-400/20">
                      #01
                    </span>
                  </div>

                  {/* Connector */}
                  <div className="flex justify-center">
                    <div className="h-6 w-px bg-gradient-to-b from-blue-400/70 to-indigo-400/70 relative">
                      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.9)]" />
                    </div>
                  </div>

                  {/* Block Node 2 */}
                  <div className="rounded-2xl bg-[#0c1534]/90 border border-indigo-400/30 p-4 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5 text-indigo-300" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">Cryptographic Fingerprint</p>
                      <p className="text-xs text-slate-400 truncate font-mono">
                        keccak256(normalized metadata)
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-400/20">
                      #02
                    </span>
                  </div>

                  {/* Connector */}
                  <div className="flex justify-center">
                    <div className="h-6 w-px bg-gradient-to-b from-indigo-400/70 to-purple-400/70 relative">
                      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,0.9)]" />
                    </div>
                  </div>

                  {/* Block Node 3 */}
                  <div className="rounded-2xl bg-gradient-to-r from-indigo-950/90 to-purple-950/80 border border-purple-400/35 p-4 flex items-center gap-4 shadow-[0_0_30px_-12px_rgba(168,85,247,0.45)]">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5 text-emerald-300" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">Immutable On-Chain Proof</p>
                      <p className="text-xs text-emerald-200/80 truncate">
                        Permanent, tamper-resistant verification
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-400/25">
                      #03
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call-to-Action Section */}
      <section className="py-20 sm:py-24 border-t border-white/[0.06]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden p-[1px] bg-gradient-to-r from-blue-500/45 via-indigo-400/45 to-purple-500/45 shadow-[0_24px_70px_-24px_rgba(99,102,241,0.45)]">
            <div className="relative rounded-3xl bg-[#070d21] px-6 py-14 sm:px-12 sm:py-16 text-center overflow-hidden">
              <div className="absolute inset-0 bg-grid-pattern bg-[size:44px_44px] opacity-60 pointer-events-none" />
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[240px] bg-indigo-500/20 blur-[110px] rounded-full pointer-events-none" />

              <div className="relative max-w-2xl mx-auto space-y-6">
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                  Make Every Contribution{" "}
                  <span className="gradient-text">Count.</span>
                </h2>
                <p className="text-sm sm:text-lg text-slate-300 leading-relaxed">
                  Build trust, improve transparency, and give every team member the recognition
                  they deserve.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    to="/dashboard"
                    className="btn-primary px-8 py-3.5 text-sm sm:text-base w-full sm:w-auto shadow-[0_0_32px_-8px_rgba(124,58,237,0.65)]"
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/[0.08] bg-[#02040d] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 text-center md:text-left">
            <div className="space-y-3 max-w-sm">
              <div className="flex justify-center md:justify-start">
                <Logo size="sm" />
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Track, verify, and recognize every member&apos;s contribution to team projects
                using blockchain technology.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-7 gap-y-3 text-sm text-slate-300">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
              >
                <Github className="w-4 h-4" />
                GitHub
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 text-center">
            <p>&copy; {new Date().getFullYear()} ProofWork. All rights reserved.</p>
            <p className="text-slate-300">
              Designed &amp; Developed by{" "}
              <span className="font-semibold gradient-text">Ruba KEDIR</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
