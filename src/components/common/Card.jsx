import React from 'react';

/**
 * Reusable Card component with premium shadows and rounded corners.
 */
const Card = ({ title, children, className = '', footer }) => {
    return (
        <div className={`card ${className}`}>
            {title && (
                <div style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-main)' }}>{title}</h3>
                </div>
            )}
            <div className="card-body">
                {children}
            </div>
            {footer && (
                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                    {footer}
                </div>
            )}
        </div>
    );
};

export default Card;
