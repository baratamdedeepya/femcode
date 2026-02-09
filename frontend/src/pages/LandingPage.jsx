import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValue } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getPublicStats } from '../services/api';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiCheckCircle, FiShield, FiClock, FiCpu, FiGrid, FiLayers, FiTarget, FiArrowRight } from 'react-icons/fi';

// Register GSAP Plugin
gsap.registerPlugin(ScrollTrigger);

const LandingPage = () => {
    const scrollRef = useRef(null);
    const [stats, setStats] = useState({
        students: 0,
        exams: 0,
        departments: 0,
        seatsGenerated: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await getPublicStats();
                if (response.data.success) {
                    setStats(response.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch public stats", error);
            }
        };
        fetchStats();
    }, []);

    // Mouse tilt effect for 3D Hero Scene
    // Mouse tilt effect for 3D Hero Scene - REMOVED


    useEffect(() => {
        // GSAP Animations
        const ctx = gsap.context(() => {
            // Hero Text Reveal
            gsap.from('.hero-text', {
                y: 50,
                opacity: 0,
                duration: 1,
                stagger: 0.15,
                ease: 'power3.out',
                delay: 0.2
            });

            // Feature Cards Stagger
            gsap.from('.feature-card', {
                y: 50,
                duration: 0.8,
                stagger: 0.1,
                scrollTrigger: {
                    trigger: '.features-grid',
                    start: 'top 85%',
                }
            });



        }, scrollRef);

        return () => ctx.revert();
    }, []);

    // Updated Professional Palette (Royal Blue / Slate)
    const colors = {
        bg: '#f8fafc',        // Very light slate bg
        primary: '#2563eb',   // Royal Blue
        secondary: '#475569', // Slate 600
        text: '#1e293b',      // Slate 800
        cardBg: '#ffffff',
        accent: '#3b82f6',
        border: '#e2e8f0',
        success: '#10b981'
    };

    return (
        <div ref={scrollRef} style={{ background: colors.bg, minHeight: '100vh', fontFamily: "'Inter', sans-serif", color: colors.text, overflowX: 'hidden' }}>

            {/* Navbar */}
            <nav style={{ position: 'fixed', top: 0, left: 0, width: '100%', padding: '1.5rem 5%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 100, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(12px)' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: colors.text }}>
                    Exam <span style={{ color: colors.primary }}>Alloc</span>
                </div>
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', fontWeight: '500', fontSize: '1rem', color: colors.muted }}>
                    <Link to="/student-lookup" style={{ textDecoration: 'none', color: 'inherit' }}>Student Login</Link>
                    <Link to="/login">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            style={{ padding: '0.6rem 1.5rem', background: 'transparent', color: colors.primary, border: `2px solid ${colors.primary}`, borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}
                        >
                            Institute Login
                        </motion.button>
                    </Link>
                </div>
            </nav>

            {/* Centered Hero Section */}
            <div style={{ minHeight: '100vh', paddingTop: '140px', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>

                {/* Background Gradients */}
                <div style={{ position: 'absolute', top: '-20%', left: '50%', transform: 'translateX(-50%)', width: '1200px', height: '800px', background: `radial-gradient(ellipse at center, ${colors.primary}10, transparent 70%)`, pointerEvents: 'none' }}></div>

                {/* Hero Text Content */}
                <div style={{ textAlign: 'center', maxWidth: '900px', padding: '0 2rem', marginBottom: '4rem', zIndex: 10 }}>
                    <h1 className="hero-text" style={{ fontSize: '4.5rem', fontWeight: '800', lineHeight: 1.1, marginBottom: '1.5rem', color: colors.text, letterSpacing: '-1px' }}>
                        Smart Exam Seating <span style={{ color: colors.primary }}>Arrangement</span>
                    </h1>
                    <p className="hero-text" style={{ fontSize: '1.25rem', color: colors.muted, lineHeight: 1.6, maxWidth: '700px', margin: '0 auto 2.5rem' }}>
                        Automate exam seat allocation and prevent malpractice with dynamic, randomized seating plans for students.
                    </p>

                    {/* Access Cards */}
                    <div className="hero-text" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginTop: '2rem', width: '100%', maxWidth: '800px', margin: '3rem auto 0' }}>

                        {/* Student Card */}
                        <Link to="/student-lookup" style={{ textDecoration: 'none' }}>
                            <motion.div
                                whileHover={{ y: -10, boxShadow: '0 25px 50px -12px rgba(37, 99, 235, 0.25)' }}
                                whileTap={{ scale: 0.98 }}
                                style={{
                                    background: 'white', padding: '2.5rem', borderRadius: '24px',
                                    border: `1px solid ${colors.border}`, textAlign: 'left', cursor: 'pointer',
                                    height: '100%', display: 'flex', flexDirection: 'column',
                                    justifyContent: 'space-between', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
                                }}
                            >
                                <div>
                                    <div style={{ width: '60px', height: '60px', background: '#eff6ff', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: colors.primary }}>
                                        <FiTarget size={28} />
                                    </div>
                                    <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: colors.text, marginBottom: '0.5rem', lineHeight: 1.2 }}>Student<br />Access</h3>
                                    <p style={{ color: colors.secondary, marginBottom: '2rem', fontSize: '0.95rem', lineHeight: 1.6 }}>Instantly find your exam hall, room number, and seating position.</p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: colors.primary, fontWeight: '700', fontSize: '1rem' }}>
                                    Find My Seat <FiArrowRight />
                                </div>
                            </motion.div>
                        </Link>

                        {/* Admin Card */}
                        <Link to="/login" style={{ textDecoration: 'none' }}>
                            <motion.div
                                whileHover={{ y: -10, boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.15)' }}
                                whileTap={{ scale: 0.98 }}
                                style={{
                                    background: 'white', padding: '2.5rem', borderRadius: '24px',
                                    border: `1px solid ${colors.border}`, textAlign: 'left', cursor: 'pointer',
                                    height: '100%', display: 'flex', flexDirection: 'column',
                                    justifyContent: 'space-between', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
                                }}
                            >
                                <div>
                                    <div style={{ width: '60px', height: '60px', background: '#f8fafc', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: colors.text, border: `1px solid ${colors.border}` }}>
                                        <FiShield size={28} />
                                    </div>
                                    <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: colors.text, marginBottom: '0.5rem', lineHeight: 1.2 }}>Institute<br />Login</h3>
                                    <p style={{ color: colors.secondary, marginBottom: '2rem', fontSize: '0.95rem', lineHeight: 1.6 }}>Manage exams, students, rooms, and generate seating plans.</p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: colors.text, fontWeight: '700', fontSize: '1rem' }}>
                                    Access Dashboard <FiArrowRight />
                                </div>
                            </motion.div>
                        </Link>
                    </div>
                </div>

                {/* Hero Creative Visual (Below Text) */}
                <motion.div
                    className="hero-visual"
                    initial={{ opacity: 0, y: 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.5, ease: 'backOut' }}
                    style={{
                        width: '100%',
                        maxWidth: '1200px',
                        display: 'flex',
                        justifyContent: 'center',
                        marginTop: '4rem',
                        position: 'relative',
                        zIndex: 1
                    }}
                >
                    <img
                        src="/hero-image.jpeg"
                        alt="Exam Seating Visualization"
                        style={{
                            width: '100%',
                            height: 'auto',
                            maxHeight: '600px',
                            objectFit: 'contain',
                            filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.1))'
                        }}
                    />
                </motion.div>

            </div>

            <div className="stats-section" style={{ padding: '6rem 5%', borderTop: `1px solid ${colors.border}`, background: 'white' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center', maxWidth: '1000px', margin: '0 auto' }}>
                    {[
                        { label: 'Students Managed', value: stats.students, suffix: '+' },
                        { label: 'Exams Conducted', value: stats.exams, suffix: '' },
                        { label: 'Departments', value: stats.departments, suffix: '' },
                        { label: 'Seats Generated', value: stats.seatsGenerated, suffix: '' },
                    ].map((stat, i) => (
                        <div key={i}>
                            <div style={{ fontSize: '3rem', fontWeight: '900', color: colors.text, marginBottom: '0.5rem' }}>
                                <span className="stat-number">{stat.value}</span>{stat.suffix}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: colors.muted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Department Distribution Section */}
            <div style={{ padding: '6rem 5%', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', position: 'relative', overflow: 'hidden' }}>
                {/* Background Decorative Elements */}
                <div style={{ position: 'absolute', top: '10%', right: '-5%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(37, 99, 235, 0.1), transparent)', filter: 'blur(60px)' }}></div>
                <div style={{ position: 'absolute', bottom: '10%', left: '-5%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1), transparent)', filter: 'blur(60px)' }}></div>

                <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
                    {/* Section Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                <FiGrid style={{ fontSize: '2rem', color: colors.primary }} />
                                <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: colors.text, margin: 0, letterSpacing: '-0.5px' }}>
                                    Department Distribution
                                </h2>
                            </div>
                            <p style={{ fontSize: '1.1rem', color: colors.secondary, margin: 0 }}>
                                Student allocation across academic departments
                            </p>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.3)' }}
                            whileTap={{ scale: 0.95 }}
                            style={{
                                padding: '0.875rem 1.75rem',
                                background: 'white',
                                color: colors.primary,
                                border: `2px solid ${colors.primary}`,
                                borderRadius: '12px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontSize: '1rem',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                        >
                            Detailed Report <FiArrowRight />
                        </motion.button>
                    </div>

                    {/* Department Cards Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
                        {[
                            { dept: 'IT', count: 27, color: '#4361ee', bgGradient: 'linear-gradient(135deg, #4361ee 0%, #3730a3 100%)' },
                            { dept: 'CSM', count: 14, color: '#7209b7', bgGradient: 'linear-gradient(135deg, #7209b7 0%, #560bad 100%)' },
                            { dept: 'CSE', count: 12, color: '#f72585', bgGradient: 'linear-gradient(135deg, #f72585 0%, #b5179e 100%)' },
                            { dept: 'CSD', count: 4, color: '#06b6d4', bgGradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' },
                            { dept: 'ECE', count: 3, color: '#10b981', bgGradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }
                        ].map((item, index) => (
                            <motion.div
                                key={item.dept}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                                whileHover={{ y: -10, scale: 1.02 }}
                                className="feature-card"
                                style={{
                                    background: 'white',
                                    borderRadius: '20px',
                                    padding: '2rem',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.1)',
                                    border: '1px solid rgba(255, 255, 255, 0.5)',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                {/* Gradient Background Accent */}
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    height: '6px',
                                    background: item.bgGradient
                                }}></div>

                                {/* Icon/Badge */}
                                <div style={{
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: '16px',
                                    background: `${item.color}15`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '1.5rem',
                                    border: `2px solid ${item.color}30`
                                }}>
                                    <FiLayers style={{ fontSize: '1.75rem', color: item.color }} />
                                </div>

                                {/* Count */}
                                <div style={{ fontSize: '3.5rem', fontWeight: '900', color: colors.text, lineHeight: 1, marginBottom: '0.5rem' }}>
                                    {item.count}
                                </div>

                                {/* Department Name */}
                                <div style={{ fontSize: '1.25rem', fontWeight: '700', color: colors.secondary, marginBottom: '1rem' }}>
                                    {item.dept}
                                </div>

                                {/* Visual Bar Chart */}
                                <div style={{ position: 'relative', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        whileInView={{ width: `${(item.count / 27) * 100}%` }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 + 0.3, duration: 0.8, ease: 'easeOut' }}
                                        style={{
                                            height: '100%',
                                            background: item.bgGradient,
                                            borderRadius: '4px',
                                            boxShadow: `0 0 10px ${item.color}40`
                                        }}
                                    ></motion.div>
                                </div>

                                {/* Percentage Label */}
                                <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: colors.secondary, fontWeight: '600' }}>
                                    {Math.round((item.count / 60) * 100)}% of total
                                </div>

                                {/* Decorative Corner Element */}
                                <div style={{
                                    position: 'absolute',
                                    bottom: '-20px',
                                    right: '-20px',
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '50%',
                                    background: `${item.color}08`,
                                    filter: 'blur(20px)'
                                }}></div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Summary Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                        style={{
                            marginTop: '3rem',
                            padding: '2rem',
                            background: 'white',
                            borderRadius: '20px',
                            boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.5)',
                            display: 'flex',
                            justifyContent: 'space-around',
                            flexWrap: 'wrap',
                            gap: '2rem'
                        }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.875rem', color: colors.secondary, fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                Total Students
                            </div>
                            <div style={{ fontSize: '2rem', fontWeight: '800', color: colors.text }}>
                                60
                            </div>
                        </div>
                        <div style={{ width: '1px', background: colors.border }}></div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.875rem', color: colors.secondary, fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                Active Departments
                            </div>
                            <div style={{ fontSize: '2rem', fontWeight: '800', color: colors.text }}>
                                5
                            </div>
                        </div>
                        <div style={{ width: '1px', background: colors.border }}></div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.875rem', color: colors.secondary, fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                Largest Department
                            </div>
                            <div style={{ fontSize: '2rem', fontWeight: '800', color: '#4361ee' }}>
                                IT
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Footer */}
            <footer style={{ background: '#f8fafc', padding: '3rem 5%', color: colors.muted, fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontWeight: '600' }}>&copy; 2026 ExamSeatPro. All rights reserved.</div>
                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <a href="#" style={{ color: colors.muted, textDecoration: 'none' }}>Privacy</a>
                        <a href="#" style={{ color: colors.muted, textDecoration: 'none' }}>Terms</a>
                        <a href="#" style={{ color: colors.muted, textDecoration: 'none' }}>Support</a>
                    </div>
                </div>
            </footer>

        </div>
    );
};

export default LandingPage;
