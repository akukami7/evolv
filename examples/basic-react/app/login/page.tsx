import React from 'react';

export const meta = {
    title: 'Login — Evolv Demo',
    description: 'Login page',
};

export default function LoginPage() {
    return React.createElement('div', {
        style: {
            maxWidth: '400px',
            margin: '4rem auto',
            padding: '2rem',
            background: '#1e1e2e',
            borderRadius: '12px',
            color: '#e0e0e0',
            fontFamily: 'system-ui, sans-serif',
        }
    },
        React.createElement('h1', {
            style: { color: '#a78bfa', marginBottom: '1.5rem', textAlign: 'center' as const },
        }, '🔐 Login'),
        React.createElement('form', {
            method: 'POST',
            action: '/api/login',
            style: { display: 'flex', flexDirection: 'column' as const, gap: '1rem' },
        },
            React.createElement('label', { style: { fontSize: '0.9rem', color: '#ccc' } }, 'Username'),
            React.createElement('input', {
                type: 'text',
                name: 'username',
                required: true,
                style: {
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #444',
                    background: '#2a2a3c',
                    color: '#fff',
                    fontSize: '1rem',
                },
            }),
            React.createElement('label', { style: { fontSize: '0.9rem', color: '#ccc' } }, 'Password'),
            React.createElement('input', {
                type: 'password',
                name: 'password',
                required: true,
                placeholder: 'hint: evolv',
                style: {
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #444',
                    background: '#2a2a3c',
                    color: '#fff',
                    fontSize: '1rem',
                },
            }),
            React.createElement('button', {
                type: 'submit',
                style: {
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
                    color: '#fff',
                    fontSize: '1rem',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    marginTop: '0.5rem',
                },
            }, 'Sign In')
        )
    );
}
