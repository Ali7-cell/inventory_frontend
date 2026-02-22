import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

/**
 * Main Layout wrapper for the dashboard.
 */
const Layout = ({ children }) => {
    const [isCollapsed, setCollapsed] = useState(() => {
        const saved = localStorage.getItem('sidebar-collapsed');
        return saved === 'true';
    });

    useEffect(() => {
        localStorage.setItem('sidebar-collapsed', isCollapsed);
    }, [isCollapsed]);

    return (
        <div className="layout-wrapper" style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar isCollapsed={isCollapsed} setCollapsed={setCollapsed} />

            {/* Mobile Overlay */}
            {!isCollapsed && window.innerWidth <= 768 && (
                <div
                    onClick={() => setCollapsed(true)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        zIndex: 999,
                        backdropFilter: 'blur(4px)'
                    }}
                />
            )}

            <main className="main-content" style={{
                flex: 1,
                marginLeft: window.innerWidth <= 768 ? 0 : (isCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)'),
                transition: 'margin 0.3s ease',
                backgroundColor: 'var(--bg-main)',
                minHeight: '100vh'
            }}>
                <Topbar
                    toggleSidebar={() => setCollapsed(!isCollapsed)}
                    isCollapsed={isCollapsed}
                />

                <div className="page-container" style={{
                    padding: window.innerWidth <= 768 ? '1rem' : '2rem',
                    marginTop: 'var(--topbar-height)'
                }}>
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
