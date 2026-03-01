import React from 'react';

export const meta = {
    title: 'Profile — Evolv Demo',
    description: 'Protected profile page',
};

export function load(ctx: any) {
    return {
        type: 'data' as const,
        data: { message: 'Welcome to your profile!' },
    };
}

export default function ProfilePage({ data }: { data: { message: string } }) {
    return React.createElement('div', {
        style: {
            maxWidth: '600px',
            margin: '4rem auto',
            padding: '2rem',
            background: '#1e1e2e',
            borderRadius: '12px',
            color: '#e0e0e0',
            fontFamily: 'system-ui, sans-serif',
        }
    },
        React.createElement('h1', {
            style: { color: '#34d399', marginBottom: '1rem' },
        }, '👤 Profile'),
        React.createElement('p', {
            style: { fontSize: '1.1rem', color: '#ccc' },
        }, data?.message || 'Loading...'),
        React.createElement('p', {
            style: { fontSize: '0.9rem', color: '#888', marginTop: '1rem' },
        }, 'This page is protected by requireAuth middleware.'),
        React.createElement('form', {
            method: 'POST',
            action: '/api/logout',
            style: { marginTop: '2rem' },
        },
            React.createElement('button', {
                type: 'submit',
                style: {
                    padding: '0.75rem 1.5rem',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #ef4444, #f87171)',
                    color: '#fff',
                    fontSize: '1rem',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                },
            }, 'Logout')
        )
    );
}
