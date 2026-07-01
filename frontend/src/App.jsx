import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Forecast from './pages/Forecast';
import Insights from './pages/Insights';
import Upload from './pages/Upload';

function App() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-[#f8fafc] dark:bg-dark-bg text-gray-900 dark:text-dark-text transition-colors duration-300 relative font-sans">
        {/* Subtle mesh background for light mode too */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary-50 via-transparent to-transparent dark:from-primary-900/10 dark:via-transparent opacity-60"></div>
        
        <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} />
        <div className="flex-1 overflow-auto relative z-10 scroll-smooth">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/forecast" element={<Forecast />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/upload" element={<Upload />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
