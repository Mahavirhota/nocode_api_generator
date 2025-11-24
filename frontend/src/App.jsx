import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ModelBuilder from './components/ModelBuilder';
import RouteBuilder from './components/RouteBuilder';
import ErrorPanel from './components/ErrorPanel';
import { Download, RefreshCw, Wand2 } from 'lucide-react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function App() {
  const [models, setModels] = useState({});
  const [routes, setRoutes] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const spec = { models, routes };
      const response = await axios.post(`${API_URL}/analyze`, { spec });
      setIssues(response.data);
    } catch (error) {
      console.error("Error analyzing spec:", error);
      alert(`Error analyzing spec: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFix = async () => {
    setLoading(true);
    try {
      const spec = { models, routes };
      const response = await axios.post(`${API_URL}/fix`, { spec, issues });
      if (response.data) {
        setModels(response.data.models || {});
        setRoutes(response.data.routes || []);
        setIssues([]); // Clear issues after fix
      }
    } catch (error) {
      console.error("Error fixing spec:", error);
      alert(`Error fixing spec: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const spec = { models, routes };
      const response = await axios.post(`${API_URL}/generate`, { spec }, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'api_project.zip');
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error("Error generating code:", error);
      alert(`Error generating code: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1><Wand2 className="icon" /> No-Code API Generator</h1>
        <div className="actions">
          <button onClick={handleAnalyze} disabled={loading} className="btn secondary">
            <RefreshCw className={`icon ${loading ? 'spin' : ''}`} /> Analyze
          </button>
          <button onClick={handleGenerate} disabled={loading} className="btn primary">
            <Download className="icon" /> Generate API
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="builder-section">
          <ModelBuilder models={models} setModels={setModels} apiUrl={API_URL} />
          <RouteBuilder routes={routes} setRoutes={setRoutes} models={models} apiUrl={API_URL} />
        </div>
        <div className="panel-section">
          <ErrorPanel issues={issues} onFix={handleFix} loading={loading} />
        </div>
      </main>
    </div>
  );
}

export default App;
