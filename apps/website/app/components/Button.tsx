import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'magic';
    href?: string;
    children?: React.ReactNode;
    style?: React.CSSProperties;
    className?: string;
}

export function Button({ children, variant = 'primary', href, className = '', ...props }: ButtonProps) {
    const baseStyle: React.CSSProperties = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0.75rem 1.75rem',
        borderRadius: '8px', // More structural, less pill-like
        fontSize: '0.95rem',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        textDecoration: 'none',
        lineHeight: 1,
    };

    const primaryStyle: React.CSSProperties = {
        backgroundColor: 'var(--accent-color)',
        color: 'white',
        border: '1px solid var(--accent-color)',
    };

    const secondaryStyle: React.CSSProperties = {
        backgroundColor: 'white',
        color: 'var(--text-color)',
        border: '1px solid var(--border-color)',
    };

    const ghostStyle: React.CSSProperties = {
        backgroundColor: 'transparent',
        color: 'var(--text-secondary)',
        border: '1px solid transparent',
        padding: '0.5rem 1rem',
    };

    const magicStyle: React.CSSProperties = {
        // The magic styles are entirely driven by the .btn-magic CSS class
    };

    const style = {
        ...baseStyle,
        ...(variant === 'primary' ? primaryStyle : variant === 'secondary' ? secondaryStyle : variant === 'ghost' ? ghostStyle : magicStyle),
        ...(props.style || {})
    };

    const combinedClassName = `btn-${variant} ${className}`.trim();

    if (href) {
        return <a href={href} style={style} className={combinedClassName}>{children}</a>;
    }

    return (
        <button style={style} className={combinedClassName} {...props}>
            {children}
        </button>
    );
}
