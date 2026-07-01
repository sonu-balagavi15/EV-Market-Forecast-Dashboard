import React from 'react';
import { MoreHorizontal } from 'lucide-react';

const ChartCard = ({ title, children, fullWidth = false, subtitle = '' }) => {
  return (
    <div className={`glass-card rounded-2xl p-6 flex flex-col ${fullWidth ? 'col-span-1 xl:col-span-2' : ''}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 dark:text-dark-muted mt-1">{subtitle}</p>}
        </div>
        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>
      <div className="flex-1 w-full min-h-[320px]">
        {children}
      </div>
    </div>
  );
};

export default ChartCard;
