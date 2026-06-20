import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { 
  FileText, Upload, Trash2, Award, CheckCircle, AlertTriangle, 
  HelpCircle, RefreshCw, BarChart, FileCheck, Code2, 
  CalendarDays, Download, ExternalLink, ShieldCheck, ChevronRight
} from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { jsPDF } from 'jspdf';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';
import { TableSkeleton } from '../components/SkeletonLoader';

export const ResumeAnalyzer = () => {
  const { user } = useSelector((state) => state.auth);
  
  // API states
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [activeAnalysis, setActiveAnalysis] = useState(null);

  // Form states
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('MERN Stack Developer');
  const [resumeText, setResumeText] = useState('');
  const [formError, setFormError] = useState('');

  // Active Tab
  const [activeTab, setActiveTab] = useState('dashboard');

  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await api.getResumes();
      if (res.success) {
        setHistory(res.resumes);
        if (res.resumes.length > 0 && !activeAnalysis) {
          setActiveAnalysis(res.resumes[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load resume history:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // Drag & Drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf" || droppedFile.name.endsWith('.pdf') || droppedFile.name.endsWith('.docx')) {
        setFile(droppedFile);
        setFormError('');
      } else {
        setFormError('Please upload only PDF or DOCX resume files.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setFormError('');
    }
  };

  // Submit Analysis
  const handleAnalyze = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!file) {
      setFormError('Please select or drag-and-drop your resume file first.');
      return;
    }

    try {
      setSaveLoading(true);
      const payload = {
        fileName: file.name,
        fileSize: file.size,
        targetRole,
        text: resumeText
      };

      const res = await api.analyzeResume(payload);
      if (res.success) {
        setFile(null);
        setResumeText('');
        setActiveAnalysis(res.resume);
        // Refresh history
        const updatedHistory = await api.getResumes();
        if (updatedHistory.success) {
          setHistory(updatedHistory.resumes);
        }
        setActiveTab('dashboard');
      }
    } catch (err) {
      setFormError(err.message || 'Analysis failed. Please verify connection.');
    } finally {
      setSaveLoading(false);
    }
  };

  // Delete resume from history
  const handleDeleteRecord = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this resume analysis record from history?')) return;
    try {
      const res = await api.deleteResume(id);
      if (res.success) {
        setHistory(history.filter(r => r._id !== id));
        if (activeAnalysis?._id === id) {
          const remaining = history.filter(r => r._id !== id);
          setActiveAnalysis(remaining.length > 0 ? remaining[0] : null);
        }
      }
    } catch (err) {
      console.error('Delete resume record failed:', err.message);
    }
  };

  // Export report to PDF client-side using jsPDF
  const handleExportReportPDF = (report) => {
    if (!report) return;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
    });

    // Report Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(11, 15, 25);
    doc.text('Resume Quality & ATS Audit', 40, 55);

    // Target Role Details
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Target Job Role: ${report.targetRole}  |  File: ${report.fileName}`, 40, 75);
    doc.line(40, 85, 550, 85);

    // Score Table Grid
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(20, 20, 20);
    doc.text('Audit Scores Summary', 40, 110);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`ATS Optimization Score: ${report.atsScore || 0}/100`, 50, 130);
    doc.text(`Technical Skills Score: ${report.skillsScore || 0}/100`, 50, 145);
    doc.text(`Projects Quality Score: ${report.projectScore || 0}/100`, 50, 160);
    doc.text(`Structure Completeness: ${report.completenessScore || 0}/100`, 50, 175);
    doc.text(`Placement Readiness Score: ${report.readinessScore || 0}/100`, 50, 190);

    doc.line(40, 205, 550, 205);

    // Strengths
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Key Strengths & Format Positives', 40, 230);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    let strengthY = 250;
    (report.improvementReport?.strengths || ['Keyword formats optimized.']).forEach((str, i) => {
      doc.text(`• ${str}`, 50, strengthY);
      strengthY += 15;
    });

    // Weaknesses
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Identified Weak Areas', 40, strengthY + 15);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    let weakY = strengthY + 30;
    (report.improvementReport?.weaknesses || ['Missing certification tags.']).forEach((wk, i) => {
      doc.text(`• ${wk}`, 50, weakY);
      weakY += 15;
    });

    // Missing Skills
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Recommended Skills to Append', 40, weakY + 15);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const skillsListStr = (report.missingSkills || []).join(', ');
    doc.text(skillsListStr || 'None identified', 50, weakY + 30);

    // Certifications & Learning Path
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Suggested Learning Roadmap', 40, weakY + 55);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    let pathY = weakY + 70;
    (report.improvementReport?.learningPath || ['Complete DSA sheets.']).forEach((path, i) => {
      doc.text(`${i + 1}. ${path}`, 50, pathY);
      pathY += 15;
    });

    doc.save(`${report.fileName.toLowerCase().replace(/\./g, '-')}-report.pdf`);
  };

  // Recharts Chart Setup
  const getChartData = (report) => {
    if (!report) return [];
    return [
      { name: 'ATS compatibility', Score: report.atsScore, color: '#6366f1' },
      { name: 'Technical Skills', Score: report.skillsScore, color: '#10b981' },
      { name: 'Projects evaluation', Score: report.projectScore, color: '#3b82f6' },
      { name: 'Structure completeness', Score: report.completenessScore, color: '#ec4899' },
      { name: 'Placement Readiness', Score: report.readinessScore, color: '#f97316' }
    ];
  };

  const chartData = getChartData(activeAnalysis);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl flex items-center space-x-2">
          <FileCheck size={24} className="text-brand-400" />
          <span>AI Resume Analyzer</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload your resume and leverage AI scanners to audit your scores, keywords, and placement readiness.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side: Upload Zone & History */}
        <div className="space-y-6 lg:col-span-1 flex flex-col">
          
          {/* Upload Card */}
          <GlassCard className="p-5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-800/60 pb-2">
              Analyze Resume
            </h3>

            {formError && (
              <div className="rounded-lg bg-roseCustom/10 border border-roseCustom/20 p-2.5 text-4xs text-rose-400">
                {formError}
              </div>
            )}

            <form onSubmit={handleAnalyze} className="space-y-4">
              {/* Role Select */}
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-500 uppercase">Target Job Track</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="glass-input text-xxs w-full bg-slate-950 cursor-pointer"
                >
                  <option value="MERN Stack Developer">MERN Stack Developer</option>
                  <option value="Java Developer">Java Developer</option>
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="Product Manager">Product Manager</option>
                </select>
              </div>

              {/* Drag Drop Field */}
              <div 
                className={`relative border border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                  dragActive ? 'border-brand-500 bg-brand-500/5' : 'border-slate-800 bg-slate-950/20 hover:border-slate-700'
                }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('resume-file-input').click()}
              >
                <input
                  id="resume-file-input"
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.docx"
                  className="hidden"
                />
                
                <Upload size={22} className="mx-auto text-slate-500" />
                
                {file ? (
                  <div className="mt-2 text-xxs font-bold text-brand-400 truncate">
                    📄 {file.name}
                  </div>
                ) : (
                  <div className="mt-2 space-y-1">
                    <p className="text-xxs font-bold text-slate-300">Drag file or click</p>
                    <p className="text-4xs text-slate-500">Supports PDF/DOCX (max 5MB)</p>
                  </div>
                )}
              </div>

              {/* Paste Resume Text */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-4xs font-bold text-slate-500 uppercase">Resume Content (Optional)</label>
                  <span className="text-4xs text-slate-600">Pasted for AI analysis</span>
                </div>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste resume content here for deep keyword audit..."
                  className="glass-input text-4xs font-mono w-full h-16 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={saveLoading || !file}
                className="glass-btn-primary w-full text-xxs py-2 flex items-center justify-center space-x-1 shadow-none disabled:opacity-50"
              >
                {saveLoading ? (
                  <>
                    <RefreshCw className="animate-spin" size={12} />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <span>Submit Audit</span>
                )}
              </button>
            </form>
          </GlassCard>

          {/* History Card */}
          <GlassCard className="p-5 flex-1 flex flex-col min-h-[250px]">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-800/60 pb-2 mb-3">
              Upload History
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[300px]">
              {loading ? (
                <div className="space-y-2">
                  <div className="h-10 bg-slate-800/20 rounded-xl animate-pulse"></div>
                  <div className="h-10 bg-slate-800/20 rounded-xl animate-pulse"></div>
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-8 text-slate-600 text-xxs">No upload history.</div>
              ) : (
                history.map((record) => (
                  <button
                    key={record._id}
                    onClick={() => {
                      setActiveAnalysis(record);
                      setActiveTab('dashboard');
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                      activeAnalysis?._id === record._id
                        ? 'bg-brand-500/10 border-brand-500/35 text-brand-400'
                        : 'bg-slate-950/25 border-slate-900 text-slate-450 hover:border-slate-800'
                    }`}
                  >
                    <div className="truncate pr-1.5 space-y-0.5">
                      <p className="text-4xs font-bold text-slate-200 truncate">{record.fileName}</p>
                      <div className="flex items-center space-x-2 text-5xs text-slate-500 font-semibold">
                        <span>{record.targetRole.split(' ')[0]}</span>
                        <span>•</span>
                        <span>ATS: {record.atsScore}%</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={(e) => handleDeleteRecord(record._id, e)}
                      className="p-1 rounded-lg hover:bg-roseCustom/10 text-slate-600 hover:text-rose-400 transition-all flex-shrink-0"
                    >
                      <Trash2 size={11} />
                    </button>
                  </button>
                ))
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Analysis Display Panels */}
        <div className="lg:col-span-3 space-y-6">
          {activeAnalysis ? (
            <>
              {/* Tab Navigation */}
              <div className="flex flex-wrap gap-1 border-b border-slate-800/80 pb-px">
                {[
                  { id: 'dashboard', label: 'Scores Dashboard' },
                  { id: 'weakness', label: 'Weak Sections' },
                  { id: 'gaps', label: 'Keyword Gap Check' },
                  { id: 'recommendations', label: 'AI Recommendations' },
                  { id: 'report', label: 'Improvement Report' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3 text-xs font-bold border-b-2 transition-all px-4 ${
                      activeTab === tab.id
                        ? 'border-brand-500 text-brand-400 font-extrabold'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Scores Dashboard */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* circular progress gauge - ATS Score */}
                    <GlassCard className="flex flex-col items-center justify-center p-6 text-center">
                      <p className="text-xxs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-850 pb-2 w-full">
                        Overall ATS Score
                      </p>
                      
                      <div className="relative my-4 flex h-32 w-32 items-center justify-center">
                        <svg className="h-full w-full -rotate-90">
                          <circle cx="64" cy="64" r="50" className="stroke-slate-900 fill-none" strokeWidth="10" />
                          <circle 
                            cx="64" 
                            cy="64" 
                            r="50" 
                            className="stroke-brand-500 fill-none transition-all duration-1000" 
                            strokeWidth="10" 
                            strokeDasharray={314}
                            strokeDashoffset={314 - (314 * activeAnalysis.atsScore) / 100}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-2xl font-extrabold text-white">{activeAnalysis.atsScore}%</span>
                          <span className="text-5xs font-bold text-slate-500 uppercase">Match Quality</span>
                        </div>
                      </div>
                      
                      <p className="text-4xs text-slate-500 italic mt-1 leading-relaxed">
                        {activeAnalysis.atsScore >= 75 
                          ? '✅ Solid keyword frequency. High chance of passing recruiter screening filters.'
                          : '⚠️ Weak keyword density. Recommend adding core skills to bypass automated filters.'}
                      </p>
                    </GlassCard>

                    {/* circular progress gauge - Readiness Score */}
                    <GlassCard className="flex flex-col items-center justify-center p-6 text-center border-l-4 border-l-orange-500">
                      <p className="text-xxs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-850 pb-2 w-full">
                        Placement Readiness
                      </p>

                      <div className="relative my-4 flex h-32 w-32 items-center justify-center">
                        <svg className="h-full w-full -rotate-90">
                          <circle cx="64" cy="64" r="50" className="stroke-slate-900 fill-none" strokeWidth="10" />
                          <circle 
                            cx="64" 
                            cy="64" 
                            r="50" 
                            className="stroke-orange-500 fill-none transition-all duration-1000" 
                            strokeWidth="10" 
                            strokeDasharray={314}
                            strokeDashoffset={314 - (314 * activeAnalysis.readinessScore) / 100}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-2xl font-extrabold text-white">{activeAnalysis.readinessScore}%</span>
                          <span className="text-5xs font-bold text-slate-500 uppercase">Solve + CV Weight</span>
                        </div>
                      </div>

                      <p className="text-4xs text-slate-500 italic mt-1 leading-relaxed">
                        Readiness aggregates resume quality, sheets completed, streaks, and calendar scheduling activity.
                      </p>
                    </GlassCard>

                    {/* overall completion checklist */}
                    <GlassCard className="p-5 flex flex-col justify-between">
                      <p className="text-xxs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-850 pb-2">
                        Audit Checklist status
                      </p>
                      
                      <div className="space-y-3.5 my-3 text-xxs font-semibold">
                        <div className="flex items-center justify-between text-slate-350">
                          <span>ATS Keyword Match</span>
                          <span className={activeAnalysis.atsScore >= 70 ? 'text-emeraldCustom' : 'text-slate-500'}>
                            {activeAnalysis.atsScore >= 70 ? 'Pass' : 'Weak'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-350">
                          <span>Technical Skill Match</span>
                          <span className={activeAnalysis.skillsScore >= 70 ? 'text-emeraldCustom' : 'text-slate-500'}>
                            {activeAnalysis.skillsScore >= 70 ? 'Good' : 'Medium'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-350">
                          <span>Projects Quality</span>
                          <span className={activeAnalysis.projectScore >= 60 ? 'text-emeraldCustom' : 'text-slate-500'}>
                            {activeAnalysis.projectScore >= 60 ? 'Complete' : 'Optimize'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-350">
                          <span>Header & Formatting</span>
                          <span className={activeAnalysis.completenessScore >= 80 ? 'text-emeraldCustom' : 'text-slate-500'}>
                            {activeAnalysis.completenessScore >= 80 ? 'ATS Friendly' : 'Check Layout'}
                          </span>
                        </div>
                      </div>
                      
                      <span className="text-5xs uppercase tracking-widest text-slate-500 font-extrabold block text-center pt-2">
                        Audit File: {activeAnalysis.fileName}
                      </span>
                    </GlassCard>
                  </div>

                  {/* bar chart showing comparison scores */}
                  <GlassCard className="p-6 space-y-4">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-850 pb-2">
                      Score Breakdown Chart
                    </h3>
                    
                    <div className="w-full h-[230px] pt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                          <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={[0, 100]} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                            labelStyle={{ color: '#94a3b8', fontWeight: 650, fontSize: 11 }}
                            itemStyle={{ fontSize: 11 }}
                          />
                          <Bar dataKey="Score" radius={[6, 6, 0, 0]}>
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </RechartsBarChart>
                      </ResponsiveContainer>
                    </div>
                  </GlassCard>
                </div>
              )}

              {/* Tab 2: Weak Sections */}
              {activeTab === 'weakness' && (
                <GlassCard className="p-6 space-y-6 animate-fade-in">
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-850 pb-2">
                    Weak Sections & Optimization Tips
                  </h3>

                  {activeAnalysis.weakSections && activeAnalysis.weakSections.length > 0 ? (
                    <div className="space-y-4">
                      {activeAnalysis.weakSections.map((ws, i) => (
                        <div key={i} className="flex items-start space-x-3 p-4 rounded-xl border border-slate-850 bg-slate-950/20 hover:border-slate-800 transition-all">
                          <AlertTriangle className="text-amber-500 mt-0.5 flex-shrink-0" size={16} />
                          <div className="space-y-1">
                            <h4 className="text-xxs font-extrabold text-white uppercase tracking-wider">{ws.section}</h4>
                            <p className="text-xs text-slate-350"><strong className="text-slate-200">Issue:</strong> {ws.issue}</p>
                            <p className="text-xs text-brand-350 mt-1"><strong className="text-brand-400">Action:</strong> {ws.suggestion}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 text-slate-500 text-xs flex flex-col items-center justify-center space-y-2">
                      <ShieldCheck size={32} className="text-emeraldCustom" />
                      <p className="font-bold">Perfect Page Structure!</p>
                      <p className="text-xxs text-slate-600">No weak layout components detected. Resume format satisfies general standards.</p>
                    </div>
                  )}
                </GlassCard>
              )}

              {/* Tab 3: Keyword Gaps */}
              {activeTab === 'gaps' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                  {/* Skill Gap Cards */}
                  <GlassCard className="p-6 space-y-4">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-850 pb-2 flex items-center space-x-2">
                      <Award size={14} className="text-roseCustom" />
                      <span>Missing Career Skills</span>
                    </h3>
                    <p className="text-xxs text-slate-500 leading-relaxed font-semibold">
                      These technical core skills were not found inside your resume keywords. We suggest adding projects or tags referencing them.
                    </p>
                    
                    <div className="flex flex-wrap gap-2 pt-2">
                      {activeAnalysis.missingSkills && activeAnalysis.missingSkills.length > 0 ? (
                        activeAnalysis.missingSkills.map((sk) => (
                          <span key={sk} className="text-xxs font-bold px-2.5 py-1 border border-roseCustom/20 bg-roseCustom/5 text-roseCustom rounded-xl">
                            + {sk}
                          </span>
                        ))
                      ) : (
                        <span className="text-xxs text-slate-500 italic">No missing skills detected. Keyword formatting is optimized.</span>
                      )}
                    </div>
                  </GlassCard>

                  {/* Suggested Keywords */}
                  <GlassCard className="p-6 space-y-4">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-850 pb-2 flex items-center space-x-2">
                      <Code2 size={14} className="text-brand-400" />
                      <span>Recommended ATS Keywords</span>
                    </h3>
                    <p className="text-xxs text-slate-500 leading-relaxed font-semibold">
                      Ensure these terms are embedded inside your skills grid to rank higher on ATS candidate screening bots.
                    </p>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {activeAnalysis.suggestedKeywords && activeAnalysis.suggestedKeywords.length > 0 ? (
                        activeAnalysis.suggestedKeywords.map((kw) => (
                          <span key={kw} className="text-xxs font-bold px-2.5 py-1 border border-slate-800 bg-slate-900 text-slate-350 rounded-xl">
                            {kw}
                          </span>
                        ))
                      ) : (
                        <span className="text-xxs text-slate-500 italic">None suggested.</span>
                      )}
                    </div>
                  </GlassCard>

                  {/* Suggested Projects */}
                  <GlassCard className="p-6 md:col-span-2 space-y-4">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-850 pb-2 flex items-center space-x-2">
                      <FileText size={14} className="text-cyanCustom" />
                      <span>Suggested Portfolio Projects</span>
                    </h3>
                    <p className="text-xxs text-slate-500 leading-relaxed font-semibold">
                      Based on your target role (**{activeAnalysis.targetRole}**), consider building one of these portfolio additions to double your score.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                      {activeAnalysis.suggestedProjects && activeAnalysis.suggestedProjects.map((p, i) => (
                        <div key={i} className="p-3 border border-slate-850 bg-slate-950/20 rounded-xl space-y-1.5 hover:border-slate-800 transition-all flex flex-col justify-between">
                          <p className="text-xxs font-extrabold text-slate-200">{p}</p>
                          <span className="text-5xs uppercase tracking-wider text-brand-400 font-extrabold">Build Target Project</span>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              )}

              {/* Tab 4: AI Recommendations */}
              {activeTab === 'recommendations' && (
                <div className="space-y-6 animate-fade-in">
                  {/* summary rewrite */}
                  <GlassCard className="p-6 space-y-3">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-850 pb-2">
                      AI Optimized Resume Summary
                    </h3>
                    <p className="text-xxs text-slate-500 leading-relaxed font-semibold">
                      Copy and paste this dynamic summary at the top of your resume. It incorporates your Code2Hire solve statistics automatically.
                    </p>
                    <div className="p-4 rounded-xl border border-slate-850 bg-slate-950/40 text-xs italic text-slate-300 leading-relaxed select-all cursor-pointer">
                      "{activeAnalysis.recommendations?.summary}"
                    </div>
                  </GlassCard>

                  {/* Bullet rewrites & Verbs */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <GlassCard className="p-5 md:col-span-2 space-y-4">
                      <h4 className="text-xxs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-850 pb-2">
                        Project & Work Description Bullets
                      </h4>
                      <ul className="space-y-3 list-disc pl-4 text-xxs text-slate-350 leading-relaxed font-medium">
                        {(activeAnalysis.recommendations?.projectDescriptions || []).map((desc, i) => (
                          <li key={i}>{desc}</li>
                        ))}
                      </ul>
                    </GlassCard>

                    <GlassCard className="p-5 space-y-4">
                      <h4 className="text-xxs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-850 pb-2">
                        Strong Action Verbs
                      </h4>
                      <p className="text-5xs text-slate-500 font-semibold uppercase tracking-wider">
                        Start your description sentences with these ATS-friendly triggers:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {(activeAnalysis.recommendations?.verbs || []).map((verb) => (
                          <span key={verb} className="text-5xs font-bold px-2 py-0.5 border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 rounded">
                            {verb}
                          </span>
                        ))}
                      </div>
                    </GlassCard>
                  </div>
                </div>
              )}

              {/* Tab 5: Improvement Report */}
              {activeTab === 'report' && (
                <GlassCard className="p-6 space-y-6 animate-fade-in flex flex-col">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest">
                      Resume Improvement Audit Checklist
                    </h3>
                    
                    <button
                      onClick={() => handleExportReportPDF(activeAnalysis)}
                      className="glass-btn-primary py-2 px-4 text-3xs flex items-center space-x-1.5 shadow-none"
                    >
                      <Download size={12} />
                      <span>Download PDF Report</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    {/* Strengths & Certifications */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <p className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Audit Strengths</p>
                        <ul className="space-y-1 list-disc pl-4 text-slate-350">
                          {(activeAnalysis.improvementReport?.strengths || []).map((st, i) => (
                            <li key={i}>{st}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Recommended Certifications</p>
                        <div className="space-y-2">
                          {(activeAnalysis.improvementReport?.certifications || []).map((cert, i) => (
                            <div key={i} className="flex items-center space-x-2 text-slate-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
                              <span>{cert}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Weaknesses & Learning Path */}
                    <div className="space-y-4 border-t border-slate-800/40 pt-4 md:border-t-0 md:pt-0">
                      <div className="space-y-2">
                        <p className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Audit Weaknesses</p>
                        <ul className="space-y-1 list-disc pl-4 text-slate-350">
                          {(activeAnalysis.improvementReport?.weaknesses || []).map((wk, i) => (
                            <li key={i}>{wk}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Learning Pathway targets</p>
                        <div className="space-y-3">
                          {(activeAnalysis.improvementReport?.learningPath || []).map((lp, i) => (
                            <div key={i} className="flex items-start space-x-2 text-slate-450 font-semibold leading-relaxed text-xxs">
                              <span className="text-brand-400 font-extrabold">{i+1}.</span>
                              <span>{lp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              )}
            </>
          ) : (
            <div className="glass-panel rounded-2xl p-16 text-center text-slate-500 space-y-4">
              <FileText className="mx-auto text-slate-800 animate-pulse" size={60} />
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-400">ATS Audit Panel Inactive</h3>
                <p className="text-xs text-slate-650 max-w-[340px] mx-auto leading-relaxed">
                  Select a past resume file from history, or upload your current developer resume in the side analyzer panel to run keyword matches and check placement readiness.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
      
    </div>
  );
};

export default ResumeAnalyzer;
