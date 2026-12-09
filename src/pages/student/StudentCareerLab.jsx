import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, CheckCircle2, Cpu, Send, Sparkles } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';

export default function StudentCareerLab() {
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [assistantResult, setAssistantResult] = useState(null);
  const [asking, setAsking] = useState(false);

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const { data } = await api.post('/future/ai-resume-check');
      setAnalysis(data.analysis);
    } catch (_) {
    } finally {
      setAnalyzing(false);
    }
  };

  const askAssistant = async (e) => {
    e.preventDefault();
    setAsking(true);
    try {
      const { data } = await api.post('/future/career-assistant', { prompt });
      setAssistantResult(data);
    } catch (_) {
    } finally {
      setAsking(false);
    }
  };

  return (
    <DashboardLayout
      title="AI Career Lab (Future-Ready Architecture)"
      subtitle="Live profile readiness scoring + extensible LLM & automated matching hooks"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* AI Resume Analyzer */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-violet-500" /> Resume &amp; Profile Readiness
            </h2>
            <span className="rounded-full bg-violet-50 dark:bg-violet-950 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300">
              Future AI Ready
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Evaluates your MongoDB student profile, skills, projects, and PDF resume attachment,
            and stores your readiness score in StudentProfiles.
          </p>

          <button
            type="button"
            onClick={runAnalysis}
            disabled={analyzing}
            className="btn-primary mt-4"
          >
            <Cpu className="h-4 w-4" />
            {analyzing ? 'Analyzing Profile...' : 'Run Readiness Analysis'}
          </button>

          {analysis && (
            <div className="mt-6 space-y-4 border-t border-slate-100 dark:border-slate-800 pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Overall Score</p>
                  <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    {analysis.overallScore}/100
                  </p>
                </div>
                <span className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {analysis.readinessTier}
                </span>
              </div>

              {analysis.strengths?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Strengths</p>
                  <ul className="mt-1.5 space-y-1 text-xs text-emerald-600 dark:text-emerald-400">
                    {analysis.strengths.map((s) => (
                      <li key={s} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.actionableTips?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Recommended Improvements
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-400">
                    {analysis.actionableTips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Career Assistant */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bot className="h-5 w-5 text-indigo-600" /> Smart Career Assistant
            </h2>
            <span className="rounded-full bg-indigo-50 dark:bg-indigo-950 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
              Live Skill Matcher
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Queries active MongoDB internships against your skill profile. Architecture is prepared
            for pluggable OpenAI / Gemini API keys.
          </p>

          <form onSubmit={askAssistant} className="mt-4 flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask e.g. Which internships match my skills best?"
              className="input-field"
            />
            <button type="submit" disabled={asking} className="btn-primary shrink-0">
              <Send className="h-4 w-4" />
            </button>
          </form>

          {assistantResult && (
            <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 text-xs">
              <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                {assistantResult.reply}
              </p>
              {assistantResult.topMatches?.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="font-bold text-slate-900 dark:text-white">Top Live Matches:</p>
                  {assistantResult.topMatches.map((m) => (
                    <Link
                      key={m.id}
                      to={`/internships/${m.id}`}
                      className="flex items-center justify-between rounded-xl bg-white dark:bg-slate-900 px-3 py-2 border border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {m.title} ({m.company})
                      </span>
                      <span className="font-bold text-indigo-600">{m.matchScore}%</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
