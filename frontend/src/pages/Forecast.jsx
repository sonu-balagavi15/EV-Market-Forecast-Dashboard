import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import ChartCard from '../components/ChartCard';
import { TrendingUp, Activity, Sparkles } from 'lucide-react';

const Forecast = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:5000/forecast');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchForecast();
  }, []);

  if (loading) return (
    <div className="flex h-full items-center justify-center dark:text-white">
      <div className="flex flex-col items-center">
        <Sparkles className="text-primary-500 animate-pulse mb-4" size={40} />
        <p className="text-lg font-medium">Running Machine Learning Model...</p>
      </div>
    </div>
  );

  if (!data) return <div className="flex h-full items-center justify-center dark:text-white">Failed to load forecast data.</div>;

  const chartData = [
    ...data.historical.map(d => ({ year: d.year, Historical: d.sales, Forecast: null })),
    { year: data.historical[data.historical.length - 1].year, Historical: data.historical[data.historical.length - 1].sales, Forecast: data.historical[data.historical.length - 1].sales },
    ...data.forecast.map(d => ({ year: d.year, Historical: null, Forecast: d.predictedSales }))
  ];

  const formatNumber = (val) => new Intl.NumberFormat('en-US').format(val);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-fade-in relative z-10">
      <div className="flex items-center space-x-4 mb-6">
        <div className="p-4 glass-card bg-primary-500/10 text-primary-500 rounded-2xl shadow-glow">
          <Activity size={32} />
        </div>
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Predictive Forecast</h1>
          <p className="text-gray-500 dark:text-dark-muted font-medium mt-1">Linear regression model projecting sales for the next 5 years.</p>
        </div>
      </div>

      <ChartCard title="Projected EV Sales Trajectory" fullWidth>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
            <XAxis dataKey="year" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${(value/1000).toFixed(0)}k`} dx={-10} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(17, 24, 39, 0.8)', backdropFilter: 'blur(10px)', color: '#fff' }} />
            <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: '500' }} />
            <Line type="monotone" dataKey="Historical" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 8, stroke: '#fff', strokeWidth: 2 }} />
            <Line type="monotone" dataKey="Forecast" stroke="#10b981" strokeWidth={4} strokeDasharray="6 6" dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }} activeDot={{ r: 8, stroke: '#fff', strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="glass-card rounded-2xl overflow-hidden mt-8">
        <div className="px-6 py-5 border-b border-gray-200/50 dark:border-white/10 bg-white/40 dark:bg-dark-card/40">
          <h3 className="font-bold text-gray-800 dark:text-gray-100 flex items-center text-lg">
            <TrendingUp size={20} className="mr-2 text-primary-500" /> Model Predictions
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-xs text-gray-500 dark:text-dark-muted uppercase bg-gray-50/50 dark:bg-white/5 font-semibold tracking-wider">
              <tr>
                <th scope="col" className="px-6 py-4">Year</th>
                <th scope="col" className="px-6 py-4">Predicted Units Sold</th>
                <th scope="col" className="px-6 py-4">YoY Growth (Est.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200/50 dark:divide-white/5 text-sm font-medium">
              {data.forecast.map((item, index) => {
                const prev = index === 0 ? data.historical[data.historical.length - 1].sales : data.forecast[index - 1].predictedSales;
                const growth = ((item.predictedSales - prev) / prev * 100).toFixed(1);
                return (
                  <tr key={item.year} className="hover:bg-gray-50/80 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-5 text-gray-900 dark:text-white font-bold">{item.year}</td>
                    <td className="px-6 py-5 text-gray-700 dark:text-gray-300">{formatNumber(item.predictedSales)}</td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${growth > 0 ? 'bg-primary-50 text-primary-600 dark:bg-primary-500/20 dark:text-primary-400' : 'bg-red-50 text-red-600 dark:bg-red-500/20 dark:text-red-400'}`}>
                        {growth > 0 ? '+' : ''}{growth}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Forecast;
