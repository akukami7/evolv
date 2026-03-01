import React from 'react';

export default function RewrittenPage() {
    return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1>Rewritten Page</h1>
            <p>If you see this from the root URL / with a middleware rewrite, it worked!</p>
        </div>
    );
}
