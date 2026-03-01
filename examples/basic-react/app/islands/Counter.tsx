import React, { useState } from 'react';

export default function Counter({ initial = 0 }: { initial?: number }) {
    const [count, setCount] = useState(initial);

    return (
        <div className="island-counter">
            <span className="count-display">{count}</span>
            <button
                onClick={() => setCount(c => c + 1)}
                className="island-btn"
            >
                +
            </button>
            <button
                onClick={() => setCount(c => c - 1)}
                className="island-btn"
            >
                −
            </button>
        </div>
    );
}
