import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { jsPDF } from 'jspdf';
import { 
  Plus, Search, FileText, Download, Edit, Trash2, X, Eye, 
  Edit3, BookOpen, AlertCircle, RefreshCw, ChevronRight 
} from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';
import { TableSkeleton } from '../components/SkeletonLoader';

export const Notes = () => {
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  
  // Active workspace states
  const [activeNote, setActiveNote] = useState(null); // Selected note object for viewing
  const [isEditing, setIsEditing] = useState(false); // Toggle edit mode
  const [isCreating, setIsCreating] = useState(false); // Toggle create mode

  // Filters
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  // Split-screen editor tab (on mobile/small screen): 'edit' vs 'preview'
  const [editorTab, setEditorTab] = useState('edit');

  const loadNotes = async () => {
    try {
      setLoading(true);
      const res = await api.getNotes();
      if (res.success) {
        setNotes(res.notes);
        // Sync active note details if already selected
        if (activeNote) {
          const synced = res.notes.find((n) => n._id === activeNote._id);
          setActiveNote(synced || null);
        }
      }
    } catch (err) {
      console.error('Failed to load notes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  // Filter notes client-side
  const filteredNotes = notes.filter((note) => {
    const matchesSearch = 
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.content.toLowerCase().includes(search.toLowerCase());
    const matchesTopic = topicFilter ? note.topic === topicFilter : true;
    return matchesSearch && matchesTopic;
  });

  const uniqueTopics = Array.from(new Set(notes.map((n) => n.topic))).sort();

  // Trigger create workspace
  const handleNewNoteClick = () => {
    setTitle('');
    setTopic('Arrays');
    setContent(
      '# Problem Analysis\n\n- **Problem**: \n- **Complexity**: Time: $O(N)$, Space: $O(1)$\n\n## Core Logic\n\n```javascript\n// write code snippet here\n```'
    );
    setFormError('');
    setIsCreating(true);
    setIsEditing(false);
    setActiveNote(null);
  };

  // Trigger edit workspace
  const handleEditNoteClick = () => {
    if (!activeNote) return;
    setTitle(activeNote.title);
    setTopic(activeNote.topic);
    setContent(activeNote.content);
    setFormError('');
    setIsEditing(true);
    setIsCreating(false);
  };

  // Submit Note Create/Update
  const handleSaveNote = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!title || !topic || !content) {
      setFormError('Please fill in Title, Topic, and Content');
      return;
    }

    try {
      setSaveLoading(true);
      if (isEditing && activeNote) {
        const res = await api.updateNote(activeNote._id, { title, topic, content });
        if (res.success) {
          setIsEditing(false);
          setActiveNote(res.note);
          loadNotes();
        }
      } else if (isCreating) {
        const res = await api.createNote({ title, topic, content });
        if (res.success) {
          setIsCreating(false);
          setActiveNote(res.note);
          loadNotes();
        }
      }
    } catch (err) {
      setFormError(err.message || 'Failed to save note');
    } finally {
      setSaveLoading(false);
    }
  };

  // Delete note
  const handleDeleteNote = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      const res = await api.deleteNote(id);
      if (res.success) {
        setActiveNote(null);
        setIsEditing(false);
        setNotes(notes.filter((n) => n._id !== id));
      }
    } catch (err) {
      console.error('Delete note failed:', err.message);
    }
  };

  // Export note details to PDF client-side using jsPDF
  const handleExportPDF = (note) => {
    if (!note) return;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
    });

    // Page title layout
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(11, 15, 25);
    doc.text(note.title, 40, 55);

    // Metadata details
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Topic: ${note.topic}  |  Created: ${new Date(note.createdAt).toLocaleDateString()}`, 40, 75);
    doc.line(40, 85, 550, 85); // Divider line

    // Document content formatting
    doc.setFont('courier', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(40, 40, 40);

    const splitText = doc.splitTextToSize(note.content, 510);
    doc.text(splitText, 40, 110);

    doc.save(`${note.title.toLowerCase().replace(/\s+/g, '-')}-note.pdf`);
  };

  return (
    <div className="h-[calc(100vh-8.5rem)] flex flex-col lg:flex-row gap-6 animate-fade-in">
      
      {/* Left panel: Notes library list */}
      <div className="w-full lg:w-80 flex flex-col space-y-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <FileText size={18} className="text-brand-400" />
            <span>Notes Library</span>
          </h2>
          <button
            onClick={handleNewNoteClick}
            className="glass-btn-primary flex items-center justify-center p-2 rounded-xl shadow-none"
            title="Create New Note"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Search & Topic filter */}
        <div className="space-y-2">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
              <Search size={14} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search note tags..."
              className="glass-input pl-8.5 text-xs py-2 w-full"
            />
          </div>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="glass-input text-xs py-2 w-full bg-slate-900 cursor-pointer appearance-none"
          >
            <option value="">All Topics</option>
            {uniqueTopics.map((topic) => (
              <option key={topic} value={topic}>{topic}</option>
            ))}
          </select>
        </div>

        {/* Library Card List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {loading ? (
            <div className="space-y-2">
              <div className="h-14 bg-slate-800/30 rounded-xl animate-pulse"></div>
              <div className="h-14 bg-slate-800/30 rounded-xl animate-pulse"></div>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="text-center py-8 text-slate-600 text-xs">No notes found.</div>
          ) : (
            filteredNotes.map((note) => (
              <button
                key={note._id}
                onClick={() => {
                  setActiveNote(note);
                  setIsEditing(false);
                  setIsCreating(false);
                }}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                  activeNote?._id === note._id
                    ? 'bg-brand-500/10 border-brand-500/35 text-brand-400'
                    : 'bg-slate-950/20 border-slate-800/40 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                }`}
              >
                <div className="space-y-1 truncate pr-2">
                  <p className="text-xs font-bold truncate text-slate-200">{note.title}</p>
                  <p className="text-xxs text-slate-500 font-semibold">{note.topic}</p>
                </div>
                <ChevronRight size={14} className="text-slate-600 flex-shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right panel: Workspace */}
      <div className="flex-1 glass-panel rounded-2xl p-6 flex flex-col min-h-0 border border-slate-800/40 bg-slate-950/5">
        
        {isCreating || isEditing ? (
          /* EDIT / CREATE WORKSPACE MODE */
          <form onSubmit={handleSaveNote} className="flex-1 flex flex-col min-h-0 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/60 pb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {isEditing ? 'Editing Note File' : 'Writing New Note'}
              </span>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setIsCreating(false);
                    if (isEditing) {
                      // restore
                      setTitle(activeNote.title);
                    }
                  }}
                  className="glass-btn-secondary text-xxs py-1.5 px-3"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="glass-btn-primary text-xxs py-1.5 px-3.5 shadow-none"
                >
                  {saveLoading ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>

            {formError && (
              <div className="rounded-lg bg-roseCustom/10 border border-roseCustom/20 p-2.5 text-xs text-rose-400">
                {formError}
              </div>
            )}

            {/* Inputs title & topic */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note Title (e.g. Reverse Linked List Logs)"
                className="glass-input text-xs sm:col-span-2 w-full"
                required
              />
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="glass-input text-xs w-full bg-slate-950 cursor-pointer"
              >
                <option value="Arrays">Arrays</option>
                <option value="Strings">Strings</option>
                <option value="Linked List">Linked List</option>
                <option value="Dynamic Programming">Dynamic Programming</option>
                <option value="Graphs">Graphs</option>
                <option value="Trees">Trees</option>
                <option value="Recursion">Recursion</option>
                <option value="Binary Search">Binary Search</option>
                <option value="Two Pointers">Two Pointers</option>
                <option value="Sliding Window">Sliding Window</option>
                <option value="General">General</option>
              </select>
            </div>

            {/* Markdown side-by-side split editor */}
            <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0">
              
              {/* Markdown input */}
              <div className="flex-1 flex flex-col min-h-0 space-y-1.5">
                <div className="flex justify-between items-center bg-slate-950/20 px-3 py-1.5 rounded-lg border border-slate-800/40">
                  <span className="text-xxs font-bold text-slate-500 uppercase">Raw Markdown Editor</span>
                </div>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="# Enter markdown text here..."
                  className="flex-1 glass-input font-mono text-xs w-full resize-none min-h-[200px]"
                />
              </div>

              {/* Live Preview pane */}
              <div className="flex-1 flex flex-col min-h-0 space-y-1.5">
                <div className="flex justify-between items-center bg-slate-950/20 px-3 py-1.5 rounded-lg border border-slate-800/40">
                  <span className="text-xxs font-bold text-slate-500 uppercase">Live Compiled View</span>
                </div>
                <div className="flex-1 overflow-y-auto glass-input bg-slate-950/10 min-h-[200px] prose prose-invert prose-xs max-w-none text-slate-300 text-xs">
                  <ReactMarkdown>{content || '*Nothing to preview.*'}</ReactMarkdown>
                </div>
              </div>

            </div>
          </form>
        ) : activeNote ? (
          /* VIEW WORKSPACE MODE */
          <div className="flex-1 flex flex-col min-h-0 space-y-4">
            {/* Header controls */}
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
              <div className="space-y-1">
                <h2 className="text-base font-extrabold text-white leading-tight">{activeNote.title}</h2>
                <p className="text-xxs text-slate-500 font-semibold uppercase tracking-wider">
                  Topic: {activeNote.topic}  |  Last modified: {new Date(activeNote.updatedAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => handleExportPDF(activeNote)}
                  className="rounded-xl p-2 text-slate-400 bg-slate-800/40 hover:bg-slate-800 hover:text-white transition-all"
                  title="Export Note to PDF"
                >
                  <Download size={14} />
                </button>
                <button
                  onClick={handleEditNoteClick}
                  className="rounded-xl p-2 text-slate-400 bg-slate-800/40 hover:bg-slate-800 hover:text-brand-400 transition-all"
                  title="Edit Note"
                >
                  <Edit size={14} />
                </button>
                <button
                  onClick={() => handleDeleteNote(activeNote._id)}
                  className="rounded-xl p-2 text-slate-400 bg-roseCustom/10 hover:bg-roseCustom hover:text-white transition-all"
                  title="Delete Note"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Compiled content view */}
            <div className="flex-grow overflow-y-auto p-4 rounded-xl border border-slate-800/30 bg-slate-950/20 text-slate-200 prose prose-invert prose-sm max-w-none">
              <ReactMarkdown>{activeNote.content}</ReactMarkdown>
            </div>
          </div>
        ) : (
          /* EMPTY WORKSPACE MODE */
          <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 space-y-4">
            <BookOpen className="text-slate-800 animate-pulse" size={60} />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-400">Workspace Inactive</h3>
              <p className="text-xs text-slate-600 max-w-[280px]">
                Create a new notes log or select an existing note from the library list.
              </p>
            </div>
            <button
              onClick={handleNewNoteClick}
              className="glass-btn-primary text-xs py-2 px-4 shadow-none flex items-center space-x-2"
            >
              <Plus size={14} />
              <span>Create Note</span>
            </button>
          </div>
        )}
        
      </div>

    </div>
  );
};

export default Notes;
