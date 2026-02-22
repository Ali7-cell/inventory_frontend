import React from 'react';

/**
 * Reusable Button component with modern hover effects.
 */
const Button = ({ children, variant = 'primary', onClick, type = 'button', disabled = false, className = '', icon: Icon }) => {
    const variants = {
        primary: {
            backgroundColor: 'var(--primary)',
            color: '#fff',
        },
        secondary: {
            backgroundColor: 'var(--secondary)',
            color: '#fff',
        },
        danger: {
            backgroundColor: 'var(--danger)',
            color: '#fff',
        },
        outline: {
            backgroundColor: 'transparent',
            color: 'var(--primary)',
            border: '1px solid var(--primary)',
        }
    };

    const style = {
        padding: '0.6rem 1.2rem',
        borderRadius: '8px',
        fontWeight: '500',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        transition: 'var(--transition)',
        ...variants[variant],
        opacity: disabled ? 0.6 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            style={style}
            className={`btn-${variant} ${className}`}
            onMouseOver={(e) => !disabled && (e.currentTarget.style.filter = 'brightness(110%)')}
            onMouseOut={(e) => !disabled && (e.currentTarget.style.filter = 'brightness(100%)')}
        >
            {Icon && <Icon size={18} />}
            {children}
        </button>
    );
};

export default Button;
