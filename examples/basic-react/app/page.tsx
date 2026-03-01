import type { LoadContext, LoadResult } from '@evolv/core';
import { Link } from '@evolv/react/client';
import { createIsland } from '@evolv/react/island';

const Counter = createIsland(
  () => import('./islands/Counter'),
  { moduleId: './islands/Counter', hydrate: 'visible' },
);

const ThemeToggle = createIsland(
  () => import('./islands/ThemeToggle'),
  { moduleId: './islands/ThemeToggle', hydrate: 'idle' },
);

export const meta = {
  title: 'Home | Evolv',
  description: 'Welcome to Evolv — a full-stack React SSR framework',
};

export async function load(_ctx: LoadContext): Promise<LoadResult> {
  return {
    type: 'data',
    data: {
      message: 'Hello from Evolv!',
      features: ['Server-side rendering', 'File-system routing', 'API routes', 'TypeScript', 'Islands architecture'],
    },
  };
}

interface Props {
  data: {
    message: string;
    features: string[];
  };
}

export default function HomePage({ data }: Props) {
  return (
    <main style={{ fontFamily: 'sans-serif', maxWidth: 640, margin: '4rem auto', padding: '0 1rem' }}>
      <h1>{data.message}</h1>
      <ul>
        {data.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <section style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #ddd', borderRadius: 8 }}>
        <h2>Islands Demo</h2>
        <p style={{ color: '#666' }}>
          These components are server-rendered as static HTML. Without JS, the buttons are inert.
          Islands hydrate independently using different strategies.
        </p>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginTop: '1rem' }}>
          <div>
            <h3>Counter (hydrate: visible)</h3>
            <Counter initial={5} />
          </div>
          <div>
            <h3>Theme Toggle (hydrate: idle)</h3>
            <ThemeToggle />
          </div>
        </div>
      </section>

      <nav style={{ marginTop: '2rem' }}>
        <Link href="/">Home</Link>
        {' · '}
        <Link href="/about">About</Link>
        {' · '}
        <a href="/api/hello">API /api/hello</a>
      </nav>
    </main>
  );
}
