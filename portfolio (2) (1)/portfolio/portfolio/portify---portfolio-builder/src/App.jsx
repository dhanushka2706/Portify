/**
 * Portify - Portfolio Builder Application
 * 
 * APP STRUCTURE:
 * - Landing Page: Marketing/introduction
 * - Authentication: Login, signup, admin login
 * - Dashboard: View saved portfolios (future)
 * - Templates Page: Select from 5 modern portfolio templates
 * - Editor Page: Edit portfolio content with live preview
 * - Publish Page: Generate public URL and download HTML
 * - Admin Pages: Manage templates and user accounts
 * 
 * KEY COMPONENTS:
 * - PortfolioPreview: Live preview renderer (5 template variants)
 * - EditorPage: Form interface with section navigation
 * - TemplatesPage: Template selection grid
 * - PublishPage: Publishing and download functionality
 * 
 * STATE MANAGEMENT:
 * - user: Current authenticated user
 * - selectedTemplate: Active template selection
 * - content: Portfolio data (always preserved during template switches)
 * - statusMessage: User feedback messages
 * 
 * API INTEGRATION:
 * - Auth: /api/auth/* endpoints
 * - Portfolio: /api/portfolio/* endpoints
 * - Publishing: /api/publish endpoint
 * - Public access: /u/:slug for published portfolios
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Layout,
  User as UserIcon,
  FileText,
  Image as ImageIcon,
  Send,
  Settings,
  LogOut,
  Plus,
  Trash2,
  ChevronRight,
  Briefcase,
  Award,
  Link as LinkIcon,
  CheckCircle2,
  GraduationCap,
  Download,
  ExternalLink,
  Copy,
} from 'lucide-react';
import PortfolioPreview from './components/PortfolioPreview';
import {
  TEMPLATE_OPTIONS,
  DEFAULT_TEMPLATE_COLORS,
  createDefaultPortfolioContent,
  normalizePortfolioContent,
  replaceAtIndex,
  removeAtIndex,
  addItem,
  getTemplateById,
} from './utils/portfolioUtils';
import { downloadPortfolioHtml } from './utils/exportUtils';

const parseResponse = async (response) => {
  const text = await response.text();
  return text ? JSON.parse(text) : {};
};

const requestJson = async (url, options = {}) => {
  try {
    const response = await fetch(url, options);
    const data = await parseResponse(response);
    if (!response.ok) {
      return { ok: false, error: data.error || 'Request failed', data };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, error: 'Network error. Please try again later.' };
  }
};

// Only allow emails ending in .com or .in
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.(com|in)$/i.test(email.trim());

const normalizeApiTemplate = (t) => ({
  id: String(t.id ?? t._id ?? ''),
  name: t.name || 'Custom template',
  description: t.description || 'Custom HTML/CSS template',
  preview_url: t.preview_url || '',
  custom_html: t.custom_html || '',
  custom_css: t.custom_css || '',
});

const Navbar = ({ user, onLogout, activeTab, setActiveTab }) => (
  <nav className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8 md:py-6">
    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('landing')}>
      <span className="text-3xl font-bold font-display text-violet-600">Portify</span>
    </div>

    <div className="flex flex-wrap items-center gap-3 md:gap-6 text-slate-600 font-medium">
      {!user ? (
        <>
          <button onClick={() => setActiveTab('login')} className="hover:text-violet-600 transition-colors">Login / Signup</button>
          <button onClick={() => setActiveTab('admin-login')} className="hover:text-violet-600 transition-colors">Admin</button>
        </>
      ) : user.role === 'admin' ? (
        <>
          <button
            onClick={() => setActiveTab('admin-templates')}
            className={`${activeTab === 'admin-templates' ? 'text-violet-600' : ''} hover:text-violet-600 transition-colors`}
          >
            Manage Templates
          </button>
          <button
            onClick={() => setActiveTab('admin-users')}
            className={`${activeTab === 'admin-users' ? 'text-violet-600' : ''} hover:text-violet-600 transition-colors`}
          >
            User Management
          </button>
          <button onClick={onLogout} className="flex items-center gap-2 text-red-500 hover:text-red-600">
            <LogOut size={18} /> Logout
          </button>
        </>
      ) : (
        <>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`${activeTab === 'dashboard' ? 'text-violet-600' : ''} hover:text-violet-600 transition-colors`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('templates')}
            className={`${activeTab === 'templates' ? 'text-violet-600' : ''} hover:text-violet-600 transition-colors`}
          >
            Templates
          </button>
          <button
            onClick={() => setActiveTab('editor')}
            className={`${activeTab === 'editor' ? 'text-violet-600' : ''} hover:text-violet-600 transition-colors`}
          >
            Editor
          </button>
          <button
            onClick={() => setActiveTab('media')}
            className={`${activeTab === 'media' ? 'text-violet-600' : ''} hover:text-violet-600 transition-colors`}
          >
            Media Upload
          </button>
          <button
            onClick={() => setActiveTab('publish')}
            className={`${activeTab === 'publish' ? 'text-violet-600' : ''} hover:text-violet-600 transition-colors`}
          >
            Publish
          </button>
          <button onClick={onLogout} className="flex items-center gap-2 text-red-500 hover:text-red-600">
            <LogOut size={18} /> Logout
          </button>
        </>
      )}
    </div>
  </nav>
);

const Footer = () => <footer className="py-8 text-center text-slate-500 text-sm">© 2026 Portify — Your Creativity, Amplified</footer>;

const LandingPage = ({ onStart }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[70vh] px-4">
    <div className="glass-card max-w-3xl w-full p-8 md:p-12 text-center space-y-8">
      <h1 className="text-4xl md:text-6xl font-bold font-display leading-tight">
        Build a Portfolio <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500">That Feels Alive</span>
      </h1>
      <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-xl mx-auto">
        Portify helps you showcase your skills, projects, and achievements in an elegant and professional way.
      </p>
      <button onClick={onStart} className="btn-primary text-lg px-10 py-4">Start Creating</button>
    </div>
  </motion.div>
);

const AuthPage = ({ type, onAuth, onSwitch }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstSchool, setFirstSchool] = useState('');
  const [bestFriendName, setBestFriendName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [authMode, setAuthMode] = useState('credentials');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryFirstSchool, setRecoveryFirstSchool] = useState('');
  const [recoveryBestFriendName, setRecoveryBestFriendName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    setAuthMode('credentials');
    setError('');
    setMessage('');
    setRecoveryEmail('');
    setRecoveryFirstSchool('');
    setRecoveryBestFriendName('');
    setNewPassword('');
    setConfirmNewPassword('');
    setFirstSchool('');
    setBestFriendName('');
  }, [type]);

  const clearFeedback = () => {
    setError('');
    setMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearFeedback();

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address ending in .com or .in');
      return;
    }

    if (type === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (type === 'signup' && (!firstSchool.trim() || !bestFriendName.trim())) {
      setError('Please answer both security questions');
      return;
    }

    const endpoint = type === 'login' ? '/api/auth/login' : '/api/auth/signup';
    const payload = type === 'login'
      ? { email, password }
      : { email, password, firstSchool, bestFriendName };
    const result = await requestJson(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!result.ok) {
      setError(result.error || 'Authentication failed');
      return;
    }

    if (type === 'login') {
      onAuth(result.data.user);
    } else {
      onSwitch();
    }
  };

  const handleRecoveryRequest = async (event) => {
    event.preventDefault();
    clearFeedback();

    if (!isValidEmail(recoveryEmail)) {
      setError('Please enter a valid email address ending in .com or .in');
      return;
    }

    const result = await requestJson('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: recoveryEmail,
        firstSchool: recoveryFirstSchool,
        bestFriendName: recoveryBestFriendName,
      }),
    });

    if (!result.ok) {
      setError(result.error || 'Unable to start password recovery');
      return;
    }

    setMessage('Security questions verified. Enter a new password below.');
    setAuthMode('reset');
  };

  const handleRecoveryReset = async (event) => {
    event.preventDefault();
    clearFeedback();

    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match');
      return;
    }

    const result = await requestJson('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: recoveryEmail,
        firstSchool: recoveryFirstSchool,
        bestFriendName: recoveryBestFriendName,
        password: newPassword,
      }),
    });

    if (!result.ok) {
      setError(result.error || 'Unable to update your password');
      return;
    }

    setEmail(recoveryEmail);
    setPassword('');
    setConfirmPassword('');
    setRecoveryFirstSchool('');
    setRecoveryBestFriendName('');
    setNewPassword('');
    setConfirmNewPassword('');
    setAuthMode('credentials');
    setMessage('Password updated successfully. You can log in now.');
  };

  const startRecovery = () => {
    clearFeedback();
    setRecoveryEmail(email);
    setRecoveryFirstSchool('');
    setRecoveryBestFriendName('');
    setAuthMode('request');
  };

  const backToLogin = () => {
    clearFeedback();
    setRecoveryFirstSchool('');
    setRecoveryBestFriendName('');
    setAuthMode('credentials');
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center py-12">
      <div className="glass-card w-full max-w-md p-10 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold font-display">
            {type === 'login' && authMode !== 'request' && authMode !== 'reset' ? 'Welcome Back' : null}
            {type === 'signup' ? 'Create Account' : null}
            {type === 'login' && authMode === 'request' ? 'Reset Your Password' : null}
            {type === 'login' && authMode === 'reset' ? 'Verify Security Questions & Set Password' : null}
          </h2>
          <p className="text-slate-500">
            {type === 'login' && authMode === 'credentials' ? 'Login to continue building your portfolio' : null}
            {type === 'signup' ? 'Start building your portfolio today' : null}
            {type === 'login' && authMode === 'request' ? 'Answer your security questions to recover your account' : null}
            {type === 'login' && authMode === 'reset' ? 'Use your answers to set a new password' : null}
          </p>
        </div>

        <form
          onSubmit={authMode === 'credentials' ? handleSubmit : authMode === 'request' ? handleRecoveryRequest : handleRecoveryReset}
          className="space-y-4"
        >
          {authMode === 'credentials' ? (
            <>
              <input type="email" placeholder="Email" className="input-field" required value={email} onChange={(e) => setEmail(e.target.value)} />
              {type === 'signup' ? (
                <>
                  <input
                    type="text"
                    placeholder="What was the first school you studied?"
                    className="input-field"
                    required
                    value={firstSchool}
                    onChange={(e) => setFirstSchool(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="What is your best friend name?"
                    className="input-field"
                    required
                    value={bestFriendName}
                    onChange={(e) => setBestFriendName(e.target.value)}
                  />
                </>
              ) : null}
              <div className="space-y-2">
                <input type="password" placeholder="Password" className="input-field" required value={password} onChange={(e) => setPassword(e.target.value)} />
                {type === 'login' ? (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Use your account email to sign in</span>
                    <button type="button" onClick={startRecovery} className="font-semibold text-violet-600 hover:text-violet-700 transition-colors">
                      Forgot password?
                    </button>
                  </div>
                ) : null}
              </div>
              {type === 'signup' ? (
                <input
                  type="password"
                  placeholder="Confirm Password"
                  className="input-field"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              ) : null}

              {error ? <p className="text-red-500 text-sm text-center">{error}</p> : null}
              {message ? <p className="text-emerald-600 text-sm text-center">{message}</p> : null}

              <button type="submit" className="btn-primary w-full py-4">{type === 'login' ? 'Login' : 'Sign Up'}</button>
            </>
          ) : null}

          {authMode === 'request' ? (
            <>
              <input
                type="email"
                placeholder="Account Email"
                className="input-field"
                required
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
              />
              <input
                type="text"
                placeholder="What was the first school you studied?"
                className="input-field"
                required
                value={recoveryFirstSchool}
                onChange={(e) => setRecoveryFirstSchool(e.target.value)}
              />
              <input
                type="text"
                placeholder="What is your best friend name?"
                className="input-field"
                required
                value={recoveryBestFriendName}
                onChange={(e) => setRecoveryBestFriendName(e.target.value)}
              />

              {error ? <p className="text-red-500 text-sm text-center">{error}</p> : null}
              {message ? <p className="text-emerald-600 text-sm text-center">{message}</p> : null}

              <button type="submit" className="btn-primary w-full py-4">Verify Answers</button>
              <button type="button" onClick={backToLogin} className="w-full text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors">
                Back to login
              </button>
            </>
          ) : null}

          {authMode === 'reset' ? (
            <>
              <input
                type="email"
                placeholder="Account Email"
                className="input-field"
                required
                value={recoveryEmail}
                readOnly
              />
              <input
                type="text"
                placeholder="What was the first school you studied?"
                className="input-field"
                required
                value={recoveryFirstSchool}
                onChange={(e) => setRecoveryFirstSchool(e.target.value)}
              />
              <input
                type="text"
                placeholder="What is your best friend name?"
                className="input-field"
                required
                value={recoveryBestFriendName}
                onChange={(e) => setRecoveryBestFriendName(e.target.value)}
              />
              <input
                type="password"
                placeholder="New Password"
                className="input-field"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                className="input-field"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
              />

              {error ? <p className="text-red-500 text-sm text-center">{error}</p> : null}
              {message ? <p className="text-emerald-600 text-sm text-center">{message}</p> : null}

              <button type="submit" className="btn-primary w-full py-4">Update password</button>
              <button type="button" onClick={backToLogin} className="w-full text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors">
                Cancel
              </button>
            </>
          ) : null}
        </form>

        <div className="text-center text-sm text-slate-500">
          {authMode === 'credentials' ? (
            type === 'login' ? (
              <p>Don&apos;t have an account? <button onClick={onSwitch} className="text-violet-600 font-semibold">Sign up</button></p>
            ) : (
              <p>Already have an account? <button onClick={onSwitch} className="text-violet-600 font-semibold">Login</button></p>
            )
          ) : null}
        </div>
      </div>
    </motion.div>
  );
};

const AdminLoginPage = ({ onAuth }) => {
  const ADMIN_USERNAME = 'admin@gmail.com';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (email.trim().toLowerCase() !== ADMIN_USERNAME) {
      setError(`Invalid admin username. Use ${ADMIN_USERNAME}`);
      return;
    }

    const result = await requestJson('/api/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (result.ok && result.data?.user) {
      onAuth(result.data.user);
      return;
    }

    setError(result.error || 'Invalid admin password');
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center py-12">
      <div className="glass-card w-full max-w-md p-10 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold font-display">🔒 Admin Access</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Enter Admin Username"
            className="input-field"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Enter Admin Password"
            className="input-field"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error ? <p className="text-red-500 text-sm text-center">{error}</p> : null}
          <button type="submit" className="btn-primary w-full py-4">Login</button>
        </form>
      </div>
    </motion.div>
  );
};

const TemplatesPage = ({ selectedTemplateId, onSelect, templateChoices }) => (
  <div className="space-y-12">
    <div className="text-center space-y-4">
      <h2 className="text-4xl font-bold font-display">Choose Your Portfolio Template</h2>
      <p className="text-slate-600">Switch between templates anytime. Your data stays intact.</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
      {templateChoices.map((template) => (
        <motion.div
          key={String(template.id)}
          whileHover={{ y: -8 }}
          className={`glass-card overflow-hidden border-2 ${String(selectedTemplateId) === String(template.id) ? 'border-violet-500 ring-4 ring-violet-500/10' : 'border-transparent'}`}
        >
          <div className="relative aspect-video overflow-hidden bg-slate-100">
            <img
              src={template.preview_url || '/template-previews/template1.svg'}
              alt={template.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 space-y-3">
            <h3 className="text-xl font-bold">{template.name}</h3>
            <p className="text-slate-500 text-sm">{template.description}</p>
            {template.custom_html ? (
              <p className="text-xs text-violet-600 font-medium">Custom HTML/CSS</p>
            ) : null}
            <button onClick={() => onSelect(template)} className="btn-primary w-full py-3">
              {String(selectedTemplateId) === String(template.id) ? 'Selected' : 'Use Template'}
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

const SectionButton = ({ icon: Icon, active, title, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 w-full p-3 md:p-4 rounded-2xl transition-all font-semibold ${active ? 'bg-violet-100 text-violet-700' : 'bg-slate-50 hover:bg-slate-100'}`}
  >
    <Icon size={20} className="text-violet-600" /> {title}
  </button>
);

const EditorPage = ({ content, setContent, template, onSave, onExport }) => {
  const [activeSection, setActiveSection] = useState('personal');
  const [isSaving, setIsSaving] = useState(false);

  const setPersonal = (field, value) => {
    setContent((previous) => ({
      ...previous,
      personalInfo: { ...previous.personalInfo, [field]: value },
    }));
  };

  const updateArrayEntry = (section, index, field, value) => {
    setContent((previous) => {
      const updated = replaceAtIndex(previous[section], index, {
        ...previous[section][index],
        [field]: value,
      });
      return { ...previous, [section]: updated };
    });
  };

  const addArrayEntry = (section, emptyItem) => {
    setContent((previous) => ({ ...previous, [section]: addItem(previous[section], () => emptyItem) }));
  };

  const removeArrayEntry = (section, index) => {
    setContent((previous) => ({ ...previous, [section]: removeAtIndex(previous[section], index) }));
  };

  const updateSkill = (index, value) => {
    setContent((previous) => ({ ...previous, skills: replaceAtIndex(previous.skills, index, value) }));
  };

  const handleProfileImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setPersonal('profileImage', result);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleCertificateMediaUpload = (event, index) => {
    const file = event.target.files?.[0];
    const isImage = file?.type?.startsWith('image/');
    const isPdf = file?.type === 'application/pdf';
    if (!file || (!isImage && !isPdf)) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setContent((previous) => {
        const current = previous.certificates[index] || {};
        const updated = replaceAtIndex(previous.certificates, index, {
          ...current,
          mediaUrl: result,
          mediaType: file.type || '',
          mediaName: file.name || '',
          mediaSize: Number.isFinite(file.size) ? file.size : 0,
        });
        return { ...previous, certificates: updated };
      });
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const saveNow = async () => {
    setIsSaving(true);
    await onSave();
    setTimeout(() => setIsSaving(false), 900);
  };

  const sectionButtons = [
    { id: 'personal', title: 'Personal Information', icon: UserIcon },
    { id: 'skills', title: 'Skills', icon: Settings },
    { id: 'education', title: 'Education', icon: GraduationCap },
    { id: 'projects', title: 'Projects', icon: Briefcase },
    { id: 'achievements', title: 'Achievements', icon: Award },
    { id: 'certificates', title: 'Certificates', icon: Award },
    { id: 'social', title: 'Social Links', icon: LinkIcon },
    { id: 'style', title: 'Styles', icon: Layout },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 min-h-[72vh]">
      <div className="glass-card p-6 md:p-8 overflow-y-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl font-bold font-display">Portfolio Editor</h2>
          <div className="flex gap-2">
            <button onClick={onExport} className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center gap-2">
              <Download size={16} /> Export HTML
            </button>
            <button
              onClick={saveNow}
              disabled={isSaving}
              className={`flex items-center gap-2 px-5 py-2 rounded-full font-semibold transition-all ${isSaving ? 'bg-emerald-500 text-white' : 'bg-violet-600 text-white hover:bg-violet-700'}`}
            >
              {isSaving ? <><CheckCircle2 size={18} /> Saved</> : 'Save Changes'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sectionButtons.map((section) => (
            <SectionButton
              key={section.id}
              icon={section.icon}
              title={section.title}
              active={activeSection === section.id}
              onClick={() => setActiveSection(section.id)}
            />
          ))}
        </div>

        {activeSection === 'personal' ? (
          <div className="space-y-3">
            <input className="input-field" placeholder="Full Name" value={content.personalInfo.fullName} onChange={(e) => setPersonal('fullName', e.target.value)} />
            <input className="input-field" placeholder="Role / Title" value={content.personalInfo.role} onChange={(e) => setPersonal('role', e.target.value)} />
            <textarea className="input-field h-28" placeholder="About you" value={content.personalInfo.about} onChange={(e) => setPersonal('about', e.target.value)} />

            <input className="input-field" placeholder="Email" type="email" value={content.personalInfo.email || ''} onChange={(e) => setPersonal('email', e.target.value)} />
            <input 
              className="input-field" 
              placeholder="Phone Number (10 digits)" 
              type="tel" 
              value={content.personalInfo.phone || ''} 
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '');
                if (value.length <= 10) {
                  setPersonal('phone', value);
                }
              }}
              maxLength={10}
              pattern="[0-9]{10}"
            />
            {content.personalInfo.phone && content.personalInfo.phone.length !== 10 && (
              <p className="text-xs text-red-500 mt-1">Phone number must be exactly 10 digits</p>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600 block">Profile Image Upload</label>
              <input
                type="file"
                accept="image/*"
                className="input-field"
                onChange={handleProfileImageUpload}
              />
              <p className="text-xs text-slate-500">Choose JPG, PNG, or WEBP from your device</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600 block">Or Profile Image URL</label>
              <input className="input-field" placeholder="https://example.com/your-photo.jpg" value={content.personalInfo.profileImage} onChange={(e) => setPersonal('profileImage', e.target.value)} />
              <p className="text-xs text-slate-500">Paste a direct image link if needed</p>
            </div>

            {content.personalInfo.profileImage ? (
              <div className="rounded-2xl border border-slate-200 p-3 bg-slate-50/60 space-y-3">
                <p className="text-sm font-semibold text-slate-700">Profile Preview</p>
                <img
                  src={content.personalInfo.profileImage}
                  alt="Profile preview"
                  className="w-24 h-24 rounded-xl object-cover border border-slate-200"
                />
                <button
                  type="button"
                  onClick={() => setPersonal('profileImage', '')}
                  className="text-sm text-red-600 font-semibold"
                >
                  Remove Profile Image
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {activeSection === 'skills' ? (
          <div className="space-y-3">
            {content.skills.map((skill, index) => (
              <div key={`skill-${index}`} className="flex items-center gap-2">
                <input className="input-field" placeholder="Skill" value={skill} onChange={(e) => updateSkill(index, e.target.value)} />
                <button onClick={() => setContent((previous) => ({ ...previous, skills: removeAtIndex(previous.skills, index) }))} className="p-3 text-red-500 hover:bg-red-50 rounded-xl">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            <button onClick={() => setContent((previous) => ({ ...previous, skills: addItem(previous.skills, () => '') }))} className="text-violet-600 font-semibold flex items-center gap-2">
              <Plus size={18} /> Add Skill
            </button>
          </div>
        ) : null}

        {activeSection === 'education' ? (
          <div className="space-y-3">
            {content.education.map((education, index) => (
              <div key={`edu-${index}`} className="p-4 rounded-2xl border border-slate-100 space-y-3">
                <input className="input-field" placeholder="Institution" value={education.school} onChange={(e) => updateArrayEntry('education', index, 'school', e.target.value)} />
                <input className="input-field" placeholder="Degree" value={education.degree} onChange={(e) => updateArrayEntry('education', index, 'degree', e.target.value)} />
                <input className="input-field" placeholder="Year" value={education.year} onChange={(e) => updateArrayEntry('education', index, 'year', e.target.value)} />
                <button onClick={() => removeArrayEntry('education', index)} className="text-red-500 text-sm flex items-center gap-1"><Trash2 size={16} /> Delete</button>
              </div>
            ))}
            <button onClick={() => addArrayEntry('education', { school: '', degree: '', year: '' })} className="text-violet-600 font-semibold flex items-center gap-2"><Plus size={18} /> Add Education</button>
          </div>
        ) : null}

        {activeSection === 'projects' ? (
          <div className="space-y-3">
            {content.projects.map((project, index) => (
              <div key={`project-${index}`} className="p-4 rounded-2xl border border-slate-100 space-y-3">
                <input className="input-field" placeholder="Project Title" value={project.title} onChange={(e) => updateArrayEntry('projects', index, 'title', e.target.value)} />
                <textarea className="input-field h-24" placeholder="Project Description" value={project.description} onChange={(e) => updateArrayEntry('projects', index, 'description', e.target.value)} />
                <input className="input-field" placeholder="Project URL" value={project.link} onChange={(e) => updateArrayEntry('projects', index, 'link', e.target.value)} />
                <button onClick={() => removeArrayEntry('projects', index)} className="text-red-500 text-sm flex items-center gap-1"><Trash2 size={16} /> Delete</button>
              </div>
            ))}
            <button onClick={() => addArrayEntry('projects', { title: '', description: '', link: '' })} className="text-violet-600 font-semibold flex items-center gap-2"><Plus size={18} /> Add Project</button>
          </div>
        ) : null}

        {activeSection === 'achievements' ? (
          <div className="space-y-3">
            {(content.achievements || []).map((achievement, index) => (
              <div key={`achievement-${index}`} className="p-4 rounded-2xl border border-slate-100 space-y-3">
                <input
                  className="input-field"
                  placeholder="Value (e.g. 50+)"
                  value={achievement.value || ''}
                  onChange={(e) => updateArrayEntry('achievements', index, 'value', e.target.value)}
                />
                <input
                  className="input-field"
                  placeholder="Label (e.g. Awards Won)"
                  value={achievement.label || ''}
                  onChange={(e) => updateArrayEntry('achievements', index, 'label', e.target.value)}
                />
                <button onClick={() => removeArrayEntry('achievements', index)} className="text-red-500 text-sm flex items-center gap-1"><Trash2 size={16} /> Delete</button>
              </div>
            ))}
            <button
              onClick={() => setContent((previous) => ({
                ...previous,
                achievements: addItem(previous.achievements || [], () => ({ value: '', label: '' })),
              }))}
              className="text-violet-600 font-semibold flex items-center gap-2"
            ><Plus size={18} /> Add Achievement</button>
          </div>
        ) : null}

        {activeSection === 'certificates' ? (
          <div className="space-y-3">
            {content.certificates.map((certificate, index) => (
              <div key={`certificate-${index}`} className="p-4 rounded-2xl border border-slate-100 space-y-3">
                <input className="input-field" placeholder="Certificate Name" value={certificate.name} onChange={(e) => updateArrayEntry('certificates', index, 'name', e.target.value)} />
                <input className="input-field" placeholder="Issuer" value={certificate.issuer} onChange={(e) => updateArrayEntry('certificates', index, 'issuer', e.target.value)} />
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Certificate Media</label>
                  <input type="file" accept="image/*,application/pdf" onChange={(e) => handleCertificateMediaUpload(e, index)} className="input-field" />
                  {certificate.mediaUrl && (
                    <div className="relative w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                      {(certificate.mediaType?.startsWith('image/') || certificate.mediaUrl.startsWith('data:image/')) ? (
                        <img src={certificate.mediaUrl} alt="" className="w-full h-32 object-cover" />
                      ) : (
                        <div className="p-4 pr-24 text-sm text-slate-700">
                          <div className="font-semibold">PDF uploaded</div>
                          <div className="truncate">{certificate.mediaName || 'certificate.pdf'}</div>
                          <a href={certificate.mediaUrl} target="_blank" rel="noreferrer" className="text-violet-600 font-semibold">Open PDF</a>
                        </div>
                      )}
                      <button
                        onClick={() => setContent((previous) => {
                          const current = previous.certificates[index] || {};
                          const updated = replaceAtIndex(previous.certificates, index, {
                            ...current,
                            mediaUrl: '',
                            mediaType: '',
                            mediaName: '',
                            mediaSize: 0,
                          });
                          return { ...previous, certificates: updated };
                        })}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded px-2 py-1 text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <input className="input-field" placeholder="Certificate Link (URL)" value={certificate.certificateLink || ''} onChange={(e) => updateArrayEntry('certificates', index, 'certificateLink', e.target.value)} />
                
                <button onClick={() => removeArrayEntry('certificates', index)} className="text-red-500 text-sm flex items-center gap-1"><Trash2 size={16} /> Delete</button>
              </div>
            ))}
            <button onClick={() => addArrayEntry('certificates', { name: '', issuer: '', certificateLink: '', mediaUrl: '', mediaType: '', mediaName: '', mediaSize: 0 })} className="text-violet-600 font-semibold flex items-center gap-2"><Plus size={18} /> Add Certificate</button>
          </div>
        ) : null}

        {activeSection === 'social' ? (
          <div className="space-y-3">
            {content.socialLinks.map((link, index) => (
              <div key={`social-${index}`} className="p-4 rounded-2xl border border-slate-100 space-y-3">
                <input className="input-field" placeholder="Label (LinkedIn/GitHub)" value={link.label} onChange={(e) => updateArrayEntry('socialLinks', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="URL" value={link.url} onChange={(e) => updateArrayEntry('socialLinks', index, 'url', e.target.value)} />
                <button onClick={() => removeArrayEntry('socialLinks', index)} className="text-red-500 text-sm flex items-center gap-1"><Trash2 size={16} /> Delete</button>
              </div>
            ))}
            <button onClick={() => addArrayEntry('socialLinks', { label: '', url: '' })} className="text-violet-600 font-semibold flex items-center gap-2"><Plus size={18} /> Add Social Link</button>
          </div>
        ) : null}

        {activeSection === 'style' ? (
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 block">Primary Color</label>
            <input
              type="color"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white"
              value={content.theme.primaryColor}
              onChange={(e) => setContent((previous) => ({ ...previous, theme: { ...previous.theme, primaryColor: e.target.value } }))}
            />
            <label className="text-sm font-semibold text-slate-600 block mt-4">Font</label>
            <select
              className="input-field"
              value={content.theme.fontFamily}
              onChange={(e) => setContent((previous) => ({ ...previous, theme: { ...previous.theme, fontFamily: e.target.value } }))}
            >
              <option value="Inter">Inter</option>
              <option value="Outfit">Outfit</option>
              <option value="Georgia">Georgia</option>
            </select>
          </div>
        ) : null}
      </div>

      <div className="glass-card p-0 overflow-hidden flex flex-col min-h-[640px]">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">Template: {template?.name || 'Template1'}</span>
          <span className="text-sm text-slate-500">Live Preview</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-white">
          <PortfolioPreview
            content={content}
            templateId={template?.id}
            template={template}
            color={content.theme.primaryColor}
            fontFamily={content.theme.fontFamily}
          />
        </div>
      </div>
    </div>
  );
};

const MediaUploadPage = ({ content, setContent, onContinue }) => {
  const [files, setFiles] = useState([]);

  const formatSize = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) {
      return 'Unknown size';
    }
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const certificateFiles = (content.certificates || [])
    .map((certificate, index) => {
      if (!certificate?.mediaUrl) {
        return null;
      }
      const mediaType = certificate.mediaType || (certificate.mediaUrl.startsWith('data:application/pdf') ? 'application/pdf' : 'image/*');
      const isImage = mediaType.startsWith('image/') || certificate.mediaUrl.startsWith('data:image/');
      const isPdf = mediaType === 'application/pdf' || certificate.mediaUrl.startsWith('data:application/pdf');
      return {
        id: `certificate-${index}`,
        source: 'certificate',
        certificateIndex: index,
        name: certificate.mediaName || certificate.name || (isPdf ? 'certificate.pdf' : 'certificate-image'),
        size: formatSize(certificate.mediaSize),
        type: isImage ? 'image' : (isPdf ? 'pdf' : 'doc'),
      };
    })
    .filter(Boolean);

  const allFiles = [...certificateFiles, ...files];

  const handleUpload = (event) => {
    const selectedFiles = Array.from(event.target.files || []).map((file, index) => ({
      id: `${file.name}-${Date.now()}-${index}`,
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      type: file.type.includes('image') ? 'image' : (file.type === 'application/pdf' ? 'pdf' : 'doc'),
    }));
    setFiles((previous) => [...previous, ...selectedFiles]);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <h2 className="text-3xl font-bold font-display flex items-center gap-3"><ImageIcon className="text-violet-600" /> Media & Documents</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="glass-card p-8 space-y-6 lg:col-span-1">
          <h3 className="text-xl font-bold">Upload New</h3>
          <div className="relative group">
            <input type="file" multiple onChange={handleUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
            <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl group-hover:border-violet-400 group-hover:bg-violet-50/30 transition-all text-center">
              <Plus className="mx-auto text-slate-400 group-hover:text-violet-500 mb-2" size={30} />
              <p className="text-sm text-slate-500">Click or drag files to upload</p>
            </div>
          </div>
          <button onClick={onContinue} className="btn-primary w-full py-4">Continue to Publish</button>
        </div>

        <div className="glass-card p-8 lg:col-span-2 min-h-[360px]">
          <h3 className="text-xl font-bold mb-6">Your Files ({allFiles.length})</h3>
          {!allFiles.length ? (
            <div className="text-slate-400 h-48 flex flex-col items-center justify-center gap-2">
              <FileText size={42} />
              <p>No files uploaded yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allFiles.map((file) => (
                <div key={file.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${file.type === 'image' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                      {file.type === 'image' ? <ImageIcon size={18} /> : <FileText size={18} />}
                    </div>
                    <div>
                      <p className="font-bold text-sm truncate max-w-[160px]">{file.name}</p>
                      <p className="text-xs text-slate-500">{file.size}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (file.source === 'certificate') {
                        setContent((previous) => {
                          const current = previous.certificates[file.certificateIndex] || {};
                          const updated = replaceAtIndex(previous.certificates, file.certificateIndex, {
                            ...current,
                            mediaUrl: '',
                            mediaType: '',
                            mediaName: '',
                            mediaSize: 0,
                          });
                          return { ...previous, certificates: updated };
                        });
                        return;
                      }

                      setFiles((previous) => previous.filter((item) => item.id !== file.id));
                    }}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const PublishPage = ({ onPublish, onDownload }) => {
  const [published, setPublished] = useState(false);
  const [publicUrl, setPublicUrl] = useState('');
  const [error, setError] = useState('');

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-8 py-8 md:py-12">
      <div className="space-y-3">
        <h2 className="text-4xl font-bold font-display">🚀 Publish Your Portfolio</h2>
        <p className="text-slate-600">Generate a shareable URL and download a standalone HTML file.</p>
      </div>

      <div className="glass-card max-w-xl mx-auto p-8 md:p-12">
        {!published ? (
          <button
            onClick={async () => {
              setError('');
              const result = await onPublish();
              if (!result?.ok) {
                setError(result?.error || 'Failed to publish portfolio.');
                return;
              }

              setPublicUrl(result.publicUrl || '');
              setPublished(true);
            }}
            className="btn-primary px-12 py-4 text-lg"
          >
            Generate Portfolio Link
          </button>
        ) : (
          <div className="space-y-6">
            <div className="p-4 bg-emerald-50 text-emerald-700 rounded-2xl font-medium border border-emerald-100">Portfolio Published Successfully</div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-sm font-mono break-all">{publicUrl}</div>
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => {
                  if (publicUrl) {
                    navigator.clipboard?.writeText(publicUrl);
                  }
                }}
                className="px-5 py-3 rounded-full border border-slate-300 bg-white hover:bg-slate-50 inline-flex items-center gap-2"
              >
                <Copy size={16} /> Copy Link
              </button>
              <button
                onClick={() => {
                  if (publicUrl) {
                    window.open(publicUrl, '_blank', 'noopener,noreferrer');
                  }
                }}
                className="px-5 py-3 rounded-full bg-violet-600 text-white hover:bg-violet-700 inline-flex items-center gap-2"
              >
                <ExternalLink size={16} /> Open Published Site
              </button>
              <button onClick={onDownload} className="px-5 py-3 rounded-full bg-slate-900 text-white hover:bg-black inline-flex items-center gap-2">
                <Download size={16} /> Download HTML
              </button>
            </div>
          </div>
        )}
        {error ? <p className="text-red-500 text-sm mt-4">{error}</p> : null}
      </div>
    </motion.div>
  );
};

const Dashboard = ({ setActiveTab }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-12">
    <div className="text-center space-y-4">
      <h2 className="text-4xl font-bold font-display">Welcome to Your Dashboard</h2>
      <p className="text-slate-600">Manage your portfolio, templates, and media from one place.</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[
        { id: 'templates', title: 'Templates', icon: Layout, color: 'bg-blue-500', desc: 'Choose a new look' },
        { id: 'editor', title: 'Editor', icon: FileText, color: 'bg-violet-500', desc: 'Update your info' },
        { id: 'media', title: 'Media Upload', icon: ImageIcon, color: 'bg-pink-500', desc: 'Manage your assets' },
        { id: 'publish', title: 'Publish', icon: Send, color: 'bg-emerald-500', desc: 'Go live now' },
      ].map((item) => (
        <motion.div
          key={item.id}
          whileHover={{ y: -5 }}
          onClick={() => setActiveTab(item.id)}
          className="glass-card p-8 cursor-pointer hover:shadow-2xl transition-all border-b-4 border-b-transparent hover:border-b-violet-500"
        >
          <div className={`w-14 h-14 ${item.color} text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg`}><item.icon size={28} /></div>
          <h3 className="text-xl font-bold mb-2">{item.title}</h3>
          <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
          <div className="mt-6 flex items-center text-violet-600 font-semibold text-sm">Open Section <ChevronRight size={16} /></div>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

const AdminTemplatesPage = () => {
  const [templates, setTemplates] = useState([]);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newHtml, setNewHtml] = useState('');
  const [newCss, setNewCss] = useState('');
  const [error, setError] = useState('');

  const fetchTemplates = async () => {
    const result = await requestJson('/api/admin/templates');
    if (result.ok && Array.isArray(result.data)) {
      setTemplates(result.data.map(normalizeApiTemplate));
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleAdd = async () => {
    if (!newName.trim() || !newHtml.trim()) {
      setError('Template name and HTML body are required.');
      return;
    }
    setError('');

    const result = await requestJson('/api/admin/templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newName.trim(),
        preview_url: newUrl.trim(),
        custom_html: newHtml,
        custom_css: newCss,
      }),
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setNewName('');
    setNewUrl('');
    setNewHtml('');
    setNewCss('');
    fetchTemplates();
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold font-display">Manage Templates</h2>
      <p className="text-slate-600 text-sm max-w-3xl">
        Add a template with HTML (body markup or a full document) and optional CSS. Use placeholders such as{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{fullName}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{role}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{about}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{profileImage}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{primaryColor}}'}</code>, and blocks{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{skillsHtml}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{projectsHtml}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{educationHtml}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{achievementsHtml}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{certificatesHtml}}'}</code>,{' '}
        <code className="text-violet-700 bg-violet-50 px-1 rounded">{'{{socialHtml}}'}</code>.
      </p>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input className="input-field" placeholder="Template name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <input
            className="input-field"
            placeholder="Preview image URL (optional)"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-600 block mb-2">HTML</label>
          <textarea
            className="input-field font-mono text-sm min-h-[180px]"
            placeholder="<main><h1>{{fullName}}</h1><p>{{role}}</p>...</main>"
            value={newHtml}
            onChange={(e) => setNewHtml(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-600 block mb-2">CSS (optional)</label>
          <textarea
            className="input-field font-mono text-sm min-h-[120px]"
            placeholder={'body { font-family: system-ui; color: {{primaryColor}}; }'}
            value={newCss}
            onChange={(e) => setNewCss(e.target.value)}
          />
        </div>
        <button type="button" onClick={handleAdd} className="btn-primary">
          Add template
        </button>
      </div>
      {error ? <p className="text-red-500 text-sm">{error}</p> : null}

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              <th className="p-6 font-bold">Template name</th>
              <th className="p-6 font-bold">Type</th>
              <th className="p-6 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {templates.map((template) => (
              <tr key={String(template.id)} className="border-b border-slate-50">
                <td className="p-6">{template.name}</td>
                <td className="p-6 text-sm text-slate-600">
                  {template.custom_html ? 'HTML/CSS' : 'Preview link only'}
                </td>
                <td className="p-6">
                  <button
                    type="button"
                    onClick={async () => {
                      await requestJson(`/api/admin/templates/${encodeURIComponent(String(template.id))}`, {
                        method: 'DELETE',
                      });
                      fetchTemplates();
                    }}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    const result = await requestJson('/api/admin/users');
    if (result.ok && Array.isArray(result.data)) {
      setUsers(result.data);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold font-display">User Management</h2>
      <div className="glass-card overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              <th className="p-6 font-bold">User Email</th>
              <th className="p-6 font-bold">Status</th>
              <th className="p-6 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((currentUser) => (
              <tr key={currentUser.id} className="border-b border-slate-50">
                <td className="p-6">{currentUser.email}</td>
                <td className="p-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${currentUser.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                    {currentUser.status}
                  </span>
                </td>
                <td className="p-6">
                  <button
                    onClick={async () => {
                      await requestJson(`/api/admin/users/${currentUser.id}/toggle-status`, { method: 'POST' });
                      fetchUsers();
                    }}
                    className={`px-4 py-2 text-white rounded-lg ${currentUser.status === 'active' ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
                  >
                    {currentUser.status === 'active' ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('landing');
  const [authType, setAuthType] = useState('login');
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATE_OPTIONS[0]);
  const [dynamicTemplates, setDynamicTemplates] = useState([]);
  const [content, setContent] = useState(createDefaultPortfolioContent());
  const [statusMessage, setStatusMessage] = useState('');

  const apiTemplatesForPicker = dynamicTemplates.filter((t) => String(t.custom_html || '').trim());
  const templateChoices = [...TEMPLATE_OPTIONS, ...apiTemplatesForPicker];

  const handleAuth = (loggedInUser) => {
    setUser(loggedInUser);
    setActiveTab(loggedInUser.role === 'admin' ? 'admin-templates' : 'dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setContent(createDefaultPortfolioContent());
    setSelectedTemplate(TEMPLATE_OPTIONS[0]);
    setDynamicTemplates([]);
    setStatusMessage('');
    setActiveTab('landing');
  };

  const savePortfolio = async () => {
    if (!user || user.role === 'admin') {
      return { ok: false, error: 'Only logged-in users can save portfolios.' };
    }

    const result = await requestJson('/api/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: user.id,
        templateId: selectedTemplate.id,
        content,
      }),
    });

    setStatusMessage(result.ok ? 'Portfolio saved successfully.' : result.error || 'Failed to save portfolio.');
    return result;
  };

  const publishPortfolio = async () => {
    const saveResult = await savePortfolio();
    if (!saveResult?.ok) {
      return { ok: false, error: saveResult?.error || 'Please save portfolio data first.' };
    }

    const result = await requestJson('/api/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user?.id }),
    });

    if (!result.ok) {
      setStatusMessage(result.error || 'Failed to publish portfolio.');
      return { ok: false, error: result.error || 'Failed to publish portfolio.' };
    }

    setStatusMessage('Portfolio published successfully.');
    return { ok: true, publicUrl: result.data?.publicUrl };
  };

  useEffect(() => {
    if (!statusMessage) {
      return;
    }
    const timer = setTimeout(() => setStatusMessage(''), 2000);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    if (!user || user.role === 'admin') {
      return;
    }

    let isMounted = true;

    const loadPortfolioAndTemplates = async () => {
      const [portfolioRes, templatesRes] = await Promise.all([
        requestJson(`/api/portfolio/${user.id}`),
        requestJson('/api/templates'),
      ]);

      if (!isMounted) {
        return;
      }

      let dyn = [];
      if (templatesRes.ok && Array.isArray(templatesRes.data)) {
        dyn = templatesRes.data
          .map(normalizeApiTemplate)
          .filter((t) => String(t.custom_html || '').trim());
        setDynamicTemplates(dyn);
      }

      if (portfolioRes.ok && portfolioRes.data) {
        setContent(normalizePortfolioContent(portfolioRes.data.content));
        setSelectedTemplate(getTemplateById(portfolioRes.data.template_id, dyn));
      }
    };

    loadPortfolioAndTemplates();

    return () => {
      isMounted = false;
    };
  }, [user]);

  return (
    <div className="min-h-screen portify-gradient flex flex-col">
      <Navbar user={user} onLogout={handleLogout} activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 container mx-auto px-4 md:px-8 py-8 md:py-12">
        {statusMessage ? <p className="mb-4 text-sm text-violet-700 font-medium">{statusMessage}</p> : null}

        <AnimatePresence mode="wait">
          {activeTab === 'landing' ? <LandingPage key="landing" onStart={() => setActiveTab('login')} /> : null}
          {activeTab === 'dashboard' ? <Dashboard key="dashboard" setActiveTab={setActiveTab} /> : null}
          {activeTab === 'login' ? (
            <AuthPage
              key="login"
              type={authType}
              onAuth={handleAuth}
              onSwitch={() => setAuthType((previous) => (previous === 'login' ? 'signup' : 'login'))}
            />
          ) : null}
          {activeTab === 'admin-login' ? <AdminLoginPage key="admin-login" onAuth={handleAuth} /> : null}
          {activeTab === 'templates' ? (
            <TemplatesPage
              key="templates"
              templateChoices={templateChoices}
              selectedTemplateId={selectedTemplate.id}
              onSelect={(template) => {
                setSelectedTemplate(template);
                setContent((previous) => ({
                  ...previous,
                  theme: {
                    ...previous.theme,
                    primaryColor: DEFAULT_TEMPLATE_COLORS[template.id] || previous.theme.primaryColor,
                  },
                }));
                setActiveTab('editor');
              }}
            />
          ) : null}
          {activeTab === 'editor' ? (
            <EditorPage
              key="editor"
              content={content}
              setContent={setContent}
              template={selectedTemplate}
              onSave={savePortfolio}
              onExport={() => downloadPortfolioHtml(content, selectedTemplate)}
            />
          ) : null}
          {activeTab === 'media' ? <MediaUploadPage key="media" content={content} setContent={setContent} onContinue={() => setActiveTab('publish')} /> : null}
          {activeTab === 'publish' ? (
            <PublishPage
              key="publish"
              onPublish={publishPortfolio}
              onDownload={() => downloadPortfolioHtml(content, selectedTemplate)}
            />
          ) : null}
          {activeTab === 'admin-templates' ? <AdminTemplatesPage key="admin-templates" /> : null}
          {activeTab === 'admin-users' ? <AdminUsersPage key="admin-users" /> : null}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
