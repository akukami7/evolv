import React from 'react';
import { Container } from '../components/Container';

export default function DocsPage() {
    return (
        <Container style={{ display: 'flex', gap: '3rem', paddingTop: '3rem', paddingBottom: '3rem' }}>
            {/* Sidebar */}
            <aside style={{ width: '250px', flexShrink: 0, position: 'sticky', top: '100px', alignSelf: 'start', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
                <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Getting Started</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', fontSize: '0.875rem' }}>
                    <li style={{ marginBottom: '0.5rem' }}><a href="#" style={{ fontWeight: 600, color: 'var(--text-color)' }}>Introduction</a></li>
                    <li style={{ marginBottom: '0.5rem' }}><a href="#">Installation</a></li>
                    <li style={{ marginBottom: '0.5rem' }}><a href="#">Project Structure</a></li>
                </ul>

                <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Core Concepts</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', fontSize: '0.875rem' }}>
                    <li style={{ marginBottom: '0.5rem' }}><a href="#">Routing</a></li>
                    <li style={{ marginBottom: '0.5rem' }}><a href="#">Data Loading</a></li>
                    <li style={{ marginBottom: '0.5rem' }}><a href="#">Server Components</a></li>
                    <li style={{ marginBottom: '0.5rem' }}><a href="#">API Endpoints</a></li>
                </ul>
            </aside>

            {/* Content */}
            <main style={{ flex: 1, maxWidth: '800px' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Introduction</h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '3rem' }}>
                    Welcome to the Evolv Framework documentation. Here you will learn everything you need to know about building universal web applications.
                </p>

                <div style={{ padding: '1.5rem', background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '3rem' }}>
                    <h4 style={{ margin: '0 0 0.5rem' }}>Note on Beta Status</h4>
                    <p style={{ margin: 0, fontSize: '0.875rem' }}>Evolv is currently under active development. Expect API changes as we approach version 1.0.</p>
                </div>

                <h2 style={{ marginTop: '3rem', marginBottom: '1rem' }}>What is Evolv?</h2>
                <p>Evolv is a framework-agnostic web application layer designed to eliminate boilerplate without obscuring the underlying web standards it relies on.</p>
                <p>Instead of creating custom magical APIs like <code>getServerSideProps</code> or global configuration functions, Evolv exposes a single <code>load()</code> contract that explicitly returns exactly what it needs to send down the wire.</p>

                <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Key Features</h3>
                <ul style={{ paddingLeft: '1.5rem', lineHeight: 1.8 }}>
                    <li><strong>Universal</strong>: Adapters available for React, Vue, Svelte, and Solid.</li>
                    <li><strong>Web Standards First</strong>: Built completely entirely around standard <code>Request</code> and <code>Response</code> objects.</li>
                    <li><strong>Vite Powered</strong>: Sub-second hot module replacement and insanely fast builds.</li>
                    <li><strong>Production Ready</strong>: Fully optimized splitting, SSR HTML streaming, and zero-JS routing capabilities out of the box.</li>
                </ul>
            </main>
        </Container>
    );
}
