import { useEffect, useState } from 'react';
import {
  Briefcase,
  Code2,
  Database,
  ExternalLink,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Send,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { portfolioData as defaultPortfolioData } from './data/portfolioData';
import { fetchPortfolioData, submitContactMessage } from './services/portfolioService';
import AdminPage from './pages/AdminPage';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Journey', href: '#journey' },
  { label: 'Contact', href: '#contact' },
];

export default function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('portfolio-theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.pathname === '/admin'
  );
  const [portfolioData, setPortfolioData] = useState(defaultPortfolioData);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState({ type: 'idle', text: '' });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(window.location.pathname === '/admin');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    (async () => {
      const { data } = await fetchPortfolioData();
      setPortfolioData(data);
    })();
  }, []);

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    setIsAdminRoute(path === '/admin');
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'loading', text: 'Sending message...' });

    try {
      await submitContactMessage(formData);
      setStatus({
        type: 'success',
        text: 'Message saved to Firebase! Thanks for reaching out.',
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch {
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) {
          setStatus({ type: 'error', text: data.error || 'Failed to send message.' });
          return;
        }
        setStatus({ type: 'success', text: data.message || 'Message sent successfully!' });
        setFormData({ name: '', email: '', subject: '', message: '' });
      } catch {
        setStatus({
          type: 'error',
          text: 'Could not save message. Ensure Firestore is enabled in Firebase Console.',
        });
      }
    }
  };

  if (isAdminRoute) {
    return (
      <AdminPage
        onBack={() => navigateTo('/')}
        onDataUpdated={(updated) => setPortfolioData(updated)}
        theme={theme}
        toggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="app-shell">
      <div className="bg-glow" aria-hidden="true" />

      {/* Navbar */}
      <header className="navbar">
        <div className="container nav-inner">
          <a href="#top" className="brand">
            {portfolioData.shortName}
            <span className="brand-dot">.</span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => navigateTo('/admin')}
              aria-label="Open Admin Editor"
              title="Admin Editor"
            >
              <Settings size={17} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/admin');
            }}
          >
            Admin Editor
          </a>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <div className="status-pill">
                <span className="status-dot" />
                {portfolioData.badge}
              </div>

              <h1 className="hero-title">
                Hi, I&apos;m <span className="gradient-text">{portfolioData.name}</span>
              </h1>
              <p className="hero-role">{portfolioData.role}</p>
              <p className="hero-bio">{portfolioData.heroBio}</p>

              <div className="hero-cta">
                <a href="#projects" className="btn btn-primary">
                  View Projects
                </a>
                <a href="#contact" className="btn btn-secondary">
                  Get in Touch
                </a>
              </div>

              <div className="hero-socials">
                <a
                  href={portfolioData.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="social-chip"
                >
                  <Github size={16} />
                  GitHub
                </a>
                <a
                  href={portfolioData.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="social-chip"
                >
                  <Linkedin size={16} />
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="terminal-card" aria-label="Developer profile summary">
              <div className="terminal-header">
                <div className="terminal-dots">
                  <span className="dot-red" />
                  <span className="dot-yellow" />
                  <span className="dot-green" />
                </div>
                <span className="terminal-title">rahul_profile.py</span>
              </div>
              <pre className="terminal-body">
                <code>
                  <span className="code-kw">developer</span> = {'{\n'}
                  {'  '}
                  <span className="code-key">&quot;name&quot;</span>:{' '}
                  <span className="code-str">&quot;{portfolioData.name}&quot;</span>,{'\n'}
                  {'  '}
                  <span className="code-key">&quot;role&quot;</span>:{' '}
                  <span className="code-str">&quot;Full Stack Developer&quot;</span>,{'\n'}
                  {'  '}
                  <span className="code-key">&quot;python&quot;</span>: [
                  <span className="code-str">&quot;Django&quot;</span>,{' '}
                  <span className="code-str">&quot;Flask&quot;</span>,{' '}
                  <span className="code-str">&quot;FastAPI&quot;</span>],{'\n'}
                  {'  '}
                  <span className="code-key">&quot;mern&quot;</span>: [
                  <span className="code-str">&quot;MongoDB&quot;</span>,{' '}
                  <span className="code-str">&quot;Express&quot;</span>,{' '}
                  <span className="code-str">&quot;React&quot;</span>,{' '}
                  <span className="code-str">&quot;Node&quot;</span>],{'\n'}
                  {'  '}
                  <span className="code-key">&quot;databases&quot;</span>: [
                  <span className="code-str">&quot;PostgreSQL&quot;</span>,{' '}
                  <span className="code-str">&quot;SQL&quot;</span>],{'\n'}
                  {'  '}
                  <span className="code-key">&quot;tools&quot;</span>: [
                  <span className="code-str">&quot;Git&quot;</span>,{' '}
                  <span className="code-str">&quot;Docker&quot;</span>],{'\n'}
                  {'}'}
                </code>
              </pre>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">01 / About</span>
              <h2 className="section-title">Building practical, scalable software</h2>
            </div>

            <div className="about-grid">
              <div className="about-text">
                {(portfolioData.about?.paragraphs || []).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="stats-grid">
                {(portfolioData.about?.highlights || []).map((item) => (
                  <div className="stat-card" key={item.label}>
                    <div className="stat-label">{item.label}</div>
                    <div className="stat-value">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Skills */}
        <section id="skills">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">02 / Skills</span>
              <h2 className="section-title">Technologies I work with</h2>
            </div>

            <div className="skills-grid">
              {(portfolioData.skills || []).map((group, idx) => {
                const Icon = idx === 0 ? Code2 : idx === 1 ? Layers : Database;
                return (
                  <div className="card" key={group.category}>
                    <h3 className="skill-card-title">
                      <Icon size={20} color="var(--accent)" />
                      {group.category}
                    </h3>
                    <div className="skill-tags">
                      {(group.items || []).map((skill) => (
                        <span className="tag" key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="projects">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">03 / Projects</span>
              <h2 className="section-title">Featured work</h2>
            </div>

            <div className="projects-grid">
              {(portfolioData.projects || []).map((project) => (
                <article className="card project-card" key={project.title}>
                  <div>
                    <div className="project-top">
                      <div>
                        <div className="project-subtitle">{project.subtitle}</div>
                        <h3 className="project-title">{project.title}</h3>
                      </div>
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-btn"
                        aria-label={`${project.title} GitHub repository`}
                      >
                        <ExternalLink size={17} />
                      </a>
                    </div>

                    <p className="project-desc">{project.description}</p>

                    <ul className="project-highlights">
                      {(project.highlights || []).map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="project-footer">
                    <div className="skill-tags">
                      {(project.tech || []).map((t) => (
                        <span className="tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Experience & Education */}
        <section id="journey">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">04 / Journey</span>
              <h2 className="section-title">Experience &amp; Education</h2>
            </div>

            <div className="journey-grid">
              <div className="card">
                <h3 className="timeline-col-title">
                  <Briefcase size={20} color="var(--accent)" />
                  Experience
                </h3>
                <div className="timeline-list">
                  {(portfolioData.experience || []).map((exp, idx) => (
                    <div className="timeline-item" key={`${exp.role}-${idx}`}>
                      <div className="timeline-period">{exp.period}</div>
                      <div className="timeline-role">{exp.role}</div>
                      <div className="timeline-org">{exp.organization}</div>
                      <p className="timeline-desc">{exp.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="timeline-col-title">
                  <GraduationCap size={20} color="var(--accent)" />
                  Education
                </h3>
                <div className="timeline-list">
                  {(portfolioData.education || []).map((edu, idx) => (
                    <div className="timeline-item" key={`${edu.degree}-${idx}`}>
                      <div className="timeline-period">{edu.period}</div>
                      <div className="timeline-role">{edu.degree}</div>
                      <div className="timeline-org">{edu.institution}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">05 / Contact</span>
              <h2 className="section-title">Let&apos;s build something together</h2>
            </div>

            <div className="contact-grid">
              <div>
                <p style={{ color: 'var(--text-muted)' }}>
                  I&apos;m currently a 3rd-year B.Tech CSE student open to internships,
                  full-stack projects, and collaboration. Send a message using the form
                  or connect with me directly.
                </p>

                <div className="contact-info-list">
                  <a
                    href={portfolioData.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-info-item"
                  >
                    <Github size={20} color="var(--accent)" />
                    <div>
                      <div style={{ fontWeight: 600 }}>GitHub</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                        github.com/rahulkumarra
                      </div>
                    </div>
                  </a>

                  <a
                    href={portfolioData.socials.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-info-item"
                  >
                    <Linkedin size={20} color="var(--accent)" />
                    <div>
                      <div style={{ fontWeight: 600 }}>LinkedIn</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                        Rahul Raj
                      </div>
                    </div>
                  </a>

                  <div className="contact-info-item">
                    <Mail size={20} color="var(--accent)" />
                    <div>
                      <div style={{ fontWeight: 600 }}>Email</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                        {portfolioData.socials.email}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <form className="card contact-form" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Your name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      required
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="subject">Subject</label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    placeholder="Internship / Project inquiry"
                    value={formData.subject}
                    onChange={handleChange}
                  />
                </div>

                <div className="field">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    placeholder="Tell me about your project or opportunity..."
                    required
                    value={formData.message}
                    onChange={handleChange}
                  />
                </div>

                {status.type !== 'idle' && status.type !== 'loading' && (
                  <div className={`form-feedback ${status.type}`}>{status.text}</div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={status.type === 'loading'}
                >
                  <Send size={16} />
                  {status.type === 'loading' ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          © {new Date().getFullYear()} {portfolioData.name}. Built with MERN &amp; Firebase •{' '}
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/admin');
            }}
            style={{ color: 'var(--accent)', textDecoration: 'underline' }}
          >
            Admin
          </a>
        </div>
      </footer>
    </div>
  );
}
