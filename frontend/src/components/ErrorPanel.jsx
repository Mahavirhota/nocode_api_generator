import React from 'react';
import { AlertTriangle, CheckCircle, Wrench } from 'lucide-react';

function ErrorPanel({ issues, onFix, loading }) {
    if (!issues || issues.length === 0) {
        return (
            <div className="card">
                <div className="card-header">
                    <h2><CheckCircle className="icon" style={{ color: 'var(--success-color)' }} /> No Issues Detected</h2>
                </div>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Your API spec looks good! Click "Analyze" to check for potential problems.
                </p>
            </div>
        );
    }

    return (
        <div className="card">
            <div className="card-header">
                <h2><AlertTriangle className="icon" style={{ color: 'var(--danger-color)' }} /> Issues Found ({issues.length})</h2>
                <button className="btn primary small" onClick={onFix} disabled={loading}>
                    <Wrench className="icon" /> Fix Automatically
                </button>
            </div>

            <div className="issues-list">
                {issues.map((issue, index) => (
                    <div key={index} className={`issue-item ${issue.type === 'warning' ? 'warning' : ''}`}>
                        <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>
                            {issue.type.toUpperCase()}: {issue.message}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            Suggestion: {issue.suggestion}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ErrorPanel;
