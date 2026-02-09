import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { FiLock, FiUser, FiArrowRight, FiShield, FiKey, FiAlertCircle, FiArrowLeft } from 'react-icons/fi';

const LoginPage = ({ onLogin }) => {
    const navigate = useNavigate();
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const colors = {
        bg: '#ffffff',        // White
        primary: '#4361ee',   // Vibrant Blue
        secondary: '#7209b7', // Deep Purple
        text: '#0f172a',      // Slate 900
        muted: '#64748b',     // Slate 500
        border: '#e2e8f0',     // Slate 200
        inputBg: '#f8fafc',   // Slate 50
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });
            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('role', data.user.role); // Store actual role from backend
                localStorage.setItem('department', data.user.department || ''); // Store department
                localStorage.setItem('username', data.user.username); // Store username
                localStorage.setItem('isAdminLoggedIn', 'true'); // Critical for App.jsx check
                if (onLogin) onLogin(); // Update App state
                navigate('/admin/dashboard');
            } else {
                setError(data.message || 'Invalid credentials');
            }
        } catch (err) {
            setError('Server error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ height: '100vh', width: '100vw', display: 'flex', overflow: 'hidden', background: colors.bg, fontFamily: "'Inter', sans-serif" }}>

            {/* Left Side - 3D Visual */}
            <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', overflow: 'hidden', perspective: '1000px' }}>

                {/* Back to Home Button */}
                <Link to="/" style={{ position: 'absolute', top: '2rem', left: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: colors.muted, fontWeight: '600', transition: 'color 0.2s', zIndex: 10 }}>
                    <FiArrowLeft /> Back to Home
                </Link>

                <div style={{ position: 'absolute', inset: 0, opacity: 0.4, backgroundImage: `linear-gradient(${colors.primary} 1px, transparent 1px), linear-gradient(90deg, ${colors.primary} 1px, transparent 1px)`, backgroundSize: '40px 40px' }}></div>

                {/* 3D Floating Element */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8, rotateX: 20 }}
                    animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    style={{ position: 'relative', width: '400px', height: '500px', transformStyle: 'preserve-3d' }}
                >
                    {/* Main Card */}
                    <motion.div
                        animate={{ y: [0, -20, 0], rotateY: [0, 5, 0] }}
                        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
                        style={{
                            position: 'absolute', inset: 0, background: 'white', borderRadius: '30px',
                            boxShadow: '0 50px 100px -20px rgba(50, 50, 93, 0.15), 0 30px 60px -30px rgba(0, 0, 0, 0.2)',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                            border: `1px solid ${colors.border}`, padding: '2rem'
                        }}
                    >
                        <div style={{ width: '120px', height: '120px', background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`, borderRadius: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem', boxShadow: `0 20px 40px -10px ${colors.primary}50` }}>
                            <FiShield color="white" size={60} />
                        </div>
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', color: colors.text, marginBottom: '0.5rem', textAlign: 'center' }}>Secure Access</h2>
                        <p style={{ color: colors.muted, textAlign: 'center', lineHeight: 1.6 }}>
                            Restricted data environment.<br />Authorized personnel only.
                        </p>
                    </motion.div>

                    {/* Floating Elements behind */}
                    <motion.div
                        animate={{ y: [0, 30, 0], rotate: [0, -10, 0] }}
                        transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut', delay: 1 }}
                        style={{
                            position: 'absolute', top: '-10%', right: '-10%', width: '150px', height: '150px',
                            background: colors.secondary, borderRadius: '30px', zIndex: -1, opacity: 0.2, filter: 'blur(20px)'
                        }}
                    />
                    <motion.div
                        animate={{ y: [0, -40, 0], rotate: [0, 10, 0] }}
                        transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut', delay: 0.5 }}
                        style={{
                            position: 'absolute', bottom: '-5%', left: '-10%', width: '200px', height: '200px',
                            background: colors.primary, borderRadius: '50%', zIndex: -1, opacity: 0.2, filter: 'blur(30px)'
                        }}
                    />
                </motion.div>
            </div>

            {/* Right Side - Login Form */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5%' }}>
                <div style={{ width: '100%', maxWidth: '450px' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <div style={{ marginBottom: '3rem' }}>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: colors.text, marginBottom: '1rem', letterSpacing: '-1px' }}>Welcome Back</h1>
                            <p style={{ fontSize: '1.1rem', color: colors.muted }}>Please enter your credentials to access the admin dashboard.</p>
                        </div>

                        <form onSubmit={handleLogin}>
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 }}
                                style={{ marginBottom: '1.5rem' }}
                            >
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: colors.text }}>Username</label>
                                <div style={{ position: 'relative' }}>
                                    <FiUser style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: colors.muted }} />
                                    <input
                                        type="text"
                                        placeholder="Enter your username"
                                        value={credentials.username}
                                        onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                                        style={{ width: '100%', padding: '1rem 1rem 1rem 3rem', borderRadius: '12px', border: `2px solid ${colors.border}`, background: colors.inputBg, fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s', color: colors.text }}
                                        onFocus={(e) => e.target.style.borderColor = colors.primary}
                                        onBlur={(e) => e.target.style.borderColor = colors.border}
                                    />
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 }}
                                style={{ marginBottom: '2.5rem' }}
                            >
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: colors.text }}>Password</label>
                                <div style={{ position: 'relative' }}>
                                    <FiLock style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: colors.muted }} />
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={credentials.password}
                                        onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                                        style={{ width: '100%', padding: '1rem 1rem 1rem 3rem', borderRadius: '12px', border: `2px solid ${colors.border}`, background: colors.inputBg, fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s', color: colors.text }}
                                        onFocus={(e) => e.target.style.borderColor = colors.primary}
                                        onBlur={(e) => e.target.style.borderColor = colors.border}
                                    />
                                </div>
                            </motion.div>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem', borderRadius: '10px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}
                                >
                                    <FiAlertCircle /> {error}
                                </motion.div>
                            )}

                            <motion.button
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 }}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={isLoading}
                                style={{ width: '100%', padding: '1.2rem', background: colors.text, color: 'white', border: 'none', borderRadius: '14px', fontSize: '1.1rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', boxShadow: '0 10px 20px -5px rgba(0,0,0,0.1)' }}
                            >
                                {isLoading ? 'Authenticating...' : <>Login to Dashboard <FiArrowRight /></>}
                            </motion.button>
                        </form>

                        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: colors.muted }}>
                            <a href="#" style={{ color: colors.primary, textDecoration: 'none', fontWeight: '600' }}>Forgot password?</a>
                        </div>
                    </motion.div>
                </div>
            </div>

        </div>
    );
};

export default LoginPage;
