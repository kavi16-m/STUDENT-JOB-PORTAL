import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import InternshipCard from '../../components/InternshipCard';
import api from '../../services/api';

export default function StudentSaved() {
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/saved')
      .then(({ data }) => setSavedItems(data.saved || []))
      .catch(() => setSavedItems([]))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleSave = async (internshipId) => {
    try {
      const { data } = await api.post(`/saved/${internshipId}`);
      if (!data.saved) {
        setSavedItems((prev) => prev.filter((item) => item.internship?._id !== internshipId));
      }
    } catch (_) {}
  };

  return (
    <DashboardLayout
      title="Saved Opportunities"
      subtitle="Bookmarked internships and jobs ready for your application"
    >
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : savedItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-bold text-slate-900 dark:text-white">No saved internships yet</p>
          <Link to="/internships" className="btn-primary mt-4">
            Explore Internships
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {savedItems.map((entry) => (
            <InternshipCard
              key={entry._id}
              internship={{ ...entry.internship, isSaved: true }}
              showBookmark
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
