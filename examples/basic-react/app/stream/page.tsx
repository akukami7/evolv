import React from 'react';
import { defer } from '@evolv/server';
import { Defer } from '@evolv/react';

export async function load() {
    const fastData = { message: 'This loaded immediately!' };

    // Simulate slow data (like a slow DB query or 3rd party API)
    const slowDataPromise = new Promise<{ slowMessage: string }>(resolve => {
        setTimeout(() => {
            resolve({ slowMessage: 'This loaded after 2 seconds!' });
        }, 2000);
    });

    return {
        type: 'data',
        data: {
            fastData,
            ...defer({
                slowData: slowDataPromise
            })
        }
    };
}

export default function StreamPage({ data }: { data: any }) {
    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <h1>Streaming Boundaries Example</h1>

            <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '4px' }}>
                <h3>Fast Data Area</h3>
                <p>✅ {data.fastData.message}</p>
            </div>

            <div style={{ padding: '15px', border: '1px solid #0066cc', borderRadius: '4px', backgroundColor: '#f0f8ff' }}>
                <h3>Slow Data Area</h3>
                <Defer
                    resolve={data.slowData}
                    fallback={<div style={{ color: '#0066cc' }}>⏳ Loading slow data via streaming boundary...</div>}
                >
                    {(resolvedData: { slowMessage: string }) => (
                        <div style={{ color: 'green', fontWeight: 'bold' }}>
                            ✅ {resolvedData.slowMessage}
                        </div>
                    )}
                </Defer>
            </div>
        </div>
    );
}
