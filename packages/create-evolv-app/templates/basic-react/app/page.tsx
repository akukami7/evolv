import React from 'react';

export async function load() {
    return { title: 'Welcome to __APP_NAME__' };
}

export default function Page({ data }: { data: any }) {
    return (
        <div style={{ fontFamily: 'sans-serif', margin: '40px' }}>
            <h1>{data.title}</h1>
            <p>Your Evolv React application is ready.</p>
        </div>
    );
}
