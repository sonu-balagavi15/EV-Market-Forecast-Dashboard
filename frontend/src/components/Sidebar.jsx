import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, Lightbulb, UploadCloud, Moon, Sun, Zap } from 'lucide-react';

const Sidebar = ({ darkMode, setDarkMode }) => {
  const navItems = [
    { name: 'Overview', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Forecast', path: '/forecast', icon: <TrendingUp size={20} /> },
    { name: 'Insights', path: '/insights', icon: <Lightbulb size={20} /> },
    { name: 'Data Engine', path: '/upload', icon: <UploadCloud size={20} /> },
  ];

  return (
    <div className="w-64 glass-panel flex flex-col transition-colors duration-300 relative z-20">
      <div className="h-20 flex items-center px-6">
        <div className="p-2 bg-primary-500/10 rounded-lg mr-3 shadow-inner border border-primary-500/20">
          <Zap className="text-primary-500" size={24} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
          EV <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">Analytics</span>
        </h1>
      </div>
      
      <div className="px-4 pb-2">
        <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2 px-2">Menu</p>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-3 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                isActive
                  ? 'text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 opacity-90 rounded-xl" />
                )}
                {!isActive && (
                  <div className="absolute inset-0 bg-gray-100 dark:bg-white/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity" />
                )}
                <span className={`relative z-10 mr-3 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-primary-500'}`}>
                  {item.icon}
                </span>
                <span className="relative z-10 font-medium">{item.name}</span>
                {isActive && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white animate-pulse-slow" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 mt-auto">
        <div className="bg-gray-100 dark:bg-dark-cardHover rounded-xl p-1 flex items-center justify-between border border-gray-200 dark:border-white/5 relative">
          <button
            onClick={() => setDarkMode(false)}
            className={`flex-1 flex justify-center items-center py-2 text-sm rounded-lg transition-all duration-200 z-10 ${!darkMode ? 'text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Sun size={16} className="mr-2" /> Light
          </button>
          <button
            onClick={() => setDarkMode(true)}
            className={`flex-1 flex justify-center items-center py-2 text-sm rounded-lg transition-all duration-200 z-10 ${darkMode ? 'text-white font-medium' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Moon size={16} className="mr-2" /> Dark
          </button>
          {/* Toggle pill background */}
          <div 
            className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white dark:bg-[#1e293b] rounded-lg shadow-sm transition-transform duration-300 ease-in-out ${darkMode ? 'translate-x-[100%]' : 'translate-x-0'}`} 
          />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
