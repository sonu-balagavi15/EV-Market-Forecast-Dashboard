import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Lightbulb, Zap, TrendingUp, Award, DollarSign } from 'lucide-react';

const Insights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:5000/insights');
        setInsights(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  const getIconForTitle = (title) => {
    if (title.includes('Growing')) return <TrendingUp className="text-blue-500 dark:text-blue-400" size={32} />;
    if (title.includes('Best-selling') || title.includes('Popular')) return <Award className="text-yellow-500 dark:text-yellow-400" size={32} />;
    if (title.includes('Revenue')) return <DollarSign className="text-green-500 dark:text-green-400" size={32} />;
    return <Zap className="text-purple-500 dark:text-purple-400" size={32} />;
  };

  const getColorForTitle = (title) => {
    if (title.includes('Growing')) return 'from-blue-500/20 to-transparent';
    if (title.includes('Best-selling') || title.includes('Popular')) return 'from-yellow-500/20 to-transparent';
    if (title.includes('Revenue')) return 'from-green-500/20 to-transparent';
    return 'from-purple-500/20 to-transparent';
  };

  if (loading) return (
    <div className="flex h-full items-center justify-center dark:text-white">
      <div className="flex flex-col items-center">
        <Lightbulb className="text-primary-500 animate-pulse mb-4" size={40} />
        <p className="text-lg font-medium">Extracting Insights...</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8 animate-fade-in relative z-10">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center p-5 glass-card rounded-full mb-6 relative group">
          <div className="absolute inset-0 bg-primary-500/20 rounded-full blur-xl group-hover:bg-primary-500/40 transition-colors"></div>
          <Lightbulb size={40} className="text-primary-500 relative z-10" />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">AI Executive Summary</h1>
        <p className="text-gray-500 dark:text-dark-muted max-w-2xl mx-auto text-lg">
          Key algorithmic takeaways from the global EV dataset to drive strategic decisions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((insight, idx) => (
          <div key={idx} className="glass-card rounded-3xl p-8 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
            {/* Dynamic gradient background hint */}
            <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-radial ${getColorForTitle(insight.title)} opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-y-1/2 translate-x-1/3 blur-2xl`}></div>
            
            <div className="flex items-start space-x-5 relative z-10">
              <div className="p-4 bg-white/80 dark:bg-dark-bg/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 dark:border-white/5">
                {getIconForTitle(insight.title)}
              </div>
              <div>
                <h3 className="text-sm font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-1.5">{insight.title}</h3>
                <p className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3 tracking-tight">{insight.value}</p>
                <p className="text-gray-600 dark:text-gray-400 font-medium leading-relaxed">{insight.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center space-x-3 mb-6">
            <Zap size={28} className="text-yellow-300" />
            <h2 className="text-3xl font-bold tracking-tight">Strategic Opportunities</h2>
          </div>
          <ul className="space-y-4 text-lg text-white/90">
            <li className="flex items-start">
              <span className="w-2 h-2 rounded-full bg-yellow-300 mt-2.5 mr-3 flex-shrink-0"></span>
              Expand charging infrastructure aggressively in high-growth regions to support demand.
            </li>
            <li className="flex items-start">
              <span className="w-2 h-2 rounded-full bg-yellow-300 mt-2.5 mr-3 flex-shrink-0"></span>
              Introduce competitive PHEV models to capture diverse demographic segments.
            </li>
            <li className="flex items-start">
              <span className="w-2 h-2 rounded-full bg-yellow-300 mt-2.5 mr-3 flex-shrink-0"></span>
              Focus marketing ROI on top revenue-generating countries with active government incentives.
            </li>
          </ul>
        </div>
        <Zap className="absolute right-0 bottom-0 text-white opacity-5 transform translate-x-1/4 translate-y-1/4 group-hover:scale-110 transition-transform duration-1000" size={350} />
      </div>
    </div>
  );
};

export default Insights;
