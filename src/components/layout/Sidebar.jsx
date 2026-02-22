import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Database,
    BarChart3,
    ChevronLeft,
    ChevronRight,
    ShoppingBag,
    LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

/**
 * Modern Sidebar Navigation with collapsible state persistence.
 */
const Sidebar = ({ isCollapsed, setCollapsed }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const navItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Products', path: '/products', icon: Package },
        { name: 'Stock', path: '/stock', icon: Database },
        { name: 'POS (Sales)', path: '/pos', icon: ShoppingBag },
        { name: 'Reports', path: '/reports', icon: BarChart3 },
    ];

    const sidebarStyle = {
        width: isCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        backgroundColor: '#fff',
        borderRight: '1px solid var(--border-color)',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        transition: 'all 0.3s ease',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        transform: (window.innerWidth <= 768 && isCollapsed) ? 'translateX(-100%)' : 'translateX(0)',
        boxShadow: (window.innerWidth <= 768 && !isCollapsed) ? '0 0 20px rgba(0,0,0,0.1)' : 'none'
    };

    // Add resize listener to handle automatic collapse on mobile
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth <= 768) {
                setCollapsed(true);
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, [setCollapsed]);

    return (
        <aside style={sidebarStyle}>
            <div style={{
                padding: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                borderBottom: '1px solid var(--border-color)',
                height: 'var(--topbar-height)'
            }}>
                <div style={{
                    background: 'var(--primary)',
                    color: '#fff',
                    padding: '0.5rem',
                    borderRadius: '8px',
                    display: 'flex'
                }}>
                    <ShoppingBag size={24} />
                </div>
                {!isCollapsed && <span style={{ fontWeight: '800', fontSize: '1.2rem', color: 'var(--text-main)', whiteSpace: 'nowrap' }}>DreamsPOS</span>}
            </div>

            <nav style={{ padding: '1rem', flex: 1 }}>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {navItems.map((item) => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                style={({ isActive }) => ({
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem',
                                    padding: '0.75rem 1rem',
                                    borderRadius: '8px',
                                    color: isActive ? '#fff' : 'var(--text-muted)',
                                    backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                                    transition: 'var(--transition)',
                                    overflow: 'hidden'
                                })}
                            >
                                <item.icon size={20} />
                                {!isCollapsed && <span style={{ fontWeight: '500' }}>{item.name}</span>}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
            <button
                onClick={() => setCollapsed(!isCollapsed)}
                style={{
                    padding: '1rem',
                    borderTop: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: isCollapsed ? 'center' : 'flex-end',
                    color: 'var(--text-muted)'
                }}
            >
                {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>

            <button
                onClick={() => { logout(); navigate('/login'); }}
                style={{
                    padding: '1rem',
                    borderTop: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: isCollapsed ? '0' : '1rem',
                    justifyContent: isCollapsed ? 'center' : 'flex-start',
                    color: 'var(--danger)',
                    transition: 'var(--transition)'
                }}
            >
                <LogOut size={20} />
                {!isCollapsed && <span style={{ fontWeight: '600' }}>Logout</span>}
            </button>
        </aside>
    );
};

export default Sidebar;
