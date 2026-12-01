import { ArrowRight, BookOpen, Clock3, Pin, Plus, Sparkles, StickyNote } from "lucide-react";
import { Link } from "react-router-dom";

function formattedDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

export default function Dashboard({ notes, loading }) {
  const pinnedCount = notes.filter((note) => note.pinned).length;
  const recentNotes = [...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL STUDY SPACE</p>
          <h1>Good to see you<span className="heading-period">.</span></h1>
          <p className="heading-subtitle">A little progress each day adds up to big results.</p>
        </div>
        <Link className="button button-primary" to="/notes">
          <Plus size={18} /> Create a note
        </Link>
      </div>

      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="welcome-chip"><Sparkles size={14} /> YOUR LEARNING, ORGANIZED</span>
          <h2>Make room for<br /><em>bright ideas.</em></h2>
          <p>Keep class notes, quick thoughts, and important reminders together. Your next great idea deserves a place to land.</p>
          <Link className="welcome-link" to="/notes">Explore your notes <ArrowRight size={16} /></Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-sun"><span>✦</span></div>
          <div className="art-paper paper-back" />
          <div className="art-paper paper-front">
            <span className="paper-line line-short" />
            <span className="paper-line" />
            <span className="paper-line line-mid" />
            <span className="paper-highlight" />
            <span className="paper-line" />
            <span className="paper-line line-short" />
          </div>
          <div className="art-star star-one">✦</div>
          <div className="art-star star-two">✧</div>
          <div className="art-dot dot-one" />
          <div className="art-dot dot-two" />
        </div>
        <span className="welcome-index">01 — KEEP GROWING</span>
      </section>

      <section className="stats-grid" aria-label="Notes at a glance">
        <article className="stat-card stat-total">
          <div className="stat-top"><span className="stat-icon"><StickyNote size={18} /></span><span className="stat-caption">ALL YOUR IDEAS</span></div>
          <strong className="stat-value">{loading ? "—" : notes.length}</strong>
          <span className="stat-label">Total notes</span>
          <span className="stat-decoration">01</span>
        </article>
        <article className="stat-card stat-pinned">
          <div className="stat-top"><span className="stat-icon"><Pin size={18} /></span><span className="stat-caption">CLOSE AT HAND</span></div>
          <strong className="stat-value">{loading ? "—" : pinnedCount}</strong>
          <span className="stat-label">Pinned notes</span>
          <span className="stat-decoration">02</span>
        </article>
        <article className="stat-card stat-recent">
          <div className="stat-top"><span className="stat-icon"><Clock3 size={18} /></span><span className="stat-caption">FRESH OFF THE PAGE</span></div>
          <strong className="stat-value">{loading ? "—" : recentNotes.length}</strong>
          <span className="stat-label">Recently added</span>
          <span className="stat-decoration">03</span>
        </article>
      </section>

      <section className="recent-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A QUICK LOOK</p>
            <h2>Recently added</h2>
          </div>
          <Link className="text-link" to="/notes">View all notes <ArrowRight size={15} /></Link>
        </div>
        {recentNotes.length > 0 ? (
          <div className="recent-list">
            {recentNotes.map((note, index) => (
              <article className="recent-row" key={note._id}>
                <span className={`recent-marker marker-${index + 1}`}><BookOpen size={17} /></span>
                <div className="recent-info">
                  <strong>{note.title}</strong>
                  <span>{note.subject}</span>
                </div>
                <time dateTime={note.createdAt}>{formattedDate(note.createdAt)}</time>
                <ArrowRight className="recent-arrow" size={17} />
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-recent">
            <span className="empty-illustration"><BookOpen size={22} /></span>
            <div>
              <strong>Your first note is waiting</strong>
              <p>Start collecting your ideas and they’ll show up here.</p>
            </div>
            <Link className="button button-soft" to="/notes"><Plus size={16} /> Add a note</Link>
          </div>
        )}
      </section>
    </div>
  );
}
