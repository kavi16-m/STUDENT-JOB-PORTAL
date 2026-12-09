import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  GraduationCap,
  Rocket,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InternshipCard from '../components/InternshipCard';
import api from '../services/api';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Build Your Student Profile',
    description:
      'Add your college, skills, projects, certifications, and upload your PDF resume once.',
    icon: FileText,
  },
  {
    step: '02',
    title: 'Discover Matched Roles',
    description:
      'Search and filter internships by role, stipend, location, and live skill-match scores.',
    icon: Search,
  },
  {
    step: '03',
    title: 'Track Every Stage Live',
    description:
      'Follow your visual pipeline from Applied to Shortlisted, Interview, and Final Selection.',
    icon: TrendingUp,
  },
];

const SUCCESS_STORIES = [
  {
    name: 'Aarav Sharma',
    role: 'SDE Intern @ NovaTech Systems',
    college: 'NIT Surathkal',
    story:
      'Uploaded my MERN portfolio and got shortlisted within 48 hours using the live skill-match score.',
  },
  {
    name: 'Ananya Verma',
    role: 'AI/ML Intern @ CloudPulse AI',
    college: 'IIIT Hyderabad',
    story:
      'The visual application timeline kept me updated at every stage from resume screening to final offer.',
  },
  {
    name: 'Siddharth Rao',
    role: 'Backend Engineer @ FinBridge Labs',
    college: 'PICT Pune',
    story:
      'Filtering remote & hybrid roles with verified stipends saved weeks of manual job-board searching.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'CampusConnect transformed how our campus placement cell tracks student applications and recruiter shortlists.',
    author: 'Dr. Meera Krishnan',
    title: 'Placement Officer',
  },
  {
    quote:
      'Having candidate match scores and one-click PDF resume previews cut our screening time in half.',
    author: 'Priya Nair',
    title: 'Lead Campus Recruiter, NovaTech',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [landingData, setLandingData] = useState({
    stats: {
      totalStudents: 0,
      totalRecruiters: 0,
      activeInternships: 0,
      totalCompanies: 0,
      totalApplications: 0,
      selectedCount: 0,
    },
    featuredInternships: [],
    popularCompanies: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/landing')
      .then(({ data }) => {
        setLandingData({
          stats: data.stats || {},
          featuredInternships: data.featuredInternships || [],
          popularCompanies: data.popularCompanies || [],
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (locationQuery.trim()) params.set('location', locationQuery.trim());
    navigate(`/internships?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/40">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-600/20" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl dark:bg-cyan-600/15" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-800 bg-white/80 dark:bg-slate-900/80 px-4 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 shadow-sm backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Discover Opportunities. Build Your Future.
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl"
            >
              Launch Your Tech Career with{' '}
              <span className="gradient-text">CampusConnect</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed"
            >
              The centralized student internship and job portal connecting ambitious college talent
              with verified startups and enterprise recruiters.
            </motion.p>

            {/* Search Internships & Jobs Bar */}
            <motion.form
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              onSubmit={handleHeroSearch}
              className="mt-8 glass-panel rounded-2xl p-2.5 sm:flex sm:items-center sm:gap-2"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                <Search className="h-5 w-5 text-indigo-500 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Role, skill, or company (e.g. React, MERN, AI)..."
                  className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <div className="hidden sm:block h-7 w-px bg-slate-200 dark:bg-slate-700" />
              <div className="flex items-center gap-2.5 px-3 py-2 sm:w-52">
                <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="Location or Remote"
                  className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary w-full sm:w-auto px-6 py-3">
                Search Jobs
              </button>
            </motion.form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Verified Recruiters
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Live Application Timeline
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Smart Skill Matching
              </span>
            </div>
          </div>

          {/* Live Platform Statistics from MongoDB */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              {
                label: 'Active Opportunities',
                value: landingData.stats.activeInternships,
                icon: Briefcase,
              },
              {
                label: 'Registered Students',
                value: landingData.stats.totalStudents,
                icon: GraduationCap,
              },
              {
                label: 'Partner Companies',
                value: landingData.stats.totalCompanies,
                icon: Building2,
              },
              {
                label: 'Applications Tracked',
                value: landingData.stats.totalApplications,
                icon: Users,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="glass-panel rounded-2xl p-5 text-center transition hover:-translate-y-0.5"
                >
                  <Icon className="mx-auto h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {loading ? '—' : item.value ?? 0}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Internships */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Curated For Students
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Featured Internship &amp; Job Opportunities
            </h2>
          </div>
          <Link
            to="/internships"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Explore all opportunities <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-60 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/70"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {landingData.featuredInternships.map((internship) => (
              <InternshipCard key={internship._id} internship={internship} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Companies */}
      <section className="border-y border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-slate-900/50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Hiring Partners
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Popular Companies Recruiting on CampusConnect
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {landingData.popularCompanies.map((company) => (
              <Link
                key={company._id}
                to={`/internships?search=${encodeURIComponent(company.name)}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-4 transition hover:-translate-y-0.5 hover:border-indigo-400 dark:hover:border-indigo-600"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white">
                  {company.name.slice(0, 2).toUpperCase()}
                </div>
                <h3 className="mt-3 font-bold text-slate-900 dark:text-white truncate">
                  {company.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {company.industry}
                </p>
                <p className="mt-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 truncate">
                  {company.location}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Simple 3-Step Workflow
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            How CampusConnect Works
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-200 dark:text-slate-800">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Student Success Stories & Testimonials */}
      <section className="border-t border-slate-200/70 dark:border-slate-800/70 bg-slate-100/70 dark:bg-slate-900/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Real Outcomes
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Student Success Stories
              </h2>
            </div>
            <Award className="h-8 w-8 text-amber-500" />
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SUCCESS_STORIES.map((story) => (
              <div
                key={story.name}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card"
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  &ldquo;{story.story}&rdquo;
                </p>
                <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{story.name}</p>
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {story.role}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{story.college}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="glass-panel rounded-2xl p-6 flex flex-col justify-between"
              >
                <p className="text-sm italic text-slate-700 dark:text-slate-200">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-4">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{t.author}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <Rocket className="h-3.5 w-3.5" /> Start Today
              </div>
              <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold">
                Ready to Find Your Dream Internship?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-indigo-100">
                Create your free CampusConnect account in seconds—whether you are a student seeking
                roles or a recruiter hiring top campus talent.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/register"
                className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
              >
                Join as Student
              </Link>
              <Link
                to="/register?role=recruiter"
                className="rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                Hire Talent
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
