import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Code, 
  Calendar, 
  BookMarked, 
  Flame, 
  BarChart, 
  Trophy, 
  Briefcase,
  Users,
  CheckCircle2
} from 'lucide-react';
import Footer from '../components/Footer';

export const LandingPage = () => {
  const features = [
    {
      title: 'DSA Sheet Tracker',
      desc: 'Work through Striver SDE, Blind 75, and LeetCode Top 150 sheets with progress mapping.',
      icon: Code,
      color: 'text-brand-400 bg-brand-500/10'
    },
    {
      title: 'Contest Calendar',
      desc: 'Sync competitive coding schedules from LeetCode, Codeforces, CodeChef, and AtCoder automatically.',
      icon: Calendar,
      color: 'text-cyanCustom bg-cyanCustom/10'
    },
    {
      title: 'Markdown Notes',
      desc: 'Maintain rich code notes with live preview formatting and direct PDF export.',
      icon: BookMarked,
      color: 'text-emeraldCustom bg-emeraldCustom/10'
    },
    {
      title: 'Streak & Badges',
      desc: 'Earn 7-day, 30-day, and problem volume achievement badges to gamify consistency.',
      icon: Flame,
      color: 'text-orange-400 bg-orange-500/10'
    },
    {
      title: 'Preparation Analytics',
      desc: 'Review weekly solve trends, difficulty distributions, and topic performance diagnostics.',
      icon: BarChart,
      color: 'text-pink-400 bg-pink-500/10'
    },
    {
      title: 'Leaderboard',
      desc: 'Climb ranks on a global student leaderboard, tracking total solves and active consistency.',
      icon: Trophy,
      color: 'text-yellow-400 bg-yellow-500/10'
    }
  ];

  const stats = [
    { val: '30,000+', label: 'Problems Solved', icon: Code },
    { val: '4,500+', label: 'Daily Streaks Saved', icon: Flame },
    { val: '800+', label: 'Students Placed', icon: Briefcase },
    { val: '12,000+', label: 'Active Users', icon: Users }
  ];

  const testimonials = [
    {
      quote: "Code2Hire was a game changer for my prep. Marking Strivers SDE sheet and tracking the stats kept me motivated.",
      author: "Aditya Sharma",
      role: "SDE-1 at Amazon",
      college: "BITS Pilani"
    },
    {
      quote: "The contest calendar consolidated everything. I never missed a Codeforces Div 3 round. Highly recommend the PDF notes feature!",
      author: "Sneha Patel",
      role: "Software Engineer at Google",
      college: "DTU Delhi"
    }
  ];

  return (
    <div className="min-h-screen bg-darkBg text-slate-200 selection:bg-brand-500/35 selection:text-white">
      {/* Navbar header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/40 bg-darkBg/80 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-neonViolet">
              <span className="font-bold text-white text-lg">C</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Code2<span className="text-brand-400">Hire</span>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-all">
              Sign In
            </Link>
            <Link to="/register" className="glass-btn-primary py-2 px-4 text-sm shadow-none">
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="relative overflow-hidden py-24 px-6 text-center">
        {/* Glowing background blurs */}
        <div className="absolute top-1/4 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-500/10 blur-[120px] animate-pulse-slow"></div>
        <div className="absolute top-1/3 left-1/3 -z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-cyanCustom/5 blur-[120px]"></div>

        <div className="mx-auto max-w-4xl space-y-8 animate-fade-in">
          <div className="inline-flex items-center space-x-2.5 rounded-full border border-brand-500/30 bg-brand-500/5 px-4 py-1.5 text-sm font-medium text-brand-300">
            <span>✨ Code2Hire Placement preparation portal v1.0</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl font-sans leading-none">
            Level Up Your <br/>
            <span className="text-gradient-primary">Placement Preparation</span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg text-slate-400 sm:text-xl">
            Track curated DSA sheets, manage competitive coding calendars, save structured markdown logs, and unlock dynamic analytics. Everything you need to crack your dream interview.
          </p>

          <div className="flex flex-col items-center justify-center space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
            <Link to="/register" className="glass-btn-primary flex items-center space-x-2 px-7 py-3.5">
              <span>Get Started Now</span>
              <ArrowRight size={18} />
            </Link>
            <a href="#features" className="glass-btn-secondary px-7 py-3.5">
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Statistics section */}
      <section className="border-y border-slate-800/40 bg-slate-950/20 py-16 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div key={idx} className="text-center space-y-2">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/50 text-brand-400">
                    <Icon size={20} />
                  </div>
                  <p className="text-3xl font-extrabold text-white md:text-4xl">{s.val}</p>
                  <p className="text-sm text-slate-500 font-medium">{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features section */}
      <section id="features" className="py-24 px-6">
        <div className="mx-auto max-w-7xl space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Engineered for Placement Excellence
            </h2>
            <p className="mx-auto max-w-2xl text-slate-400">
              A comprehensive toolkit tailored for students, helping you maintain consistency and master computer science fundamentals.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, idx) => {
              const Icon = f.icon;
              return (
                <div key={idx} className="glass-panel group relative rounded-2xl p-8 hover:translate-y-[-4px]">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${f.color} mb-6 transition-all group-hover:scale-110`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials section */}
      <section className="bg-slate-950/20 py-24 px-6 border-t border-slate-800/40">
        <div className="mx-auto max-w-7xl space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Trusted by Top Engineers
            </h2>
            <p className="mx-auto max-w-2xl text-slate-400">
              See how Code2Hire helps students land roles in global technology companies.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {testimonials.map((t, idx) => (
              <div key={idx} className="glass-panel rounded-2xl p-8 flex flex-col justify-between space-y-6">
                <p className="text-base text-slate-300 italic">
                  "{t.quote}"
                </p>
                <div className="flex items-center space-x-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 font-bold uppercase">
                    {t.author[0]}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{t.author}</h4>
                    <p className="text-xs text-slate-500 font-medium">{t.role} • {t.college}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="relative overflow-hidden py-24 px-6 text-center border-t border-slate-800/40">
        <div className="absolute inset-0 -z-10 h-full w-full bg-gradient-to-t from-brand-950/20 to-transparent"></div>
        <div className="mx-auto max-w-3xl space-y-8">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Crack Your Placement Season
          </h2>
          <p className="text-lg text-slate-400">
            Sign up now to build your preparation dashboards, maintain your coding streaks, and stand out in interviews.
          </p>
          <div>
            <Link to="/register" className="glass-btn-primary px-8 py-4 inline-flex items-center space-x-2">
              <span>Register for Code2Hire</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="px-6 pb-6">
        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;
