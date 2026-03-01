import * as React from 'react';
import { Container } from './components/Container';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { FeatureGrid } from './components/FeatureGrid';

export default function HomePage() {
    return (
        <>
            {/* Hero Section */}
            <section style={{
                paddingTop: '160px',
                paddingBottom: '80px',
                textAlign: 'center',
                position: 'relative'
            }}>
                <Container style={{ position: 'relative', zIndex: 10 }}>
                    <h1 style={{
                        maxWidth: '900px',
                        margin: '0 auto 24px',
                        color: 'var(--text-color)',
                        fontSize: '5.5rem',
                        letterSpacing: '-0.05em',
                        lineHeight: 1.05,
                        fontWeight: 800
                    }}>
                        The Universal Framework for the Web
                    </h1>

                    <p style={{
                        fontSize: '1.25rem',
                        color: 'var(--text-secondary)',
                        maxWidth: '700px',
                        margin: '0 auto 40px',
                        lineHeight: 1.6,
                        letterSpacing: '-0.01em'
                    }}>
                        Used by some of the world's most innovative companies, Evolv enables you to create <strong style={{ color: 'var(--text-color)', fontWeight: 600 }}>high-quality web applications</strong> with the power of your favorite framework.
                    </p>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', alignItems: 'center' }}>
                        <Button variant="primary" href="/docs">Get Started</Button>
                        <Button variant="secondary" href="https://github.com/evolv">Learn Evolv</Button>
                    </div>

                    <div style={{
                        marginTop: '64px',
                        fontSize: '0.85rem',
                        fontFamily: 'monospace',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '8px',
                        color: 'var(--text-tertiary)'
                    }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <polygon points="12 2 2 22 22 22 12 2" fill="currentColor" />
                        </svg>
                        <span style={{ userSelect: 'none', letterSpacing: '-0.02em', marginRight: '4px' }}>~</span>
                        <span style={{ userSelect: 'all', letterSpacing: '-0.02em' }}>
                            pnpm create evolv-app@latest
                        </span>
                    </div>
                </Container>
            </section>

            {/* Showcase / What's In Evolv */}
            <section style={{
                padding: '60px 0',
                background: 'transparent'
            }}>
                <Container>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '16px',
                        marginBottom: '80px'
                    }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, letterSpacing: '-0.04em' }}>What's in Evolv?</h2>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Everything you need to build great products on the web.</span>
                    </div>

                    <FeatureGrid>
                        <Card
                            title="Framework-agnostic Core"
                            icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>}
                        >
                            <p>Write your application logic once. Choose React, Vue, Svelte, or Solid for your UI layer with official adapters.</p>
                            <div style={{ marginTop: '12px', fontSize: '0.9rem' }}>
                                <strong>Bring Your Own UI: </strong>
                                <a href="/docs/adapters/react" style={{ color: '#0070f3', fontWeight: 500, marginRight: '8px' }}>React</a>
                                <a href="/docs/adapters/vue" style={{ color: '#42b883', fontWeight: 500, marginRight: '8px' }}>Vue</a>
                                <a href="/docs/adapters/svelte" style={{ color: '#ff3e00', fontWeight: 500 }}>Svelte</a>
                            </div>
                        </Card>
                        <Card
                            title="Web Standards First"
                            icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>}
                        >
                            <p>Built directly on the native Request, Response, and Fetch APIs. Understand one standard that applies everywhere.</p>
                        </Card>
                        <Card
                            title="File-based Routing"
                            icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>}
                        >
                            <p>Intuitive routing system based on your file tree. Supports advanced patterns like dynamic segments and layouts.</p>
                        </Card>
                    </FeatureGrid>
                </Container>
            </section>

            {/* Bottom CTA */}
            <section style={{
                padding: '120px 0',
                textAlign: 'center',
                borderTop: '1px solid var(--border-color)',
                marginTop: '40px'
            }}>
                <Container>
                    <h2 style={{ fontSize: '3rem', marginBottom: '24px', letterSpacing: '-0.05em' }}>Ready to deploy?</h2>
                    <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px' }}>
                        Start building with Evolv today. Ship universally compatible web applications in minutes.
                    </p>
                    <Button variant="primary" href="/docs" style={{ borderRadius: '8px', fontWeight: 600 }}>
                        Get Started
                    </Button>
                </Container>
            </section>
        </>
    );
}
