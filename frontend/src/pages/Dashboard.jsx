import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line, Treemap
} from 'recharts';
import { Download, Car, DollarSign, TrendingUp, Globe, Filter } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import KpiCard from '../components/KpiCard';
import ChartCard from '../components/ChartCard';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#eab308'];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ year: '', country: '', manufacturer: '', ev_type: '' });
  const dashboardRef = useRef(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.year) params.year = filters.year;
      if (filters.country) params.country = filters.country;
      if (filters.manufacturer) params.manufacturer = filters.manufacturer;
      if (filters.ev_type) params.ev_type = filters.ev_type;

      const res = await axios.get('http://127.0.0.1:5000/dashboard', { params });
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' }).format(val);
  const formatNumber = (val) => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val);

  const exportPDF = async () => {
    if (!dashboardRef.current) return;
    const canvas = await html2canvas(dashboardRef.current, { scale: 2, useCORS: true, backgroundColor: null });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('ev-analytics-dashboard.pdf');
  };

  const handleDownloadCSV = () => {
    window.open('http://127.0.0.1:5000/download', '_blank');
  };

  if (loading && !data) return (
    <div className="flex h-full items-center justify-center dark:text-white">
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-lg font-medium animate-pulse">Loading Analytics Engine...</p>
      </div>
    </div>
  );

  if (!data || data.message) return (
    <div className="flex h-full items-center justify-center flex-col dark:text-white">
      <p className="text-xl mb-4 text-gray-500">No data found or dataset is missing.</p>
      <button onClick={handleDownloadCSV} className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-xl transition-colors shadow-lg shadow-primary-500/30">
        Download Base CSV
      </button>
    </div>
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card rounded-xl p-4 shadow-xl border border-white/20 text-sm">
          <p className="font-bold text-gray-900 dark:text-white mb-2">{label}</p>
          {payload.map((entry, index) => {
            const isRevenue = entry.name === 'Revenue' || (entry.dataKey && entry.dataKey === 'Revenue');
            const val = entry.value;
            return (
              <p key={`item-${index}`} style={{ color: entry.color }} className="font-medium">
                {entry.name}: {isRevenue ? formatCurrency(val) : formatNumber(val)}
              </p>
            );
          })}
        </div>
      );
    }
    return null;
  };

  // Custom Treemap Content
  const CustomizedTreemapContent = (props) => {
    const { root, depth, x, y, width, height, index, payload, colors, rank, name } = props;
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          style={{
            fill: depth < 2 ? COLORS[index % COLORS.length] : 'transparent',
            stroke: '#fff',
            strokeWidth: 2 / (depth + 1e-10),
            strokeOpacity: 1 / (depth + 1e-10),
          }}
        />
        {width > 50 && height > 30 && (
          <text x={x + width / 2} y={y + height / 2 + 7} textAnchor="middle" fill="#fff" fontSize={14} fontWeight="bold">
            {name}
          </text>
        )}
      </g>
    );
  };

  return (
    <div className="p-6 md:p-8 max-w-[1600px] mx-auto animate-fade-in relative z-10">

      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">Market Overview</h1>
          <p className="text-gray-500 dark:text-dark-muted font-medium">Comprehensive real-time analysis of global EV sales performance.</p>
        </div>

        <div className="flex gap-3">
          <button onClick={exportPDF} className="flex items-center px-5 py-2.5 glass-card text-gray-700 dark:text-gray-200 rounded-xl font-medium hover:-translate-y-0.5 transition-transform">
            <Download size={18} className="mr-2 text-primary-500" /> Export Report
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-2 mb-8 flex flex-col md:flex-row gap-2 relative z-20">
        <div className="hidden md:flex items-center px-4 text-gray-400 border-r border-gray-200 dark:border-white/10">
          <Filter size={20} />
        </div>
        {['year', 'country', 'manufacturer', 'ev_type'].map((filterKey) => (
          <div key={filterKey} className="flex-1 relative group">
            <select
              name={filterKey}
              value={filters[filterKey]}
              onChange={handleFilterChange}
              className="w-full appearance-none bg-transparent hover:bg-gray-50 dark:hover:bg-white/5 border-none text-gray-700 dark:text-gray-200 font-medium text-sm rounded-xl py-3 px-4 outline-none cursor-pointer transition-colors"
            >
              <option value="" className="dark:bg-dark-card">All {filterKey.charAt(0).toUpperCase() + filterKey.slice(1).replace('_', ' ')}s</option>
              {(data?.filterOptions?.[filterKey === 'ev_type' ? 'evTypes' : filterKey + 's'] || []).map(opt => (
                <option key={opt} value={opt} className="dark:bg-dark-card">{opt}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400 group-hover:text-primary-500 transition-colors">
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      <div ref={dashboardRef} className="space-y-8 pb-10">
        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <KpiCard title="Total Units Sold" value={formatNumber(data.kpis.totalSales)} icon={<Car size={28} />} trend={data.kpis.growthPercentage} />
          <KpiCard title="Gross Revenue" value={formatCurrency(data.kpis.totalRevenue)} icon={<DollarSign size={28} />} />
          <KpiCard title="Average Price" value={formatCurrency(data.kpis.avgPrice)} icon={<TrendingUp size={28} />} />
          <KpiCard title="Market Reach" value={data.kpis.numCountries} suffix=" Countries" icon={<Globe size={28} />} />
        </div>

        {/* Charts Grid - Dense PowerBI style layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>

          {/* 1. Year-wise EV sales trend */}
          <ChartCard title="Year-wise EV Sales Trend" subtitle="Historical sales trajectory over years" fullWidth>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.charts.yearlySales} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSalesPremium" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                <XAxis dataKey="Year" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} dx={-10} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="Units Sold" name="Units Sold" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSalesPremium)" activeDot={{ r: 8, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 2. Month-wise sales trend */}
          <ChartCard title="Month-wise Sales Trend" subtitle="Seasonality and monthly performance">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.charts.monthlySales} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                <XAxis dataKey="Month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} tickFormatter={(val) => {
                  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                  return months[val - 1];
                }} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="Units Sold" name="Units Sold" stroke="#3b82f6" strokeWidth={3} dot={{ r: 3, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 3. Top 10 manufacturers */}
          <ChartCard title="Top 10 Manufacturers" subtitle="Ranked by total units sold">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.topManufacturers} layout="vertical" margin={{ top: 5, right: 10, left: 30, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.15} />
                <XAxis type="number" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="Manufacturer" type="category" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={70} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(100,116,139,0.1)' }} />
                <Bar dataKey="Units Sold" name="Units Sold" radius={[0, 6, 6, 0]} maxBarSize={20}>
                  {data.charts.topManufacturers.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 4. Market Share Pie Chart */}
          <ChartCard title="Manufacturer Market Share" subtitle="Distribution of sales across brands">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.charts.marketShare}
                  cx="50%" cy="50%"
                  innerRadius={0}
                  outerRadius={100}
                  dataKey="Units Sold"
                  nameKey="Manufacturer"
                  stroke="#111827"
                  strokeWidth={2}
                >
                  {data.charts.marketShare.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 5. Country-wise sales map (Treemap) */}
          <ChartCard title="Country-wise Sales Map" subtitle="Geographic distribution of sales">
            <ResponsiveContainer width="100%" height="100%">
              <Treemap
                data={data.charts.countrySales}
                dataKey="Units Sold"
                nameKey="Country"
                aspectRatio={4 / 3}
                stroke="#fff"
                fill="#3b82f6"
                content={<CustomizedTreemapContent />}
              >
                <Tooltip content={<CustomTooltip />} />
              </Treemap>
            </ResponsiveContainer>
          </ChartCard>

          {/* 6. Revenue by manufacturer */}
          <ChartCard title="Revenue by Manufacturer" subtitle="Total revenue generated per brand">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.revenueManufacturer} margin={{ top: 20, right: 0, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                <XAxis dataKey="Manufacturer" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={10} angle={-45} textAnchor="end" />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val / 1000000000}B`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(100,116,139,0.1)' }} />
                <Bar dataKey="Revenue" name="Revenue" fill="#8b5cf6" radius={[6, 6, 0, 0]} maxBarSize={30}>
                  {data.charts.revenueManufacturer.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 7. EV Type distribution */}
          <ChartCard title="EV Type Distribution" subtitle="BEV vs PHEV market preference">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.charts.evTypeDist}
                  cx="50%" cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="Units Sold"
                  nameKey="EV Type"
                  stroke="none"
                  cornerRadius={6}
                >
                  {data.charts.evTypeDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#64748b' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 8. Battery capacity distribution */}
          <ChartCard title="Battery Capacity Specs" subtitle="Distribution of battery packs (kWh)">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.batteryDist} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                <XAxis dataKey="Battery Bucket" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(100,116,139,0.1)' }} />
                <Bar dataKey="Units Sold" name="Units Sold" fill="#ec4899" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {data.charts.batteryDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 4) % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 9. Charging station growth */}
          <ChartCard title="Charging Infrastructure Growth" subtitle="Average stations per year">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.charts.chargingGrowth} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCharging" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                <XAxis dataKey="Year" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="Charging Stations" name="Charging Stations" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorCharging)" activeDot={{ r: 6, fill: '#f59e0b', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
