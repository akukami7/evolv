import React from 'react';

export function FeatureGrid({ children }: { children: React.ReactNode }) {
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem',
            margin: '4rem 0'
        }}>
            {children}
        </div>
    );
}
