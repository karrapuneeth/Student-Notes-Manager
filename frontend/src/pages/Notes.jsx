import { useMemo, useState } from "react";
import { BookOpen, FileText, Filter, Pin, Plus, Search, StickyNote, Trash2, X } from "lucide-react";
import { createNote, getErrorMessage, removeNote, updateNote } from "../services/api.js";

const blankNote = { title: "", subject: "", description: "", pinned: false };

function displayDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

export default function Notes({ notes, loading, onRefresh, onNotify }) {
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All subjects");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [form, setForm] = useState(blankNote);
  const [saving, setSaving] = useState(false);

  const subjects = useMemo(
    () => [...new Set(notes.map((note) => note.subject).filter(Boolean))].sort(),
    [notes]
  );
  const visibleNotes = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return [...notes]
      .filter((note) => subjectFilter === "All subjects" || note.subject === subjectFilter)
      .filter((note) => !needle || `${note.title} ${note.description}`.toLowerCase().includes(needle))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.createdAt) - new Date(a.createdAt));
  }, [notes, search, subjectFilter]);

  function openCreate() {
    setEditingNote(null);
    setForm(blankNote);
    setEditorOpen(true);
  }

  function openEdit(note) {
    setEditingNote(note);
    setForm({
      title: note.title,
      subject: note.subject,
      description: note.description,
      pinned: Boolean(note.pinned)
    });
    setEditorOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingNote) {
        await updateNote(editingNote._id, form);
        onNotify({ type: "success", message: "Your note has been updated." });
      } else {
        await createNote(form);
        onNotify({ type: "success", message: "A new note has been added." });
      }
      setEditorOpen(false);
      await onRefresh();
    } catch (error) {
      onNotify({ type: "error", message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  async function handlePin(note) {
    try {
      await updateNote(note._id, { pinned: !note.pinned });
      onNotify({ type: "success", message: note.pinned ? "Note unpinned." : "Note pinned for later." });
      await onRefresh();
    } catch (error) {
      onNotify({ type: "error", message: getErrorMessage(error) });
    }
  }

  async function handleDelete(note) {
    const confirmed = window.confirm(`Delete “${note.title}”? This cannot be undone.`);
    if (!confirmed) return;

    try {
      await removeNote(note._id);
      onNotify({ type: "success", message: "Note deleted." });
      await onRefresh();
    } catch (error) {
      onNotify({ type: "error", message: getErrorMessage(error) });
    }
  }

  return (
    <div className="notes-page">
      <div className="page-heading notes-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" /> YOUR KNOWLEDGE LIBRARY</p>
          <h1>My notes<span className="heading-period">.</span></h1>
          <p className="heading-subtitle">Every thought has a place. Keep learning, one note at a time.</p>
        </div>
        <button type="button" className="button button-primary" onClick={openCreate}>
          <Plus size={18} /> New note
        </button>
      </div>

      <section className="notes-toolbar" aria-label="Search and filter notes">
        <label className="search-field">
          <Search size={18} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your notes..."
            aria-label="Search by title or content"
          />
          <kbd>⌕</kbd>
        </label>
        <label className="subject-filter">
          <Filter size={16} />
          <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} aria-label="Filter by subject">
            <option>All subjects</option>
            {subjects.map((subject) => <option key={subject}>{subject}</option>)}
          </select>
        </label>
        <span className="notes-count"><strong>{visibleNotes.length}</strong> {visibleNotes.length === 1 ? "note" : "notes"}</span>
      </section>

      {loading ? (
        <div className="notes-loading"><span className="loading-spinner" /> Gathering your notes...</div>
      ) : visibleNotes.length > 0 ? (
        <section className="notes-grid" aria-label="Notes">
          {visibleNotes.map((note, index) => (
            <article className={`note-card note-tone-${index % 4}`} key={note._id}>
              <div className="note-card-top">
                <span className="subject-tag"><span />{note.subject}</span>
                <button
                  type="button"
                  className={`pin-button ${note.pinned ? "is-pinned" : ""}`}
                  onClick={() => handlePin(note)}
                  aria-label={note.pinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
                  title={note.pinned ? "Unpin note" : "Pin note"}
                >
                  <Pin size={16} />
                </button>
              </div>
              <button type="button" className="note-card-content" onClick={() => openEdit(note)}>
                <h2>{note.title}</h2>
                <p>{note.description}</p>
              </button>
              <div className="note-card-footer">
                <span><span className="note-footer-icon"><FileText size={13} /></span> {displayDate(note.createdAt)}</span>
                <div className="note-actions">
                  <button type="button" onClick={() => openEdit(note)} aria-label={`Edit ${note.title}`}>Edit</button>
                  <button type="button" className="delete-action" onClick={() => handleDelete(note)} aria-label={`Delete ${note.title}`}><Trash2 size={14} /></button>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="notes-empty">
          <span className="empty-note-icon"><StickyNote size={25} /></span>
          <h2>{search || subjectFilter !== "All subjects" ? "No notes found" : "A fresh page is a lovely place to start."}</h2>
          <p>{search || subjectFilter !== "All subjects" ? "Try a different search or subject filter." : "Save the things you learn, the ideas you have, and the details you want to remember."}</p>
          {search || subjectFilter !== "All subjects" ? (
            <button type="button" className="button button-soft" onClick={() => { setSearch(""); setSubjectFilter("All subjects"); }}>Clear filters</button>
          ) : (
            <button type="button" className="button button-primary" onClick={openCreate}><Plus size={17} /> Create your first note</button>
          )}
        </section>
      )}

      {editorOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !saving) setEditorOpen(false);
        }}>
          <section className="note-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div>
                <span className="modal-kicker"><BookOpen size={14} /> YOUR NOTEBOOK</span>
                <h2 id="modal-title">{editingNote ? "Edit your note" : "Create a new note"}</h2>
              </div>
              <button type="button" className="icon-button modal-close" onClick={() => setEditorOpen(false)} aria-label="Close dialog"><X size={19} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <label className="form-label">Title
                <input
                  required
                  maxLength="100"
                  autoFocus
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Give this note a name"
                />
              </label>
              <label className="form-label">Subject
                <input
                  required
                  maxLength="50"
                  list="subject-suggestions"
                  value={form.subject}
                  onChange={(event) => setForm({ ...form, subject: event.target.value })}
                  placeholder="e.g. Biology, History, Personal"
                />
                <datalist id="subject-suggestions">
                  {subjects.map((subject) => <option key={subject} value={subject} />)}
                </datalist>
              </label>
              <label className="form-label">Description
                <textarea
                  required
                  maxLength="5000"
                  rows="5"
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Write down the details you want to remember..."
                />
              </label>
              <label className="pin-checkbox">
                <input
                  type="checkbox"
                  checked={form.pinned}
                  onChange={(event) => setForm({ ...form, pinned: event.target.checked })}
                />
                <span className="custom-checkbox"><Pin size={12} /></span>
                Keep this note pinned at the top
              </label>
              <div className="modal-actions">
                <button type="button" className="button button-quiet" onClick={() => setEditorOpen(false)} disabled={saving}>Cancel</button>
                <button type="submit" className="button button-primary" disabled={saving}>
                  {saving ? "Saving..." : <>{editingNote ? "Save changes" : "Save note"} <Plus size={16} /></>}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
