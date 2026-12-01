import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" }
});

const demoMode = import.meta.env.VITE_DEMO_MODE === "true";
const demoStorageKey = "studyspace-demo-notes";

function getDemoNotes() {
  const savedNotes = localStorage.getItem(demoStorageKey);
  if (savedNotes) return JSON.parse(savedNotes);

  const now = Date.now();
  const sampleNotes = [
    {
      _id: "demo-biology",
      title: "How plants make their own food",
      subject: "Biology",
      description: "Photosynthesis converts light energy into chemical energy. Chlorophyll in the chloroplasts absorbs sunlight; plants use carbon dioxide and water to produce glucose and release oxygen.",
      pinned: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString()
    },
    {
      _id: "demo-history",
      title: "The Renaissance in a nutshell",
      subject: "History",
      description: "A period of renewed interest in art, science, and classical learning across Europe. Remember the big three: humanism, perspective in art, and the spread of ideas through the printing press.",
      pinned: false,
      createdAt: new Date(now - 1000 * 60 * 60 * 50).toISOString()
    },
    {
      _id: "demo-math",
      title: "Quadratic formula",
      subject: "Mathematics",
      description: "For ax² + bx + c = 0, the solutions are x = (−b ± √(b² − 4ac)) / 2a. The discriminant (b² − 4ac) tells you how many real roots the equation has.",
      pinned: false,
      createdAt: new Date(now - 1000 * 60 * 60 * 80).toISOString()
    },
    {
      _id: "demo-literature",
      title: "Poetry devices to remember",
      subject: "Literature",
      description: "Metaphor compares two unlike things directly. Simile uses 'like' or 'as'. Alliteration repeats starting consonant sounds, while imagery appeals to the senses.",
      pinned: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 120).toISOString()
    }
  ];

  localStorage.setItem(demoStorageKey, JSON.stringify(sampleNotes));
  return sampleNotes;
}

function saveDemoNotes(notes) {
  localStorage.setItem(demoStorageKey, JSON.stringify(notes));
}

export async function fetchNotes() {
  if (demoMode) return getDemoNotes().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const response = await api.get("/notes");
  return response.data;
}

export async function createNote(note) {
  if (demoMode) {
    const savedNote = { ...note, _id: `demo-${Date.now()}`, createdAt: new Date().toISOString() };
    saveDemoNotes([savedNote, ...getDemoNotes()]);
    return savedNote;
  }
  const response = await api.post("/notes", note);
  return response.data;
}

export async function updateNote(id, changes) {
  if (demoMode) {
    const updatedNotes = getDemoNotes().map((note) => note._id === id ? { ...note, ...changes } : note);
    saveDemoNotes(updatedNotes);
    return updatedNotes.find((note) => note._id === id);
  }
  const response = await api.put(`/notes/${id}`, changes);
  return response.data;
}

export async function removeNote(id) {
  if (demoMode) {
    saveDemoNotes(getDemoNotes().filter((note) => note._id !== id));
    return { message: "Note deleted successfully." };
  }
  const response = await api.delete(`/notes/${id}`);
  return response.data;
}

export function getErrorMessage(error) {
  return error.response?.data?.message || "Could not reach the notes API. Check that the backend is running.";
}
