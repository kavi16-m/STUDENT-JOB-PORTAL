import { useEffect, useState } from 'react';
import {
  Award,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api, { resolveAssetUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function StudentProfilePage() {
  const { refreshAuth } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    name: '',
    headline: '',
    bio: '',
    phone: '',
    location: '',
    college: '',
    degree: '',
    graduationYear: '',
    cgpa: '',
    skills: [],
    education: [],
    projects: [],
    certifications: [],
    socialLinks: { github: '', linkedin: '', portfolio: '' },
    resume: null,
    profileCompletion: 0,
  });

  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    api
      .get('/students/profile')
      .then(({ data }) => {
        const p = data.profile || {};
        setForm({
          name: data.user?.name || '',
          headline: p.headline || '',
          bio: p.bio || '',
          phone: p.phone || '',
          location: p.location || '',
          college: p.college || '',
          degree: p.degree || '',
          graduationYear: p.graduationYear || '',
          cgpa: p.cgpa ?? '',
          skills: p.skills || [],
          education: p.education || [],
          projects: p.projects || [],
          certifications: p.certifications || [],
          socialLinks: p.socialLinks || { github: '', linkedin: '', portfolio: '' },
          resume: p.resume || null,
          profileCompletion: p.profileCompletion || 15,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.put('/students/profile', form);
      setForm((prev) => ({
        ...prev,
        profileCompletion: data.profile?.profileCompletion ?? prev.profileCompletion,
      }));
      await refreshAuth();
      setMessage({ type: 'success', text: 'Profile saved to MongoDB successfully!' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Could not save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setMessage({ type: 'error', text: 'Only PDF (.pdf) files are accepted.' });
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.post('/students/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({
        ...prev,
        resume: data.resume,
        profileCompletion: data.profileCompletion ?? prev.profileCompletion,
      }));
      await refreshAuth();
      setMessage({ type: 'success', text: 'PDF Resume uploaded and linked to your profile!' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to upload resume.',
      });
    } finally {
      setUploading(false);
    }
  };

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    if (!form.skills.includes(clean)) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const addEducation = () => {
    setForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { institution: '', degree: '', fieldOfStudy: '', startYear: 2023, endYear: 2027, grade: '' },
      ],
    }));
  };

  const addProject = () => {
    setForm((prev) => ({
      ...prev,
      projects: [...prev.projects, { title: '', description: '', techStack: [], repoUrl: '' }],
    }));
  };

  const addCertification = () => {
    setForm((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        { name: '', issuer: '', issueDate: '', credentialUrl: '' },
      ],
    }));
  };

  return (
    <DashboardLayout
      title="Student Profile & Resume"
      subtitle={`Profile Completion: ${form.profileCompletion}%`}
    >
      {loading ? (
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {message.text && (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                message.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Resume Upload Card */}
          <div className="rounded-3xl border border-indigo-200 dark:border-indigo-900 bg-gradient-to-br from-indigo-50/80 to-white dark:from-indigo-950/30 dark:to-slate-900 p-6 shadow-card">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-600" /> Resume (PDF, max 5MB)
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {form.resume?.url
                    ? `Current file: ${form.resume.originalName}`
                    : 'No resume uploaded yet. Upload a PDF to apply for opportunities.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {form.resume?.url && (
                  <a
                    href={resolveAssetUrl(form.resume.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary text-xs"
                  >
                    View PDF <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <label className="btn-primary cursor-pointer text-xs">
                  <UploadCloud className="h-4 w-4" />
                  {uploading ? 'Uploading...' : form.resume?.url ? 'Update PDF' : 'Upload PDF'}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleResumeUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Personal & Academic Info */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Personal &amp; Academic Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Headline
                </label>
                <input
                  type="text"
                  value={form.headline}
                  onChange={(e) => setForm({ ...form, headline: e.target.value })}
                  placeholder="e.g. Final Year CSE | MERN Stack Developer"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Phone
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Location
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="City, State"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  College / University
                </label>
                <input
                  type="text"
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Degree / Branch
                </label>
                <input
                  type="text"
                  value={form.degree}
                  onChange={(e) => setForm({ ...form, degree: e.target.value })}
                  placeholder="B.Tech Computer Science"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Graduation Year
                </label>
                <input
                  type="number"
                  value={form.graduationYear}
                  onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  CGPA (out of 10)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={form.cgpa}
                  onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                Career Bio
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  GitHub URL
                </label>
                <input
                  type="url"
                  value={form.socialLinks.github}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, github: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={form.socialLinks.linkedin}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Portfolio URL
                </label>
                <input
                  type="url"
                  value={form.socialLinks.portfolio}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, portfolio: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Technical Skills */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Technical Skills
            </h2>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add skill (e.g. React, MongoDB, Python)"
                className="input-field max-w-sm"
              />
              <button type="button" onClick={addSkill} className="btn-secondary">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-indigo-400 hover:text-rose-500"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Education History */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-indigo-600" /> Education Details
              </h2>
              <button type="button" onClick={addEducation} className="btn-secondary py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add Education
              </button>
            </div>

            {form.education.map((edu, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:grid-cols-3"
              >
                <input
                  type="text"
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const updated = [...form.education];
                    updated[idx].institution = e.target.value;
                    setForm({ ...form, education: updated });
                  }}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Degree (e.g. B.Tech)"
                  value={edu.degree}
                  onChange={(e) => {
                    const updated = [...form.education];
                    updated[idx].degree = e.target.value;
                    setForm({ ...form, education: updated });
                  }}
                  className="input-field"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Grade / CGPA"
                    value={edu.grade}
                    onChange={(e) => {
                      const updated = [...form.education];
                      updated[idx].grade = e.target.value;
                      setForm({ ...form, education: updated });
                    }}
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        education: form.education.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Projects */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <FolderGit2 className="h-5 w-5 text-indigo-600" /> Projects
              </h2>
              <button type="button" onClick={addProject} className="btn-secondary py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add Project
              </button>
            </div>

            {form.projects.map((proj, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 p-4"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Project Title"
                    value={proj.title}
                    onChange={(e) => {
                      const updated = [...form.projects];
                      updated[idx].title = e.target.value;
                      setForm({ ...form, projects: updated });
                    }}
                    className="input-field"
                  />
                  <input
                    type="url"
                    placeholder="GitHub / Live URL"
                    value={proj.repoUrl || ''}
                    onChange={(e) => {
                      const updated = [...form.projects];
                      updated[idx].repoUrl = e.target.value;
                      setForm({ ...form, projects: updated });
                    }}
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        projects: form.projects.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Describe your architecture, stack, and outcomes"
                  value={proj.description}
                  onChange={(e) => {
                    const updated = [...form.projects];
                    updated[idx].description = e.target.value;
                    setForm({ ...form, projects: updated });
                  }}
                  className="input-field"
                />
              </div>
            ))}
          </div>

          {/* Certifications */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-indigo-600" /> Certifications
              </h2>
              <button
                type="button"
                onClick={addCertification}
                className="btn-secondary py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Certification
              </button>
            </div>

            {form.certifications.map((cert, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:grid-cols-3"
              >
                <input
                  type="text"
                  placeholder="Certification Name"
                  value={cert.name}
                  onChange={(e) => {
                    const updated = [...form.certifications];
                    updated[idx].name = e.target.value;
                    setForm({ ...form, certifications: updated });
                  }}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Issuer (e.g. Coursera, AWS)"
                  value={cert.issuer}
                  onChange={(e) => {
                    const updated = [...form.certifications];
                    updated[idx].issuer = e.target.value;
                    setForm({ ...form, certifications: updated });
                  }}
                  className="input-field"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Date (YYYY-MM)"
                    value={cert.issueDate}
                    onChange={(e) => {
                      const updated = [...form.certifications];
                      updated[idx].issueDate = e.target.value;
                      setForm({ ...form, certifications: updated });
                    }}
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        certifications: form.certifications.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
              <Save className="h-4 w-4" />
              {saving ? 'Saving to MongoDB...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
