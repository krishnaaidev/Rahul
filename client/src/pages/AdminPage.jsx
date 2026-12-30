import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  LogOut,
  MessageSquare,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Trash2,
} from 'lucide-react';
import { auth } from '../firebase';
import { portfolioData as defaultPortfolioData } from '../data/portfolioData';
import {
  deleteContactMessage,
  fetchContactMessages,
  fetchPortfolioData,
  savePortfolioData,
} from '../services/portfolioService';

const TABS = [
  { id: 'profile', label: 'Profile & About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Experience & Education' },
  { id: 'socials', label: 'Socials' },
  { id: 'messages', label: 'Messages' },
];

const ADMIN_EMAIL = 'rahul.kumarraj02005@gmail.com';

export default function AdminPage({ onBack, onDataUpdated, theme, toggleTheme }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState('profile');
  const [draft, setDraft] = useState(defaultPortfolioData);
  const [messages, setMessages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'idle', text: '' });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await fetchPortfolioData();
      setDraft(data);
      try {
        const msgs = await fetchContactMessages();
        setMessages(msgs);
      } catch (err) {
        console.warn('Could not fetch messages:', err.message);
      }
    })();
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAuthError(err.message || 'Sign-in failed. Check your email and password.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback({ type: 'idle', text: '' });
    try {
      await savePortfolioData(draft);
      if (onDataUpdated) onDataUpdated(draft);
      setFeedback({
        type: 'success',
        text: 'Portfolio data saved to Firebase Firestore (portfolio/main)!',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: `Failed to save: ${err.message}`,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setDraft(defaultPortfolioData);
    setFeedback({
      type: 'success',
      text: 'Loaded default data into editor. Click "Save to Firebase" to persist.',
    });
  };

  const handleDeleteMessage = async (id) => {
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setFeedback({ type: 'error', text: `Failed to delete message: ${err.message}` });
    }
  };

  if (authLoading) {
    return (
      <div className="admin-shell">
        <div className="container admin-center">
          <p style={{ color: 'var(--text-muted)' }}>Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-shell">
        <div className="bg-glow" aria-hidden="true" />
        <div className="container admin-center">
          <div className="card admin-login-card">
            <div className="admin-login-header">
              <div className="status-pill" style={{ marginBottom: '0.75rem' }}>
                <Shield size={14} />
                Firebase Admin
              </div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Sign in to Edit Portfolio</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: '0.35rem' }}>
                Sign in with your Firebase Authentication email &amp; password for project{' '}
                <code>portfolio-641c4</code>.
              </p>
            </div>

            <form onSubmit={handleLogin} className="contact-form">
              <div className="field">
                <label htmlFor="admin-email">Admin Email</label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  readOnly
                  value={email}
                />
              </div>

              <div className="field">
                <label htmlFor="admin-password">Password</label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {authError && <div className="form-feedback error">{authError}</div>}

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  Sign In
                </button>
                <button type="button" className="btn btn-secondary" onClick={onBack}>
                  <ArrowLeft size={16} />
                  Back
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <div className="bg-glow" aria-hidden="true" />

      <header className="navbar">
        <div className="container nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onBack} style={{ padding: '0.5rem 0.9rem' }}>
              <ArrowLeft size={16} />
              Portfolio
            </button>
            <span className="brand" style={{ fontSize: '1.05rem' }}>
              Admin<span className="brand-dot">.</span>
            </span>
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetDefaults}
              title="Load default template data"
              style={{ padding: '0.5rem 0.9rem', fontSize: '0.86rem' }}
            >
              <RotateCcw size={15} />
              Reset
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
              style={{ padding: '0.5rem 1rem', fontSize: '0.88rem' }}
            >
              <Save size={15} />
              {saving ? 'Saving...' : 'Save to Firebase'}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
        <div className="admin-header-bar">
          <div>
            <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
              Portfolio Content Manager
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Signed in as <strong>{user.email}</strong> • Connected to Firebase project{' '}
              <code>portfolio-641c4</code>
            </p>
          </div>
        </div>

        {feedback.type !== 'idle' && (
          <div
            className={`form-feedback ${feedback.type}`}
            style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            {feedback.type === 'success' && <CheckCircle2 size={17} />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="admin-tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.id === 'messages' && messages.length > 0 ? ` (${messages.length})` : ''}
            </button>
          ))}
        </div>

        {/* Profile & About */}
        {activeTab === 'profile' && (
          <div className="card admin-panel">
            <h2 className="admin-panel-title">Hero &amp; About</h2>
            <div className="form-row">
              <div className="field">
                <label>Full Name</label>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Short Name / Logo</label>
                <input
                  value={draft.shortName}
                  onChange={(e) => setDraft({ ...draft, shortName: e.target.value })}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label>Role / Headline</label>
                <input
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Status Badge</label>
                <input
                  value={draft.badge}
                  onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label>Hero Bio</label>
              <textarea
                rows={3}
                value={draft.heroBio}
                onChange={(e) => setDraft({ ...draft, heroBio: e.target.value })}
              />
            </div>

            <div className="field">
              <label>About Paragraphs (one per line)</label>
              <textarea
                rows={5}
                value={(draft.about?.paragraphs || []).join('\n\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    about: {
                      ...draft.about,
                      paragraphs: e.target.value
                        .split(/\n\s*\n/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
            </div>
          </div>
        )}

        {/* Skills */}
        {activeTab === 'skills' && (
          <div className="admin-stack">
            {(draft.skills || []).map((group, idx) => (
              <div className="card admin-panel" key={idx}>
                <div className="admin-item-head">
                  <h3>Skill Group #{idx + 1}</h3>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        skills: draft.skills.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Remove skill group"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="field">
                  <label>Category Name</label>
                  <input
                    value={group.category}
                    onChange={(e) => {
                      const next = [...draft.skills];
                      next[idx] = { ...next[idx], category: e.target.value };
                      setDraft({ ...draft, skills: next });
                    }}
                  />
                </div>

                <div className="field">
                  <label>Skills (comma-separated)</label>
                  <input
                    value={(group.items || []).join(', ')}
                    onChange={(e) => {
                      const next = [...draft.skills];
                      next[idx] = {
                        ...next[idx],
                        items: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      setDraft({ ...draft, skills: next });
                    }}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                setDraft({
                  ...draft,
                  skills: [...(draft.skills || []), { category: 'New Category', items: [] }],
                })
              }
            >
              <Plus size={16} />
              Add Skill Category
            </button>
          </div>
        )}

        {/* Projects */}
        {activeTab === 'projects' && (
          <div className="admin-stack">
            {(draft.projects || []).map((proj, idx) => (
              <div className="card admin-panel" key={idx}>
                <div className="admin-item-head">
                  <h3>Project #{idx + 1}</h3>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        projects: draft.projects.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Remove project"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="form-row">
                  <div className="field">
                    <label>Title</label>
                    <input
                      value={proj.title}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setDraft({ ...draft, projects: next });
                      }}
                    />
                  </div>
                  <div className="field">
                    <label>Subtitle</label>
                    <input
                      value={proj.subtitle}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = { ...next[idx], subtitle: e.target.value };
                        setDraft({ ...draft, projects: next });
                      }}
                    />
                  </div>
                </div>

                <div className="field">
                  <label>Description</label>
                  <textarea
                    rows={3}
                    value={proj.description}
                    onChange={(e) => {
                      const next = [...draft.projects];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setDraft({ ...draft, projects: next });
                    }}
                  />
                </div>

                <div className="field">
                  <label>Highlights (one per line)</label>
                  <textarea
                    rows={3}
                    value={(proj.highlights || []).join('\n')}
                    onChange={(e) => {
                      const next = [...draft.projects];
                      next[idx] = {
                        ...next[idx],
                        highlights: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      setDraft({ ...draft, projects: next });
                    }}
                  />
                </div>

                <div className="form-row">
                  <div className="field">
                    <label>Technologies (comma-separated)</label>
                    <input
                      value={(proj.tech || []).join(', ')}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = {
                          ...next[idx],
                          tech: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setDraft({ ...draft, projects: next });
                      }}
                    />
                  </div>
                  <div className="field">
                    <label>GitHub / Live URL</label>
                    <input
                      value={proj.github}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = { ...next[idx], github: e.target.value };
                        setDraft({ ...draft, projects: next });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                setDraft({
                  ...draft,
                  projects: [
                    ...(draft.projects || []),
                    {
                      title: 'New Project',
                      subtitle: 'Web Application',
                      description: '',
                      highlights: [],
                      tech: ['MERN'],
                      github: draft.socials?.github || '',
                    },
                  ],
                })
              }
            >
              <Plus size={16} />
              Add Project
            </button>
          </div>
        )}

        {/* Experience & Education */}
        {activeTab === 'journey' && (
          <div className="admin-stack">
            <h2 className="admin-panel-title">Experience</h2>
            {(draft.experience || []).map((exp, idx) => (
              <div className="card admin-panel" key={`exp-${idx}`}>
                <div className="admin-item-head">
                  <h3>Experience #{idx + 1}</h3>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        experience: draft.experience.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="form-row">
                  <div className="field">
                    <label>Role</label>
                    <input
                      value={exp.role}
                      onChange={(e) => {
                        const next = [...draft.experience];
                        next[idx] = { ...next[idx], role: e.target.value };
                        setDraft({ ...draft, experience: next });
                      }}
                    />
                  </div>
                  <div className="field">
                    <label>Organization</label>
                    <input
                      value={exp.organization}
                      onChange={(e) => {
                        const next = [...draft.experience];
                        next[idx] = { ...next[idx], organization: e.target.value };
                        setDraft({ ...draft, experience: next });
                      }}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Period</label>
                  <input
                    value={exp.period}
                    onChange={(e) => {
                      const next = [...draft.experience];
                      next[idx] = { ...next[idx], period: e.target.value };
                      setDraft({ ...draft, experience: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea
                    rows={2}
                    value={exp.description}
                    onChange={(e) => {
                      const next = [...draft.experience];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setDraft({ ...draft, experience: next });
                    }}
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                setDraft({
                  ...draft,
                  experience: [
                    ...(draft.experience || []),
                    { role: '', organization: '', period: '', description: '' },
                  ],
                })
              }
            >
              <Plus size={16} />
              Add Experience
            </button>

            <h2 className="admin-panel-title" style={{ marginTop: '1.5rem' }}>
              Education
            </h2>
            {(draft.education || []).map((edu, idx) => (
              <div className="card admin-panel" key={`edu-${idx}`}>
                <div className="admin-item-head">
                  <h3>Education #{idx + 1}</h3>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        education: draft.education.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="field">
                  <label>Degree</label>
                  <input
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...draft.education];
                      next[idx] = { ...next[idx], degree: e.target.value };
                      setDraft({ ...draft, education: next });
                    }}
                  />
                </div>
                <div className="form-row">
                  <div className="field">
                    <label>Institution</label>
                    <input
                      value={edu.institution}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...next[idx], institution: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                    />
                  </div>
                  <div className="field">
                    <label>Period</label>
                    <input
                      value={edu.period}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...next[idx], period: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                setDraft({
                  ...draft,
                  education: [
                    ...(draft.education || []),
                    { degree: '', institution: '', period: '' },
                  ],
                })
              }
            >
              <Plus size={16} />
              Add Education
            </button>
          </div>
        )}

        {/* Socials */}
        {activeTab === 'socials' && (
          <div className="card admin-panel">
            <h2 className="admin-panel-title">Contact &amp; Social Links</h2>
            <div className="field">
              <label>GitHub URL</label>
              <input
                value={draft.socials?.github || ''}
                onChange={(e) =>
                  setDraft({ ...draft, socials: { ...draft.socials, github: e.target.value } })
                }
              />
            </div>
            <div className="field">
              <label>LinkedIn URL</label>
              <input
                value={draft.socials?.linkedin || ''}
                onChange={(e) =>
                  setDraft({ ...draft, socials: { ...draft.socials, linkedin: e.target.value } })
                }
              />
            </div>
            <div className="field">
              <label>Email Address</label>
              <input
                value={draft.socials?.email || ''}
                onChange={(e) =>
                  setDraft({ ...draft, socials: { ...draft.socials, email: e.target.value } })
                }
              />
            </div>
          </div>
        )}

        {/* Messages */}
        {activeTab === 'messages' && (
          <div className="admin-stack">
            {messages.length === 0 ? (
              <div className="card admin-panel" style={{ textAlign: 'center', padding: '2.5rem' }}>
                <MessageSquare size={28} color="var(--text-subtle)" style={{ marginBottom: '0.75rem' }} />
                <p style={{ color: 'var(--text-muted)' }}>
                  No contact messages in Firestore yet.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div className="card admin-panel" key={msg.id}>
                  <div className="admin-item-head">
                    <div>
                      <strong>{msg.name}</strong>{' '}
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        ({msg.email})
                      </span>
                      <div style={{ fontSize: '0.85rem', color: 'var(--accent)', marginTop: '0.2rem' }}>
                        {msg.subject || 'Portfolio Inquiry'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleDeleteMessage(msg.id)}
                      aria-label="Delete message"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{msg.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
