import React, { useState } from 'react';
import axios from 'axios';
import { Plus, Trash2, Sparkles } from 'lucide-react';

function ModelBuilder({ models, setModels, apiUrl }) {
    const [newModelName, setNewModelName] = useState('');
    const [modelDescription, setModelDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const addModel = () => {
        if (!newModelName) return;
        if (models[newModelName]) {
            alert("Model already exists!");
            return;
        }
        setModels({ ...models, [newModelName]: {} });
        setNewModelName('');
        setModelDescription('');
    };

    const removeModel = (name) => {
        const newModels = { ...models };
        delete newModels[name];
        setModels(newModels);
    };

    const addField = (modelName) => {
        const newModels = { ...models };
        // Default new field
        const fieldName = `field_${Object.keys(newModels[modelName]).length + 1}`;
        newModels[modelName][fieldName] = 'string';
        setModels(newModels);
    };

    const updateField = (modelName, oldName, newName, type) => {
        const newModels = { ...models };
        const fields = newModels[modelName];

        if (oldName !== newName) {
            // Rename key
            delete fields[oldName];
            fields[newName] = type;
        } else {
            fields[oldName] = type;
        }
        setModels(newModels);
    };

    const removeField = (modelName, fieldName) => {
        const newModels = { ...models };
        delete newModels[modelName][fieldName];
        setModels(newModels);
    };

    const suggestFields = async (modelName) => {
        setLoading(true);
        try {
            const response = await axios.post(`${apiUrl}/suggest/fields`, {
                model_name: modelName,
                description: modelDescription
            });

            const suggestedFields = response.data;
            const newModels = { ...models };

            // Merge suggestions
            if (Array.isArray(suggestedFields)) {
                suggestedFields.forEach(field => {
                    newModels[modelName][field.name] = field.type;
                });
                setModels(newModels);
            } else {
                console.error("Unexpected response format:", suggestedFields);
                alert("Received unexpected response from AI. Please check console.");
            }
        } catch (error) {
            console.error("Error getting suggestions:", error);
            alert(`Error getting suggestions: ${error.response?.data?.detail || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <h2>Model Builder</h2>
            </div>

            <div className="input-group">
                <input
                    type="text"
                    placeholder="New Model Name (e.g. User)"
                    value={newModelName}
                    onChange={(e) => setNewModelName(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Description (optional, for AI)"
                    value={modelDescription}
                    onChange={(e) => setModelDescription(e.target.value)}
                />
                <button className="btn primary" onClick={addModel}>
                    <Plus className="icon" /> Add Model
                </button>
            </div>

            <div className="models-list">
                {Object.keys(models).map(modelName => (
                    <div key={modelName} className="model-item">
                        <div className="card-header">
                            <h3>{modelName}</h3>
                            <div className="actions">
                                <button
                                    className="btn secondary small"
                                    onClick={() => suggestFields(modelName)}
                                    disabled={loading}
                                >
                                    <Sparkles className="icon" /> Auto-Fill Fields
                                </button>
                                <button className="btn danger small" onClick={() => removeModel(modelName)}>
                                    <Trash2 className="icon" />
                                </button>
                            </div>
                        </div>

                        <div className="field-list">
                            {Object.entries(models[modelName]).map(([fieldName, fieldType]) => (
                                <div key={fieldName} className="input-group">
                                    <input
                                        type="text"
                                        value={fieldName}
                                        onChange={(e) => updateField(modelName, fieldName, e.target.value, fieldType)}
                                    />
                                    <select
                                        value={fieldType}
                                        onChange={(e) => updateField(modelName, fieldName, fieldName, e.target.value)}
                                    >
                                        <option value="string">String</option>
                                        <option value="integer">Integer</option>
                                        <option value="float">Float</option>
                                        <option value="boolean">Boolean</option>
                                        <option value="list">List</option>
                                    </select>
                                    <button className="btn danger small" onClick={() => removeField(modelName, fieldName)}>
                                        <Trash2 className="icon" />
                                    </button>
                                </div>
                            ))}
                            <button className="btn secondary small" onClick={() => addField(modelName)}>
                                <Plus className="icon" /> Add Field
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ModelBuilder;
