import * as React from 'react';

export function Card({ children, title, icon }: { children: React.ReactNode, title?: string, icon?: React.ReactNode }) {
    return (
        <div style={{
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '24px',
            backgroundColor: 'var(--card-bg)',
            transition: 'box-shadow 0.2s ease, border-color 0.2s ease, background-color 0.2s',
            cursor: 'default',
            position: 'relative',
            overflow: 'hidden',
        }}
            onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hover)';
                e.currentTarget.style.boxShadow = 'var(--ds-shadow-small)';
                e.currentTarget.style.backgroundColor = 'var(--card-bg-hover)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.backgroundColor = 'var(--card-bg)';
            }}
        >
            {icon && <div style={{ marginBottom: '16px', color: 'var(--text-color)' }}>{icon}</div>}
            {title && <h3 style={{ marginTop: 0, marginBottom: '8px', fontSize: '1.25rem', fontWeight: 600 }}>{title}</h3>}
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                {children}
            </div>
        </div>
    );
}
