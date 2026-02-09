import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiBox, FiMapPin, FiUsers, FiCalendar, FiGrid, FiEye, FiLogOut, FiSettings, FiMenu, FiX } from 'react-icons/fi';
import { motion } from 'framer-motion';

const Sidebar = ({ onLogout }) => {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    const toggleSidebar = () => setIsOpen(!isOpen);

    const menuItems = [
        { path: '/admin/dashboard', icon: <FiHome />, label: 'Dashboard' },
        { path: '/admin/blocks', icon: <FiBox />, label: 'Blocks' },
        { path: '/admin/rooms', icon: <FiMapPin />, label: 'Rooms' },
        { path: '/admin/students', icon: <FiUsers />, label: 'Students' },
        { path: '/admin/exams', icon: <FiCalendar />, label: 'Exams' },
    ];

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                className="mobile-menu-toggle"
                onClick={toggleSidebar}
            >
                <FiMenu size={24} color="#0f172a" />
            </button>

            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="mobile-overlay"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <div
                className={`sidebar-container ${isOpen ? 'open' : ''}`}
                style={{
                    width: '280px',
                    height: '100vh',
                    background: '#ffffff',
                    borderRight: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'fixed',
                    left: 0,
                    top: 0,
                    zIndex: 1050, // Higher than overlay
                    transition: 'transform 0.3s ease-in-out'
                }}
            >
                <div style={{
                    padding: '2.5rem 2rem',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            background: '#0f172a',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: '800',
                            fontSize: '0.9rem'
                        }}>
                            EP
                        </div>
                        <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>
                            EXAMSEAT PRO
                        </span>
                    </div>

                    {/* Close Button (Mobile Only) */}
                    <button
                        className="mobile-menu-toggle"
                        onClick={() => setIsOpen(false)}
                        style={{ position: 'static', border: 'none', background: 'transparent', boxShadow: 'none', padding: 0 }}
                    >
                        <FiX size={24} />
                    </button>
                </div>

                <nav style={{ flex: 1, padding: '2rem 0', overflowY: 'auto' }}>
                    <div style={{ padding: '0 2rem 1rem', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', letterSpacing: '1px', textTransform: 'uppercase' }}>
                        Main Menu
                    </div>
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsOpen(false)} // Close on navigate
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem',
                                    padding: '1rem 2rem',
                                    color: isActive ? '#0f172a' : '#64748b',
                                    background: isActive ? '#f1f5f9' : 'transparent',
                                    borderLeft: isActive ? '4px solid #0f172a' : '4px solid transparent',
                                    transition: 'all 0.2s',
                                    fontWeight: isActive ? '700' : '500',
                                    textDecoration: 'none',
                                    fontSize: '0.95rem'
                                }}
                            >
                                <span style={{ fontSize: '1.25rem' }}>{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div style={{ padding: '2rem', borderTop: '1px solid #e2e8f0' }}>
                    <button
                        onClick={onLogout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            width: '100%',
                            padding: '1rem',
                            background: '#0f172a',
                            color: 'white',
                            border: 'none',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            justifyContent: 'center',
                            transition: 'background 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
                        onMouseOut={(e) => e.currentTarget.style.background = '#0f172a'}
                    >
                        <FiLogOut />
                        <span>LOGOUT</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
