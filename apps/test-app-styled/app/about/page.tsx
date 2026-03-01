import React from 'react';

export default function AboutPage() {
    return (
        <main className="container" style={{ marginTop: '4rem' }}>
            <a href="/" style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>&larr; Back to home</a>
            <h1 style={{ fontSize: '2.5rem', letterSpacing: '-0.04em', margin: '2rem 0 1rem' }}>
                About Page
            </h1>
            <p style={{ color: 'var(--text-dim)', lineHeight: 1.6 }}>
                This is a statically generated or server-rendered page depending on your data hooks.
                It seamlessly integrates with the file-based routing provided by <strong style={{ color: 'var(--text)' }}>Evolv</strong>.
            </p>
        </main>
    );
}
