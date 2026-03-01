import React, { useState, useEffect } from 'react';

export default function ThemeToggle() {
    const [dark, setDark] = useState(false);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    }, [dark]);

    return (
        <button
            onClick={() => setDark(d => !d)}
            className="island-btn theme-toggle"
        >
            {dark ? '☀️ Light' : '🌙 Dark'}
        </button>
    );
}
