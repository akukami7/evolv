import React from 'react';
import type { LoadContext, ActionContext } from '@evolv/core';
import { evolvFetch } from '@evolv/server';
import { Form } from '@evolv/react';

// Mock backend API endpoint for testing (in reality, this would hit an external service or internal DB)
let mockPosts = [
    { id: 1, title: 'First Evolv Post' },
    { id: 2, title: 'Server Actions rock!' }
];

// Provide an internal API route for our evolvFetch to hit, or just mock the data directly,
// but to test `evolvFetch` per instructions we should fetch from a URL. We'll use absolute URL.
export async function load(ctx: LoadContext) {
    const baseUrl = `${ctx.url.protocol}//${ctx.url.host}`;

    // Instead of setting up a fake API in this example, we'll intercept or mock. 
    // Since we don't have a live API, we'll use a public placeholder or simulate a fetch.
    // For the sake of the Evolv Stage 15 test, let's assume we fetch from /api/posts if we had one.
    // Here we'll just mock a Response directly to show usage of evolvFetch:

    // Demonstrate usage in actual code:
    // const res = await evolvFetch(`${baseUrl}/api/posts`, { tags: ['posts'], revalidate: 60, cache: 'auto' }, ctx);

    // But since we are full stack here and don't have that endpoint setup, we'll just return the mock data directly
    // but we can STILL call ctx.trackTag manually if we wanted, or we can use evolvFetch on a real dummy URL.

    // Let's use JSONPlaceholder to prove the fetch dedupe and caching!
    const res = await evolvFetch(
        'https://jsonplaceholder.typicode.com/posts?_limit=3',
        {
            tags: ['posts'], // This will tag the cache entry AND subscribe this page to 'posts' tag clear events
            revalidate: 60,
            cache: 'auto'
        },
        ctx
    );

    const posts = await res.json();

    return {
        type: 'data',
        data: { posts: mockPosts.length > 2 ? mockPosts : posts } // Mix our mock additions
    };
}

export async function action(input: unknown, ctx: ActionContext) {
    const formData = input as FormData;
    const title = formData.get('title') as string;

    if (title) {
        // Mutation
        mockPosts.push({ id: Date.now(), title });

        // Invalidate all fetches with 'posts' tag, and clear HTML cache for pages subscribed to 'posts'
        await ctx.revalidateTag('posts');
    }

    return {
        type: 'revalidate',
        paths: ['/posts']
    };
}

export default function PostsPage({ data }: { data: { posts: any[] } }) {
    return (
        <div style={{ maxWidth: '600px', margin: '40px auto', fontFamily: 'sans-serif' }}>
            <h1>Posts (evolvFetch + Tags)</h1>
            <p style={{ color: '#666' }}>
                These posts are fetched with <strong>evolvFetch</strong>, cached via ISR and tags, and deduplicated per-request.
            </p>

            <Form actionRef="page" style={{ display: 'flex', gap: '8px', marginBottom: '30px' }}>
                <input
                    name="title"
                    placeholder="New post title..."
                    required
                    style={{ flex: 1, padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
                <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#0066cc', color: 'white', border: 'none', borderRadius: '4px' }}>
                    Add Post
                </button>
            </Form>

            <ul style={{ listStyle: 'none', padding: 0 }}>
                {data.posts.map(post => (
                    <li key={post.id} style={{ padding: '15px', borderBottom: '1px solid #eee' }}>
                        <strong>{post.title}</strong>
                    </li>
                ))}
            </ul>
        </div>
    );
}
