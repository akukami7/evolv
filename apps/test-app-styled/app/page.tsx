import React from 'react';

export default function Page() {
    return (
        <main className="container" style={{ marginTop: '4rem' }}>
            <h1 style={{ fontSize: '3rem', letterSpacing: '-0.04em', marginBottom: '1rem' }}>
                Welcome to apps/test-app-styled
            </h1>
            <p style={{ fontSize: '1.25rem', color: 'var(--text-dim)', marginBottom: '3rem' }}>
                Get started by editing <span className="code-block">app/page.tsx</span>
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                <a href="/about" className="card">
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', marginTop: 0 }}>Routing &rarr;</h2>
                    <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                        Learn about Evolv's file-based routing system and layouts.
                    </p>
                </a>

                <a href="/api/hello" className="card">
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', marginTop: 0 }}>API Routes &rarr;</h2>
                    <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                        Create backend endpoints right next to your frontend components.
                    </p>
                </a>

                <a href="https://github.com/evolv" target="_blank" rel="noopener noreferrer" className="card">
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', marginTop: 0 }}>Documentation &rarr;</h2>
                    <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                        Explore the full potential of the Evolv agnostic framework.
                    </p>
                </a>
            </div>
        </main>
    );
}
