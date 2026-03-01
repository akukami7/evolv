import React from 'react';
import { getPost } from '../../../lib/posts';
import type { RouteContext } from '@evolv/core';

export async function load(ctx: RouteContext) {
    const post = getPost(ctx.params.slug as string);
    if (!post) throw new Error('Not found');
    return { post };
}

export default function BlogPost({ data }: { data: any }) {
    return (
        <div style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
            <a href="/" style={{ color: '#666', textDecoration: 'none' }}>&larr; Back to home</a>
            <h1 style={{ marginTop: '2rem' }}>{data.post.title}</h1>
            <p style={{ lineHeight: 1.6 }}>{data.post.content}</p>
        </div>
    );
}
