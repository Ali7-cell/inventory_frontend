import React, { useState, useEffect } from 'react';
import { Search, Bell, User, Menu } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

/**
 * Modern Topbar with search and profile dropdown.
 */
const Topbar = ({ toggleSidebar, isCollapsed }) => {
    const { user } = useAuth();
    const [lowStockCount, setLowStockCount] = useState(0);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const response = await api.get('/analytics/dashboard-stats');
                setLowStockCount(response.data.lowStockItems || 0);
            } catch (err) {
                console.error('Failed to fetch alerts:', err);
            }
        };

        fetchAlerts();
        // Refresh alerts every 2 minutes
        const interval = setInterval(fetchAlerts, 120000);
        return () => clearInterval(interval);
    }, []);

    return (
        <header style={{
            height: 'var(--topbar-height)',
            backgroundColor: '#fff',
            borderBottom: '1px solid var(--border-color)',
            position: 'fixed',
            top: 0,
            right: 0,
            left: window.innerWidth <= 768 ? 0 : (isCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)'),
            zIndex: 99,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: window.innerWidth <= 768 ? '0 1rem' : '0 2rem',
            transition: 'left 0.3s ease'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flex: 1 }}>
                <button onClick={toggleSidebar} style={{ color: 'var(--text-muted)', display: 'flex' }}>
                    <Menu size={24} />
                </button>

                <div style={{
                    position: 'relative',
                    maxWidth: '400px',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center'
                }}>
                    <Search
                        size={18}
                        style={{ position: 'absolute', left: '1rem', color: 'var(--text-muted)' }}
                    />
                    <input
                        type="text"
                        placeholder="Search products, stock..."
                        style={{
                            width: '100%',
                            padding: '0.6rem 1rem 0.6rem 2.8rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-main)',
                            fontSize: '0.9rem',
                            outline: 'none',
                            transition: 'var(--transition)'
                        }}
                    />
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <button style={{ color: 'var(--text-muted)', position: 'relative' }}>
                    <Bell size={20} />
                    {lowStockCount > 0 && (
                        <span style={{
                            position: 'absolute',
                            top: '-4px',
                            right: '-4px',
                            background: 'var(--danger)',
                            color: '#fff',
                            fontSize: '10px',
                            width: '16px',
                            height: '16px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: '800'
                        }} title={`${lowStockCount} items low on stock`}>
                            {lowStockCount}
                        </span>
                    )}
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)' }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user?.username || 'User'}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.role || 'Staff'}</p>
                    </div>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: 'var(--bg-main)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--primary)',
                        border: '1px solid var(--border-color)'
                    }}>
                        <User size={24} />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
