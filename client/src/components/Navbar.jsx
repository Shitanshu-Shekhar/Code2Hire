import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Menu, Flame, LogOut, User, Bell } from 'lucide-react';
import { logout } from '../redux/authSlice';

export const Navbar = ({ toggleSidebar }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800 border-opacity-60 bg-darkBg/80 px-6 backdrop-blur-md">
      {/* Left items */}
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div className="hidden sm:block">
          <h1 className="text-lg font-semibold text-white">Dashboard</h1>
        </div>
      </div>

      {/* Right items */}
      <div className="flex items-center space-x-6">
        {/* Streak indicator */}
        {user && (
          <div 
            className="flex items-center space-x-1.5 rounded-full bg-orange-500/10 px-3.5 py-1.5 border border-orange-500/20 shadow-neonCyan/5 cursor-pointer hover:bg-orange-500/15 transition-all"
            title="Your Daily Preparation Streak!"
          >
            <Flame className="text-orange-500 fill-orange-500" size={16} />
            <span className="text-sm font-bold text-orange-400">{user.streak || 0} Days</span>
          </div>
        )}

        {/* Notifications Icon Placeholder */}
        <button className="relative rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
          <Bell size={18} />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-brand-500 animate-pulse"></span>
        </button>

        {/* User Dropdown */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-2.5 rounded-full border border-slate-800 border-opacity-80 p-0.5 pr-3 hover:bg-slate-800/40 transition-all focus:outline-none"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 text-sm font-bold text-white uppercase">
                {user.name ? user.name[0] : 'U'}
              </div>
              <span className="hidden text-sm font-semibold text-slate-300 md:block">
                {user.name}
              </span>
            </button>

            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2.5 w-48 origin-top-right rounded-xl border border-slate-800 border-opacity-80 bg-slate-900 p-1.5 shadow-lg ring-1 ring-black ring-opacity-5 z-20">
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800/80 hover:text-white transition-all"
                  >
                    <User size={16} />
                    <span>My Profile</span>
                  </Link>
                  <hr className="my-1 border-slate-800" />
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 transition-all"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
