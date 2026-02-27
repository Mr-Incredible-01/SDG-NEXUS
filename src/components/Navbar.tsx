import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { LayoutDashboard, PlusCircle, Search, BarChart3, LogOut, Globe2, Zap } from 'lucide-react';
import { cn } from '../utils/cn';

const Navbar = () => {
  const { user, profile, isDemo } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (isDemo) {
      localStorage.removeItem('sdg_nexus_demo');
      localStorage.removeItem('sdg_nexus_projects');
      localStorage.removeItem('sdg_nexus_contributions');
      window.location.href = '/';
      return;
    }
    await signOut(auth);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Globe2 className="h-8 w-8 text-emerald-600" />
            <span className="text-xl font-bold tracking-tight text-slate-900">SDG Nexus</span>
          </Link>

          <div className="flex items-center gap-6">
            {user ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                
                {profile?.role === 'NGO' && (
                  <Link 
                    to="/create-project" 
                    className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Create Project
                  </Link>
                )}

                <Link 
                  to="/browse" 
                  className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors"
                >
                  <Search className="h-4 w-4" />
                  Browse
                </Link>

                <Link 
                  to="/analytics" 
                  className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors"
                >
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </Link>

                <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-slate-900">{profile?.name}</span>
                    <span className="text-xs text-slate-500">{profile?.role}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => window.location.href = '/signup?demo=true'}
                  className="flex items-center gap-1 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  <Zap className="h-4 w-4" />
                  Quick Demo
                </button>
                <Link 
                  to="/login" 
                  className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors"
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 transition-all active:scale-95"
                >
                  Join Nexus
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
