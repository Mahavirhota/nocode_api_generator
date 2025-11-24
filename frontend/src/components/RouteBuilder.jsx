import React, { useState } from 'react';
import axios from 'axios';
import { Plus, Trash2, Sparkles } from 'lucide-react';

function RouteBuilder({ routes, setRoutes, models, apiUrl }) {
    const [loading, setLoading] = useState(false);

    const addRoute = () => {
        setRoutes([...routes, {
            path: '/',
            method: 'GET',
            request_model: '',
            response_model: '',
            logic: 'read'
        }]);
    };

    const removeRoute = (index) => {
        const newRoutes = [...routes];
        newRoutes.splice(index, 1);
        setRoutes(newRoutes);
    };

    const updateRoute = (index, field, value) => {
        const newRoutes = [...routes];
        newRoutes[index][field] = value;
        setRoutes(newRoutes);
    };

    const suggestRoutes = async () => {
        const modelNames = Object.keys(models);
        if (modelNames.length === 0) {
            alert("Create some models first!");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(`${apiUrl}/suggest/routes`, {
                model_names: modelNames
            });

            // Append suggestions to existing routes
            if (response.data && response.data.routes) {
                setRoutes([...routes, ...response.data.routes]);
            } else if (Array.isArray(response.data)) {
                setRoutes([...routes, ...response.data]);
            } else {
                console.error("Unexpected response format:", response.data);
                alert("Received unexpected response from AI. Please check console.");
            }
        } catch (error) {
            console.error("Error getting route suggestions:", error);
            alert(`Error getting route suggestions: ${error.response?.data?.detail || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <h2>Route Builder</h2>
                <button className="btn secondary small" onClick={suggestRoutes} disabled={loading}>
                    <Sparkles className="icon" /> Suggest Routes
                </button>
            </div>

            <div className="routes-list">
                {routes.map((route, index) => (
                    <div key={index} className="route-item">
                        <div className="input-group">
                            <select
                                value={route.method}
                                onChange={(e) => updateRoute(index, 'method', e.target.value)}
                                style={{ width: '100px' }}
                            >
                                <option value="GET">GET</option>
                                <option value="POST">POST</option>
                                <option value="PUT">PUT</option>
                                <option value="DELETE">DELETE</option>
                            </select>
                            <input
                                type="text"
                                placeholder="/path"
                                value={route.path}
                                onChange={(e) => updateRoute(index, 'path', e.target.value)}
                            />
                            <button className="btn danger small" onClick={() => removeRoute(index)}>
                                <Trash2 className="icon" />
                            </button>
                        </div>

                        <div className="input-group">
                            <select
                                value={route.request_model}
                                onChange={(e) => updateRoute(index, 'request_model', e.target.value)}
                            >
                                <option value="">No Request Model</option>
                                {Object.keys(models).map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                            <select
                                value={route.response_model}
                                onChange={(e) => updateRoute(index, 'response_model', e.target.value)}
                            >
                                <option value="">No Response Model</option>
                                {Object.keys(models).map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                            <select
                                value={route.logic}
                                onChange={(e) => updateRoute(index, 'logic', e.target.value)}
                            >
                                <option value="create">Create (DB)</option>
                                <option value="read">Read (DB)</option>
                                <option value="update">Update (DB)</option>
                                <option value="delete">Delete (DB)</option>
                                <option value="static">Static Response</option>
                            </select>
                        </div>
                    </div>
                ))}
                <button className="btn secondary small" onClick={addRoute}>
                    <Plus className="icon" /> Add Route
                </button>
            </div>
        </div>
    );
}

export default RouteBuilder;
