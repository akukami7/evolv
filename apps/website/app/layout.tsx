import * as React from 'react';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <title>Evolv - The Universal Web Framework</title>
                <meta name="description" content="Framework-agnostic, web standards first, universal production-grade framework." />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="stylesheet" href="/app/globals.css" />
            </head>
            <body>
                <div className="bg-grid" />
                <nav style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0 1.5rem',
                    height: '64px',
                    position: 'sticky',
                    top: 0,
                    background: 'rgba(255,255,255,0.85)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    borderBottom: '1px solid var(--border-color)',
                    zIndex: 100
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        <a href="/" style={{ fontWeight: 700, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', letterSpacing: '-0.04em' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M4 5L11 12L4 19M13 5L20 12L13 19" stroke="var(--text-color)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Evolv
                        </a>
                        <div className="desktop-only" style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                            <a href="/docs" style={{ color: 'var(--text-secondary)' }}>Showcase</a>
                            <a href="/docs" style={{ color: 'var(--text-secondary)' }}>Docs</a>
                            <a href="/docs" style={{ color: 'var(--text-secondary)' }}>Blog</a>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <a href="https://github.com/evolv" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>GitHub</a>
                        <a href="/docs" style={{
                            backgroundColor: 'var(--text-color)',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            boxShadow: 'var(--ds-shadow-small)'
                        }}>Get Started</a>
                    </div>
                </nav>

                <main style={{ minHeight: 'calc(100vh - 250px)' }}>
                    {children}
                </main>

                <footer style={{
                    borderTop: '1px solid var(--border-color)',
                    padding: '4rem 1.5rem',
                    backgroundColor: 'var(--card-bg)'
                }}>
                    <div className="container" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '2rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)'
                    }}>
                        <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M4 5L11 12L4 19M13 5L20 12L13 19" stroke="var(--text-color)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Evolv
                            </div>
                            <p style={{ margin: 0, fontSize: '0.875rem' }}>© {new Date().getFullYear()} Evolv Framework.</p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <span style={{ color: 'var(--text-color)', fontWeight: 500, marginBottom: '0.25rem' }}>Framework</span>
                            <a href="/docs">Docs</a>
                            <a href="#">Learn</a>
                            <a href="#">Showcase</a>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <span style={{ color: 'var(--text-color)', fontWeight: 500, marginBottom: '0.25rem' }}>Resources</span>
                            <a href="https://github.com/evolv">GitHub</a>
                            <a href="#">Discussions</a>
                            <a href="#">Releases</a>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <span style={{ color: 'var(--text-color)', fontWeight: 500, marginBottom: '0.25rem' }}>Company</span>
                            <a href="#">About</a>
                            <a href="#">Contact</a>
                        </div>
                    </div>
                </footer>
            </body>
        </html>
    );
}
