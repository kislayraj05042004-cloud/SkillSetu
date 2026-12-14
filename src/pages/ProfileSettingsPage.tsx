import React, { useState } from 'react';
import { Camera, FileText, KeyRound, Save, Trash2, UploadCloud } from 'lucide-react';
import { Badge, Button, Card, SectionHeading } from '../components/ui/Primitives';
import { apiRequest } from '../services/api';
import { useAppStore } from '../store/useAppStore';

export function ProfileSettingsPage() {
  const { user, refreshProfile, logout } = useAppStore();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [college, setCollege] = useState(user?.college || '');
  const [branch, setBranch] = useState(user?.branch || 'CSE');
  const [gradYear, setGradYear] = useState(user?.graduation_year || 2026);
  const [cgpa, setCgpa] = useState(user?.cgpa || 8.0);
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedin_url || '');
  const [githubUrl, setGithubUrl] = useState(user?.github_url || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await apiRequest('/profile/me', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName,
          college,
          branch,
          graduation_year: gradYear,
          cgpa,
          linkedin_url: linkedinUrl,
          github_url: githubUrl,
        }),
      });
      await refreshProfile();
      setStatusMsg('Profile saved successfully.');
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const fd = new FormData();
    fd.append('file', file);
    try {
      await apiRequest('/profile/upload-photo', { method: 'POST', body: fd });
      await refreshProfile();
      setStatusMsg('Profile photo updated (JPG validated <= 2MB).');
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await apiRequest<{ extracted_skills: string[] }>('/profile/upload-resume', { method: 'POST', body: fd });
      await refreshProfile();
      setStatusMsg(`Resume PDF uploaded & ${res.data.extracted_skills.length} skills extracted into your profile!`);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setStatusMsg('Password changed successfully.');
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteAccount = async () => {
    await apiRequest('/profile/me', { method: 'DELETE' });
    await logout();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <SectionHeading
        eyebrow="Account & Resume Sync"
        title="Profile & Security Settings"
        highlightWord="Settings"
        subtitle="Keep your academic profile updated, sync skills from your PDF resume, and manage account security."
      />

      {statusMsg && (
        <Card tone="lime" className="p-3.5 text-xs font-bold text-[#0B211A]">
          {statusMsg}
        </Card>
      )}
      {errorMsg && (
        <Card className="p-3.5 bg-[#FF7A29]/25 text-xs font-bold text-[#0B211A]">
          {errorMsg}
        </Card>
      )}

      {/* Photo & Resume Upload */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6 flex items-center gap-5">
          {user.photo_url ? (
            <img
              src={user.photo_url}
              alt={user.full_name}
              width={64}
              height={64}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#0B211A] shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#0B211A] text-[#D6FF3F] border-2 border-[#0B211A] font-heading text-xl font-bold flex items-center justify-center shrink-0">
              {user.full_name.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="space-y-2 min-w-0">
            <p className="font-heading font-bold text-lg text-[#0B211A] truncate">{user.full_name}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A5A4A]">
              <span className="truncate">{user.email}</span>
              <Badge tone={user.is_verified ? 'lime' : 'orange'}>
                {user.is_verified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#0B211A] bg-[#FFF6E9] text-xs font-bold text-[#0B211A] hover:bg-[#D6FF3F] cursor-pointer transition-colors">
              <Camera className="w-3.5 h-3.5" />
              Upload JPG Photo (max 2MB)
              <input type="file" accept="image/jpeg,image/jpg" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-bold text-[#0B211A] flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Resume PDF (Auto Skill Sync)
            </h2>
            <p className="text-xs text-[#5A5A4A] mt-1">
              {user.resume_url
                ? 'Resume uploaded and synced with our 524-skill NLP ontology.'
                : 'Upload a PDF resume (max 2MB) to extract skills automatically.'}
            </p>
          </div>
          <label className="nb-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B211A] text-[#D6FF3F] border-2 border-[#0B211A] shadow-[3px_3px_0px_#FF7A29] text-xs font-bold cursor-pointer">
            <UploadCloud className="w-4 h-4" />
            Upload Resume PDF
            <input type="file" accept="application/pdf" onChange={handleResumeUpload} className="hidden" />
          </label>
        </Card>
      </div>

      {/* Academic & Social Details */}
      <form onSubmit={handleSaveProfile}>
        <Card className="p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#0B211A]">
            Academic &amp; Portfolio Details
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0B211A] mb-1">Full Name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B211A] mb-1">College / University</label>
              <input
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B211A] mb-1">Degree &amp; Branch</label>
              <input
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0B211A] mb-1">Graduation Year</label>
                <input
                  type="number"
                  value={gradYear}
                  onChange={(e) => setGradYear(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm tabular-nums text-[#0B211A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B211A] mb-1">CGPA (out of 10)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={cgpa}
                  onChange={(e) => setCgpa(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm tabular-nums text-[#0B211A]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B211A] mb-1">LinkedIn Profile URL</label>
              <input
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B211A] mb-1">GitHub Profile URL</label>
              <input
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
              />
            </div>
          </div>

          <Button type="submit" variant="lime">
            <Save className="w-4 h-4" />
            Save Profile Changes
          </Button>
        </Card>
      </form>

      {/* Change Password & Danger Zone */}
      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={handleChangePassword}>
          <Card className="p-6 space-y-3 h-full">
            <h2 className="font-heading text-base font-bold text-[#0B211A] flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              Change Password
            </h2>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className="w-full px-3.5 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (8+ chars)"
              className="w-full px-3.5 py-2 rounded-xl border-2 border-[#0B211A] bg-white text-sm text-[#0B211A]"
            />
            <Button type="submit" variant="primary" size="sm">
              Update Password
            </Button>
          </Card>
        </form>

        <Card className="p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-heading text-base font-bold text-[#0B211A] flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-[#FF7A29]" />
              Account Deactivation
            </h2>
            <p className="text-xs text-[#5A5A4A] mt-1.5 leading-relaxed">
              Deactivating your account revokes active sessions and hides your profile from campus placement drives.
            </p>
          </div>

          {!confirmDelete ? (
            <Button variant="orange" size="sm" className="w-fit" onClick={() => setConfirmDelete(true)}>
              Delete Account
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="orange" size="sm" onClick={handleDeleteAccount}>
                Confirm Permanent Deactivation
              </Button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="text-xs font-bold text-[#5A5A4A] underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
