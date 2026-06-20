import React from 'react';
import { Github, Linkedin, Globe } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-8 border-t border-slate-800/40 bg-slate-950/20 backdrop-blur-md py-4 px-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center space-x-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500">
          <span className="font-bold text-white text-xs">C</span>
        </div>
        <span className="text-xs font-bold text-slate-400">
          Code2Hire &copy; 2026
        </span>
      </div>

      <p className="text-xs text-slate-500 font-medium">
        Built with ❤️ by{' '}
        <a
          href="https://frolicking-crumble-45a0e7.netlify.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-400 hover:text-brand-300 font-semibold transition-colors"
        >
          Shitanshu Shekhar
        </a>
      </p>

      {/* Social links */}
      <div className="flex items-center space-x-4">
        <a
          href="https://github.com/Shitanshu-Shekhar"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-500 hover:text-white transition-colors"
          title="GitHub Profile"
        >
          <Github size={15} />
        </a>
        <a
          href="https://www.linkedin.com/in/shitanshu-shekhar-52a170333/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-500 hover:text-indigo-400 transition-colors"
          title="LinkedIn"
        >
          <Linkedin size={15} />
        </a>
        <a
          href="https://frolicking-crumble-45a0e7.netlify.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-500 hover:text-emeraldCustom transition-colors"
          title="Developer Portfolio"
        >
          <Globe size={15} />
        </a>
      </div>
    </footer>
  );
};

export default Footer;
