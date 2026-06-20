import React from 'react';
import { Mail, Github, Linkedin, Globe, Phone, MapPin, Award, BookOpen, Terminal, Sparkles } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export const About = () => {
  const technicalSkills = [
    { category: 'Languages', items: ['Java', 'Python', 'JavaScript', 'HTML5', 'CSS3', 'SQL'] },
    { category: 'Frameworks & Libraries', items: ['Spring Boot', 'Hibernate', 'React.js', 'Express.js', 'Node.js', 'Redux Toolkit', 'Tailwind CSS'] },
    { category: 'Databases & Tools', items: ['MongoDB', 'MySQL', 'Git & GitHub', 'Postman API', 'Docker', 'AWS Basic'] },
    { category: 'Computer Science Core', items: ['Data Structures & Algorithms', 'Object-Oriented Programming (OOPs)', 'Database Management Systems (DBMS)', 'Software Engineering'] }
  ];

  const highlightedProjects = [
    {
      title: 'Code2Hire Preparation Portal',
      description: 'A full-stack placement portal helping students track DSA questions (300+ problems), manage contest calendars, write markdown study logs, and review progress metrics.',
      tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Redux', 'Tailwind CSS', 'Gemini AI']
    },
    {
      title: 'AI Resume Analyzer & ATS Score Evaluator',
      description: 'Built a dynamic analyzer scoring resume formatting, keywords, and structural sections. Integrates profile solves to compile a Placement Readiness metric.',
      tech: ['Node.js', 'Mongoose', 'React.js', 'Recharts', 'jsPDF', 'Google Gemini Pro API']
    },
    {
      title: 'Spring Boot Microservices Backend',
      description: 'Developing service architecture endpoints with gateway controls, secure Spring JWT filters, and relational database Hibernate entities.',
      tech: ['Java', 'Spring Boot', 'Spring Security', 'Hibernate', 'PostgreSQL', 'Docker']
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl flex items-center space-x-2">
          <Terminal size={24} className="text-brand-400" />
          <span>About Developer</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Learn about the developer behind Code2Hire and explore their technical profile.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Personal Card */}
        <div className="space-y-6 lg:col-span-1">
          <GlassCard className="flex flex-col items-center text-center p-6 border-t-4 border-t-brand-500">
            {/* Avatar Placeholder / Initials */}
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 text-3xl font-extrabold text-white shadow-neonViolet">
              SS
            </div>

            <h2 className="text-xl font-extrabold text-white mt-4">Shitanshu Shekhar</h2>
            <p className="text-xs text-brand-400 font-bold mt-1">Computer Science Engineering Student</p>
            <p className="text-xxs text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Java & MERN Developer</p>

            <p className="text-xs text-slate-405 leading-relaxed mt-4 px-2">
              Passionate software developer focused on building scalable applications and helping students prepare for placements through technology.
            </p>

            {/* Contacts list */}
            <div className="w-full border-t border-slate-800/60 pt-4 mt-6 space-y-3 text-left text-xs">
              <div className="flex items-center space-x-3 text-slate-400">
                <Mail size={14} className="text-brand-400" />
                <span>shitanshu.shekhar.connect@gmail.com</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-400">
                <MapPin size={14} className="text-brand-400" />
                <span>India</span>
              </div>
            </div>

            {/* Social badges */}
            <div className="grid grid-cols-3 gap-2 w-full mt-6">
              <a
                href="https://github.com/Shitanshu-Shekhar"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-1.5 rounded-xl border border-slate-850 bg-slate-900/40 p-2 text-xxs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
              >
                <Github size={12} />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/shitanshu-shekhar-52a170333/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-1.5 rounded-xl border border-slate-850 bg-slate-900/40 p-2 text-xxs font-bold text-slate-300 hover:bg-slate-800 hover:text-indigo-400 transition-all"
              >
                <Linkedin size={12} />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://frolicking-crumble-45a0e7.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-1.5 rounded-xl border border-slate-850 bg-slate-900/40 p-2 text-xxs font-bold text-slate-300 hover:bg-slate-800 hover:text-emeraldCustom transition-all"
              >
                <Globe size={12} />
                <span>Portfolio</span>
              </a>
            </div>
          </GlassCard>

          {/* Quick learning status panel */}
          <GlassCard className="p-5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center space-x-2 border-b border-slate-800/60 pb-2">
              <Sparkles size={14} className="text-brand-400" />
              <span>Current Focus</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500 mt-1.5"></span>
                <p className="text-slate-400">Mastering **Spring Boot microservices** registries, config servers, and Eureka networks.</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500 mt-1.5"></span>
                <p className="text-slate-400">Solving high-difficulty DSA trees and partition dynamic programming structures.</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Skills & Projects */}
        <div className="lg:col-span-2 space-y-6">
          {/* Skills Grid */}
          <GlassCard className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center space-x-2">
              <BookOpen size={16} className="text-cyanCustom" />
              <span>Core Tech Skills</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {technicalSkills.map((sk, idx) => (
                <div key={idx} className="border border-slate-800/50 p-4 rounded-xl bg-slate-950/20">
                  <h4 className="text-xs font-extrabold text-brand-400">{sk.category}</h4>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {sk.items.map((item) => (
                      <span
                        key={item}
                        className="text-4xs font-bold px-2 py-0.5 bg-slate-900 border border-slate-800/80 text-slate-300 rounded-md"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Highlighted Projects */}
          <GlassCard className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center space-x-2">
              <Award size={16} className="text-emeraldCustom" />
              <span>Core Development Projects</span>
            </h3>

            <div className="space-y-4 pt-2">
              {highlightedProjects.map((p, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-850 bg-slate-900/10 hover:border-slate-800 transition-all space-y-2">
                  <h4 className="text-xs font-extrabold text-slate-100">{p.title}</h4>
                  <p className="text-xxs text-slate-400 leading-relaxed font-medium">{p.description}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {p.tech.map((t) => (
                      <span
                        key={t}
                        className="text-4xs font-bold px-1.5 py-0.2 border border-slate-800/40 bg-slate-950/40 text-slate-500 rounded"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default About;
