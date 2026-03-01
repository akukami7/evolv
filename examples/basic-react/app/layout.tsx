export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontFamily: 'sans-serif', color: '#333', backgroundColor: '#f9f9f9', minHeight: '100vh', margin: 0 }}>
      <header style={{ backgroundColor: '#222', color: '#fff', padding: '1rem' }}>
        <nav style={{ display: 'flex', gap: '1rem' }}>
          <a href="/" style={{ color: '#fff', textDecoration: 'none' }}>Home</a>
          <a href="/about" style={{ color: '#fff', textDecoration: 'none' }}>About</a>
          <a href="/static" style={{ color: '#fff', textDecoration: 'none' }}>Static Page</a>
          <a href="/blog/hello" style={{ color: '#fff', textDecoration: 'none' }}>Blog: Hello</a>
        </nav>
      </header>
      <main style={{ padding: '2rem' }}>
        {children}
      </main>
      <footer style={{ padding: '1rem', borderTop: '1px solid #ccc', marginTop: '2rem', textAlign: 'center' }}>
        Evolv Framework &copy; 2026
      </footer>
    </div>
  );
}
