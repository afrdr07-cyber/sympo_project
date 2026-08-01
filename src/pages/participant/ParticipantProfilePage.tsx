import { useState, useEffect } from 'react';
import { useAuthContext } from '../../lib/AuthProvider';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import SectionTitle from '../../components/ui/section-title';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { updateProfile } from 'firebase/auth';
import { User, GraduationCap, Phone, Building, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

export default function ParticipantProfilePage() {
  const { user } = useAuthContext();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('3rd Year');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    if (user?.uid) {
      getDoc(doc(db, 'users', user.uid)).then((snap) => {
        if (isMounted && snap.exists()) {
          const data = snap.data();
          setDisplayName(data.displayName || data.name || user.displayName || '');
          setPhone(data.phone || '');
          setCollege(data.college || '');
          setDepartment(data.department || '');
          setYearOfStudy(data.yearOfStudy || data.year || '3rd Year');
          setPhotoURL(data.photoURL || data.photo || user.photoURL || '');
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;

    soundEngine.playClick();
    setSaving(true);
    setMsg('');
    setError('');

    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName, photoURL });
      }

      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        name: displayName,
        phone,
        college,
        department,
        year: yearOfStudy,
        yearOfStudy,
        photoURL,
        photo: photoURL,
        updatedAt: new Date(),
      });

      soundEngine.playSuccess();
      setMsg('Profile updated successfully!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="h-80 rounded-[2.5rem] bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
      </div>
    );
  }

  return (
    <section className="space-y-8 py-8 max-w-3xl mx-auto px-4">
      <SectionTitle
        title="Participant Profile Settings"
        subtitle="Manage your personal details, academic institution, and phone contact for symposium records."
      />

      <form onSubmit={handleSave} className="space-y-6 rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80">
        {msg && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs font-semibold text-emerald-500">
            <CheckCircle2 size={16} />
            <span>{msg}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs font-semibold text-rose-500">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
              <User size={14} className="text-sky-500" />
              Full Name
            </label>
            <Input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
              <User size={14} className="text-blue-500" />
              Profile Photo URL
            </label>
            <Input
              type="url"
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
              <Phone size={14} className="text-purple-500" />
              Mobile Phone
            </label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
              <GraduationCap size={14} className="text-emerald-500" />
              Institution / College
            </label>
            <Input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g. IIT Madras / Anna University"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
              <Building size={14} className="text-amber-500" />
              Department / Branch
            </label>
            <Input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Computer Science & Engg"
              className="w-full"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            Academic Year
          </label>
          <select
            value={yearOfStudy}
            onChange={(e) => setYearOfStudy(e.target.value)}
            className="w-full rounded-2xl border border-white/60 bg-white/60 p-3 text-sm font-semibold text-slate-800 backdrop-blur-md dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100 focus:outline-none focus:border-sky-500"
          >
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
            <option value="Post Graduate">Post Graduate</option>
          </select>
        </div>

        <div className="pt-4 border-t border-white/20 dark:border-white/10 flex justify-end">
          <Button
            variant="primary"
            type="submit"
            disabled={saving}
            className="py-3 px-8 text-xs font-bold flex items-center gap-2 shadow-lg shadow-sky-500/30"
          >
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </Button>
        </div>
      </form>
    </section>
  );
}
