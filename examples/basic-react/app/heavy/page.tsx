import React, { useMemo } from 'react';

function generateHeavyData() {
    return Array.from({ length: 10000 }).map((_, i) => ({
        id: i,
        value: Math.random().toString(36).substring(7)
    }));
}

export default function HeavyPage() {
    const data = useMemo(() => generateHeavyData(), []);

    return (
        <div style={{ padding: '2rem' }}>
            <h1>Heavy Component Route</h1>
            <p>This route bundles a heavy payload to test route-level code splitting.</p>
            <div style={{ height: '400px', overflowY: 'auto', border: '1px solid #ccc' }}>
                {data.slice(0, 100).map(item => (
                    <div key={item.id}>Item {item.id}: {item.value}</div>
                ))}
                <div>... and 9900 more items</div>
            </div>
        </div>
    );
}
