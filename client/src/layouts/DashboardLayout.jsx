import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api } from '../services/api';
import { loginSuccess, logout, setLoading } from '../redux/authSlice';
import { Loader2 } from 'lucide-react';

export const DashboardLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token, loading } = useSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!token) {
        dispatch(setLoading(false));
        navigate('/login');
        return;
      }

      try {
        dispatch(setLoading(true));
        const data = await api.getProfile();
        if (data.success) {
          dispatch(loginSuccess({ token, user: data.user }));
        } else {
          dispatch(logout());
          navigate('/login');
        }
      } catch (err) {
        console.error('Failed to authenticate session:', err.message);
        dispatch(logout());
        navigate('/login');
      } finally {
        dispatch(setLoading(false));
      }
    };

    if (!user) {
      fetchUserData();
    } else {
      dispatch(setLoading(false));
    }
  }, [user, token, dispatch, navigate]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (loading && !user) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-darkBg text-slate-200">
        <Loader2 className="animate-spin text-brand-500 mb-4" size={48} />
        <p className="text-sm font-semibold tracking-wide text-slate-400 animate-pulse">
          Loading preparation portal...
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-darkBg">
      {/* Sidebar navigation */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main viewport */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Navbar */}
        <Navbar toggleSidebar={toggleSidebar} />

        {/* Content body */}
        <main className="flex-1 overflow-y-auto bg-slate-900/10 p-6 md:p-8 flex flex-col justify-between">
          <div className="mx-auto max-w-7xl w-full flex-grow">
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
