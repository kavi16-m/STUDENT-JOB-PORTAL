import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  IndianRupee,
  MapPin,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import { formatStipend } from '../components/InternshipCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function InternshipDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadInternship = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/internships/${id}`);
      setInternship(data.internship);
    } catch (_) {
      setInternship(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInternship();
  }, [id]);

  const handleToggleSave = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post(`/saved/${id}`);
      setInternship((prev) => ({ ...prev, isSaved: data.saved }));
    } catch (_) {}
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    setApplying(true);
    try {
      const { data } = await api.post(`/applications/${id}`, { coverLetter });
      setInternship((prev) => ({
        ...prev,
        hasApplied: true,
        existingApplication: data.application,
        applicantsCount: (prev.applicantsCount || 0) + 1,
      }));
      setShowApplyModal(false);
      setFeedback({
        type: 'success',
        message: 'Application submitted! You can track its progress in My Applications.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Could not submit application.',
      });
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/internships"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Opportunities
        </Link>

        {loading ? (
          <div className="mt-6 h-80 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        ) : !internship ? (
          <div className="mt-8 rounded-2xl bg-white dark:bg-slate-900 p-10 text-center border border-slate-200 dark:border-slate-800">
            <p className="text-lg font-bold">Opportunity not found.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {feedback.message && (
              <div
                className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                  feedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {feedback.message}
              </div>
            )}

            {/* Header Card */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-card">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xl font-extrabold text-white shadow-lg shadow-indigo-500/20">
                    {internship.company?.name?.slice(0, 2).toUpperCase() || 'CC'}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={internship.status} />
                      <span className="rounded-full bg-indigo-50 dark:bg-indigo-950 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                        {internship.type}
                      </span>
                      {typeof internship.matchScore === 'number' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 dark:bg-violet-950 px-2.5 py-0.5 text-xs font-bold text-violet-700 dark:text-violet-300">
                          <Sparkles className="h-3 w-3" /> {internship.matchScore}% Skill Match
                        </span>
                      )}
                    </div>
                    <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                      {internship.title}
                    </h1>
                    <p className="mt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <Building2 className="h-4 w-4" /> {internship.company?.name}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {user?.role === 'student' && (
                    <button
                      type="button"
                      onClick={handleToggleSave}
                      className="btn-secondary"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${internship.isSaved ? 'fill-indigo-600 text-indigo-600' : ''}`}
                      />
                      {internship.isSaved ? 'Saved' : 'Save'}
                    </button>
                  )}

                  {!user ? (
                    <Link to="/login" className="btn-primary">
                      Sign In to Apply
                    </Link>
                  ) : user.role === 'student' ? (
                    internship.hasApplied ? (
                      <Link
                        to="/student/applications"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-sm font-bold text-emerald-700 dark:text-emerald-300"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Applied (
                        {internship.existingApplication?.status || 'Applied'})
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={internship.status !== 'active'}
                        onClick={() => setShowApplyModal(true)}
                        className="btn-primary"
                      >
                        <Send className="h-4 w-4" /> Apply Now
                      </button>
                    )
                  ) : null}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-6 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">Stipend / Salary</p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <IndianRupee className="h-4 w-4 text-emerald-500" />
                    {formatStipend(internship.stipend)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">Location &amp; Mode</p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-indigo-500" />
                    {internship.location} ({internship.workMode})
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">Duration</p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <Clock className="h-4 w-4 text-cyan-500" />
                    {internship.duration}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">Deadline</p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-amber-500" />
                    {new Date(internship.deadline).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Body Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card space-y-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Role Overview
                    </h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {internship.description}
                    </p>
                  </div>

                  {internship.responsibilities?.length > 0 && (
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Key Responsibilities
                      </h3>
                      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                        {internship.responsibilities.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {internship.requirements?.length > 0 && (
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Eligibility &amp; Requirements
                      </h3>
                      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                        {internship.requirements.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {internship.skillsRequired?.length > 0 && (
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Required Skills
                      </h3>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {internship.skillsRequired.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    About {internship.company?.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {internship.company?.description || 'Verified hiring partner on CampusConnect.'}
                  </p>
                  <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <p className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-slate-400" />
                      Openings: <strong>{internship.openings}</strong> &middot; Applicants:{' '}
                      <strong>{internship.applicantsCount}</strong>
                    </p>
                    <p className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-slate-400" />
                      Industry: {internship.company?.industry || 'Technology'}
                    </p>
                    {internship.company?.website && (
                      <a
                        href={internship.company.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <Globe className="h-4 w-4" /> Company Website
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Apply Modal */}
      <AnimatePresence>
        {showApplyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl"
            >
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Apply for {internship.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              at {internship.company?.name}
            </p>

            {!profile?.resume?.url ? (
              <div className="mt-4 rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 p-4 text-xs text-amber-800 dark:text-amber-200">
                <p className="font-bold">PDF Resume Required</p>
                <p className="mt-1">
                  Please upload your PDF resume in your Student Profile before submitting an
                  application.
                </p>
                <Link to="/student/profile" className="btn-primary mt-3 text-xs">
                  Go to Profile &amp; Upload Resume
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApply} className="mt-4 space-y-4">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-3 text-xs">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    Attached Resume:{' '}
                  </span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {profile.resume.originalName || 'resume.pdf'}
                  </span>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Cover Letter / Why You Fit This Role
                  </label>
                  <textarea
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Briefly highlight your relevant projects, skills, and availability..."
                    className="input-field"
                  />
                </div>

                {feedback.type === 'error' && (
                  <p className="text-xs font-semibold text-rose-600">{feedback.message}</p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={applying} className="btn-primary">
                    {applying ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
