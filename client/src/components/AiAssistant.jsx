import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { X, Send, Sparkles, AlertCircle, Loader2, Lightbulb, Code2, Cpu, HelpCircle } from 'lucide-react';
import { api } from '../services/api';

export const AiAssistant = ({ problem, isOpen, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const chatEndRef = useRef(null);

  // Load welcome message when problem changes
  useEffect(() => {
    if (problem) {
      setMessages([
        {
          sender: 'ai',
          text: `👋 Hi! I am your **Code2Hire AI Mentor**. I am loaded with the context for **"${problem.title}"** (${problem.difficulty} • ${problem.topic}). \n\nHow can I help you master this problem today?`,
        },
      ]);
    }
  }, [problem]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!isOpen || !problem) return null;

  // Send action (hint, solution, complexity, tips)
  const handleAction = async (actionType, buttonLabel) => {
    setError('');
    // Add user placeholder message
    const userMsgText = `Request: ${buttonLabel}`;
    setMessages((prev) => [...prev, { sender: 'user', text: userMsgText }]);
    
    try {
      setLoading(true);
      const res = await api.askAi({
        problemId: problem._id,
        action: actionType,
      });

      if (res.success) {
        setMessages((prev) => [...prev, { sender: 'ai', text: res.message }]);
      } else {
        setError('Failed to fetch mentor response.');
      }
    } catch (err) {
      setError(err.message || 'Mentor offline. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Send custom chat message
  const handleSendCustomMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setError('');
    const userText = inputValue;
    setInputValue('');
    setMessages((prev) => [...prev, { sender: 'user', text: userText }]);

    try {
      setLoading(true);
      const res = await api.askAi({
        problemId: problem._id,
        message: userText,
        action: 'chat',
      });

      if (res.success) {
        setMessages((prev) => [...prev, { sender: 'ai', text: res.message }]);
      } else {
        setError('Failed to fetch mentor response.');
      }
    } catch (err) {
      setError(err.message || 'Mentor offline. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Overlay Backdrop */}
      <div 
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Drawer Container */}
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col border-l border-slate-800 bg-darkBg/95 backdrop-blur-xl shadow-glass transition-all duration-300">
        
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-6">
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 text-white shadow-neonViolet">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white line-clamp-1">AI Doubt Mentor</h3>
              <p className="text-3xs text-slate-500 font-semibold uppercase tracking-wider">{problem.title}</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Action Buttons Grid */}
        <div className="grid grid-cols-2 gap-2 p-4 border-b border-slate-800/40 bg-slate-950/20">
          <button
            onClick={() => handleAction('hint', 'Get Hints')}
            disabled={loading}
            className="flex items-center space-x-2 rounded-xl border border-slate-850 bg-slate-900/40 p-2.5 text-left text-xxs font-bold text-slate-300 hover:bg-brand-500/10 hover:text-brand-400 hover:border-brand-500/20 transition-all disabled:opacity-50"
          >
            <Lightbulb size={14} className="text-amber-500" />
            <span>Get Hints</span>
          </button>

          <button
            onClick={() => handleAction('solution', 'Code Solutions')}
            disabled={loading}
            className="flex items-center space-x-2 rounded-xl border border-slate-850 bg-slate-900/40 p-2.5 text-left text-xxs font-bold text-slate-300 hover:bg-brand-500/10 hover:text-brand-400 hover:border-brand-500/20 transition-all disabled:opacity-50"
          >
            <Code2 size={14} className="text-brand-400" />
            <span>View Solution</span>
          </button>

          <button
            onClick={() => handleAction('complexity', 'Complexity Analysis')}
            disabled={loading}
            className="flex items-center space-x-2 rounded-xl border border-slate-850 bg-slate-900/40 p-2.5 text-left text-xxs font-bold text-slate-300 hover:bg-brand-500/10 hover:text-brand-400 hover:border-brand-500/20 transition-all disabled:opacity-50"
          >
            <Cpu size={14} className="text-cyanCustom" />
            <span>Complexity Analysis</span>
          </button>

          <button
            onClick={() => handleAction('tips', 'Interview Tips')}
            disabled={loading}
            className="flex items-center space-x-2 rounded-xl border border-slate-850 bg-slate-900/40 p-2.5 text-left text-xxs font-bold text-slate-300 hover:bg-brand-500/10 hover:text-brand-400 hover:border-brand-500/20 transition-all disabled:opacity-50"
          >
            <HelpCircle size={14} className="text-emeraldCustom" />
            <span>Interview Tips</span>
          </button>
        </div>

        {/* Chat log */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col max-w-[85%] ${
                m.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
              }`}
            >
              {/* Message bubble */}
              <div 
                className={`rounded-2xl px-4 py-3 text-xs leading-relaxed border ${
                  m.sender === 'user'
                    ? 'bg-brand-500/10 border-brand-500/20 text-slate-200 rounded-tr-none'
                    : 'bg-slate-900/40 border-slate-850 text-slate-300 rounded-tl-none markdown-box'
                }`}
              >
                <ReactMarkdown>{m.text}</ReactMarkdown>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {loading && (
            <div className="mr-auto items-start flex items-center space-x-2 text-slate-500 bg-slate-900/20 border border-slate-850 rounded-2xl rounded-tl-none px-4 py-3 max-w-[150px]">
              <Loader2 className="animate-spin text-brand-500" size={14} />
              <span className="text-xxs font-bold animate-pulse">Mentor is thinking...</span>
            </div>
          )}

          {/* Errors log */}
          {error && (
            <div className="mx-auto rounded-lg bg-roseCustom/10 border border-roseCustom/20 p-3 text-xxs text-rose-400 flex items-center space-x-2 max-w-[90%]">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Footer form inputs */}
        <div className="border-t border-slate-800/80 p-4 bg-slate-950/20">
          <form onSubmit={handleSendCustomMessage} className="flex space-x-2.5">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything about the DSA logic..."
              className="flex-grow glass-input text-xs"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white hover:bg-brand-600 transition-all disabled:opacity-50 flex-shrink-0"
            >
              <Send size={14} />
            </button>
          </form>
        </div>

      </div>
    </>
  );
};

export default AiAssistant;
