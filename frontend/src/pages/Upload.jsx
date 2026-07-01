import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle, AlertCircle, FileText, Database } from 'lucide-react';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error
  const [message, setMessage] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setStatus('idle');
      setMessage('');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setStatus('idle');
      setMessage('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    setStatus('uploading');
    
    try {
      const res = await axios.post('http://127.0.0.1:5000/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setStatus('success');
      setMessage(res.data.message || 'Data engine updated successfully!');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.error || 'System error during upload.');
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 animate-fade-in relative z-10">
      <div className="flex items-center space-x-4 mb-2">
        <div className="p-4 glass-card bg-secondary-500/10 text-secondary-500 rounded-2xl shadow-glow">
          <Database size={32} />
        </div>
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Data Engine</h1>
          <p className="text-gray-500 dark:text-dark-muted font-medium mt-1">Upload new CSV datasets to recalibrate models and dashboards.</p>
        </div>
      </div>

      <div 
        className={`glass-card rounded-3xl p-12 text-center transition-all duration-300 relative overflow-hidden ${dragActive ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/10 scale-[1.02]' : 'border-dashed border-gray-300 dark:border-white/20 hover:border-primary-400 dark:hover:border-primary-500/50'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-primary-500/20 to-secondary-500/20 text-primary-500 rounded-full flex items-center justify-center mb-6 shadow-inner relative z-10">
          <UploadCloud size={48} />
        </div>
        
        {file ? (
          <div className="mb-8 relative z-10">
            <div className="inline-flex items-center justify-center text-gray-800 dark:text-white bg-white/50 dark:bg-dark-bg/50 backdrop-blur-md py-3 px-6 rounded-2xl shadow-sm border border-gray-200 dark:border-white/10">
              <FileText className="mr-3 text-secondary-500" size={24} />
              <span className="font-bold text-lg">{file.name}</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-dark-muted mt-3 font-medium">{(file.size / 1024 / 1024).toFixed(2)} MB Payload</p>
          </div>
        ) : (
          <div className="mb-8 relative z-10">
            <p className="text-gray-800 dark:text-white font-bold text-2xl mb-2 tracking-tight">Drag and drop dataset here</p>
            <p className="text-gray-500 dark:text-dark-muted text-base">or browse files from your secure network</p>
          </div>
        )}

        <input 
          type="file" 
          accept=".csv" 
          onChange={handleFileChange} 
          className="hidden" 
          id="file-upload"
        />
        <label 
          htmlFor="file-upload" 
          className="cursor-pointer bg-white dark:bg-dark-bg border border-gray-200 dark:border-white/10 text-gray-800 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 px-8 py-3 rounded-xl font-bold transition-colors inline-block relative z-10 shadow-sm"
        >
          Browse Files
        </label>
        
        {/* Background decorative blob */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary-500/5 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      <div className="flex flex-col items-center">
        <button 
          onClick={handleUpload}
          disabled={!file || status === 'uploading'}
          className="bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed px-10 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-primary-500/30 transition-all hover:scale-105 active:scale-95 w-full md:w-auto flex justify-center items-center"
        >
          {status === 'uploading' ? (
             <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div> Uploading...</>
          ) : 'Initialize Analysis Engine'}
        </button>

        {status === 'success' && (
          <div className="mt-6 flex items-center text-green-700 dark:text-green-400 bg-green-50/80 dark:bg-green-900/20 backdrop-blur-sm border border-green-200 dark:border-green-800/50 px-6 py-4 rounded-2xl w-full md:w-auto animate-fade-in shadow-sm">
            <CheckCircle className="mr-3" size={24} /> <span className="font-semibold">{message}</span>
          </div>
        )}

        {status === 'error' && (
          <div className="mt-6 flex items-center text-red-700 dark:text-red-400 bg-red-50/80 dark:bg-red-900/20 backdrop-blur-sm border border-red-200 dark:border-red-800/50 px-6 py-4 rounded-2xl w-full md:w-auto animate-fade-in shadow-sm">
            <AlertCircle className="mr-3" size={24} /> <span className="font-semibold">{message}</span>
          </div>
        )}
      </div>
      
      <div className="glass-card rounded-2xl p-8 mt-8 border-l-4 border-l-secondary-500">
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-lg flex items-center">
          <Database size={20} className="mr-2 text-secondary-500" /> Data Schema Requirements
        </h3>
        <p className="text-gray-600 dark:text-dark-muted mb-5 leading-relaxed">To ensure precise machine learning forecasts and analytics, the engine requires the following columnar structure:</p>
        <div className="flex flex-wrap gap-2.5">
          {['Date', 'Year', 'Month', 'Country', 'Manufacturer', 'Units Sold', 'Revenue'].map(col => (
            <span key={col} className="bg-gray-100 dark:bg-dark-bg border border-gray-200 dark:border-white/10 text-sm font-mono px-3 py-1.5 rounded-lg text-gray-700 dark:text-gray-300 font-medium shadow-sm">
              {col}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Upload;
