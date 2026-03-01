import React from 'react';
import { getPosts } from '../lib/posts';

export async function load() {
    return { posts: getPosts() };
}

export default function BlogHome({ data }: { data: any }) {
    return (
        <div style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
            <h1>__APP_NAME__</h1>
            <ul style={{ padding: 0, listStyle: 'none' }}>
                {data.posts.map((p: any) => (
                    <li key={p.slug} style={{ marginBottom: '1rem' }}>
                        <a href={`/blog/${p.slug}`} style={{ color: '#000', fontWeight: 'bold' }}>{p.title}</a>
                        <p style={{ margin: '4px 0', color: '#666' }}>{p.content}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
}
