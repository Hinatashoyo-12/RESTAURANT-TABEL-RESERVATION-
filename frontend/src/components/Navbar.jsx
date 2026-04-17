import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Utensils, LogOut, LayoutDashboard, Settings, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/20 px-4 sm:px-6 lg:px-8 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="bg-primary-600 p-2 rounded-xl group-hover:rotate-12 transition-transform duration-300 shadow-lg shadow-primary-500/20">
            <Utensils className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900">
            DineReserv
          </span>
        </Link>
        
        <div className="flex items-center space-x-1 sm:space-x-4">
          {user ? (
            <>
              <div className="hidden sm:flex items-center px-3 py-1.5 bg-slate-100/50 rounded-full text-sm font-medium text-slate-600 mr-2 border border-slate-200">
                <User className="w-4 h-4 mr-2 text-primary-600" />
                {user.name}
              </div>
              
              <Link 
                to={user.role === 'ADMIN' ? "/admin" : "/dashboard"} 
                className="p-2 text-slate-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                title="Dashboard"
              >
                {user.role === 'ADMIN' ? <Settings className="w-5 h-5" /> : <LayoutDashboard className="w-5 h-5" />}
              </Link>

              <button 
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 shadow-md shadow-slate-900/10 transition-all active:scale-95 text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center space-x-3">
              <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-primary-600 px-4 py-2 transition-colors">
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm">
                Join Now
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
