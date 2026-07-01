import React from 'react';

const KpiCard = ({ title, value, icon, trend, prefix = '', suffix = '' }) => {
  const isPositive = trend >= 0;
  
  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
      {/* Top Gradient accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 opacity-70 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex justify-between items-start">
        <div className="z-10">
          <p className="text-sm font-medium text-gray-500 dark:text-dark-muted mb-2 tracking-wide uppercase">{title}</p>
          <div className="flex items-baseline space-x-1">
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">{prefix}{value}{suffix}</h3>
          </div>
          
          {trend !== undefined && (
            <div className="mt-4 flex items-center">
              <div className={`flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${
                isPositive 
                  ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' 
                  : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {isPositive ? (
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                ) : (
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                )}
                {Math.abs(trend)}%
              </div>
              <span className="text-xs text-gray-400 dark:text-dark-muted ml-2">vs last year</span>
            </div>
          )}
        </div>
        
        <div className="p-3 bg-gradient-to-br from-primary-500/10 to-secondary-500/10 dark:from-primary-500/20 dark:to-secondary-500/20 rounded-xl text-primary-600 dark:text-primary-400 shadow-sm border border-primary-500/10 group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
      </div>
      
      {/* Decorative background glow */}
      <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary-500/20 dark:bg-primary-500/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </div>
  );
};

export default KpiCard;
