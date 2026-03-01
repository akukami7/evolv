import React from 'react';

export function Container({ children, style }: { children: React.ReactNode, style?: React.CSSProperties }) {
    return (
        <div className="container" style={style}>
            {children}
        </div>
    );
}
