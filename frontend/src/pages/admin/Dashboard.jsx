import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import Sidebar from '../../components/Sidebar';
import { getBlocks, getRooms, getStudents, getExams } from '../../services/api';
import { FiBox, FiMapPin, FiUsers, FiCalendar, FiArrowUpRight, FiClock, FiActivity, FiCheckCircle, FiGrid, FiLayers, FiShield, FiPieChart, FiTrendingUp } from 'react-icons/fi';
import { PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = ({ onLogout }) => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ blocks: 0, rooms: 0, students: 0, exams: 0 });
    const [studentData, setStudentData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());

    // Role-based access control
    const [userRole, setUserRole] = useState(localStorage.getItem('role') || 'admin');
    const [userDepartment, setUserDepartment] = useState(localStorage.getItem('department') || '');
    const [username, setUsername] = useState(localStorage.getItem('username') || '');

    // GSAP Refs
    const containerRef = useRef(null);

    // High-Tech Light Palette
    const colors = {
        bg: '#ffffff',        // White
        cardBg: '#fafafa',    // Very Light Grey
        primary: '#6366f1',   // Indigo 500
        secondary: '#a855f7', // Purple 500
        text: '#000000',      // Pure Black
        muted: '#525252',     // Neutral 600
        success: '#10b981',   // Emerald 500
        warning: '#f59e0b',   // Amber 500
        danger: '#ef4444',    // Red 500
        border: '#e5e5e5'     // Neutral 200
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [blocksRes, roomsRes, studentsRes, examsRes] = await Promise.all([
                    getBlocks(),
                    getRooms(),
                    getStudents(),
                    getExams()
                ]);

                // Filter data based on user role
                let filteredStudents = studentsRes.data.data;
                if (userRole === 'department' && userDepartment) {
                    // Department users only see their branch students
                    filteredStudents = studentsRes.data.data.filter(
                        student => student.branch === userDepartment
                    );
                }

                setStats({
                    blocks: blocksRes.data.data.length,
                    rooms: roomsRes.data.data.length,
                    students: filteredStudents.length, // Show filtered count
                    exams: examsRes.data.data.length
                });

                setStudentData(filteredStudents);
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // GSAP Stagger Animation on Mount
    useEffect(() => {
        if (!loading) {
            const ctx = gsap.context(() => {
                gsap.from('.dashboard-card', {
                    y: 30,
                    opacity: 0,
                    duration: 0.8,
                    stagger: 0.1,
                    ease: 'power3.out'
                });

                gsap.from('.chart-bar', {
                    height: 0,
                    duration: 1.5,
                    stagger: 0.1,
                    ease: 'elastic.out(1, 0.75)',
                    delay: 0.5
                });

            }, containerRef);
            return () => ctx.revert();
        }
    }, [loading]);

    // Calculate Branch Distribution
    const branchStats = studentData.reduce((acc, student) => {
        const branch = student.branch || 'Unknown';
        acc[branch] = (acc[branch] || 0) + 1;
        return acc;
    }, {});

    const chartData = Object.entries(branchStats).map(([branch, count]) => {
        const maxCount = Math.max(...Object.values(branchStats));
        return {
            branch,
            count,
            height: maxCount > 0 ? (count / maxCount) * 100 : 0
        };
    }).sort((a, b) => b.count - a.count).slice(0, 5);

    const statCards = [
        { label: 'Total Blocks', value: stats.blocks, trend: '+12%', icon: <FiBox />, color: '#3b82f6' },
        { label: 'Active Rooms', value: stats.rooms, trend: '+5%', icon: <FiMapPin />, color: '#10b981' },
        { label: 'Total Students', value: stats.students, trend: '+28%', icon: <FiUsers />, color: '#8b5cf6' },
        { label: 'Scheduled Exams', value: stats.exams, trend: '+2%', icon: <FiCalendar />, color: '#f59e0b' }
    ];

    return (
        <div ref={containerRef} style={{ display: 'flex', background: colors.bg, minHeight: '100vh', color: colors.text, fontFamily: "'Inter', sans-serif" }}>
            <Sidebar onLogout={onLogout} />

            <div style={{ marginLeft: '280px', flex: 1, padding: '3rem', position: 'relative', overflow: 'hidden' }}>
                {/* Background Glows (Subtle) */}
                <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, transparent 70%)', zIndex: 0 }}></div>
                <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(168, 85, 247, 0.05) 0%, transparent 70%)', zIndex: 0 }}></div>

                <div style={{ position: 'relative', zIndex: 10 }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', paddingBottom: '1.5rem', borderBottom: `1px solid ${colors.border}` }}>
                        <div>
                            <h1 className="dashboard-card" style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-1px', marginBottom: '0.5rem', color: colors.text }}>
                                Command Center
                            </h1>
                            <p className="dashboard-card" style={{ color: colors.muted, fontSize: '1rem', marginBottom: '0.5rem' }}>
                                {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                            {/* Role-based welcome message */}
                            <div className="dashboard-card" style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '0.5rem 1rem',
                                background: userRole === 'admin' ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'linear-gradient(135deg, #10b981, #06b6d4)',
                                color: 'white',
                                borderRadius: '8px',
                                fontSize: '0.85rem',
                                fontWeight: '700',
                                marginTop: '0.5rem'
                            }}>
                                <FiShield size={16} />
                                {userRole === 'admin' ? 'ADMIN ACCESS' : `${userDepartment} DEPARTMENT`}
                            </div>
                        </div>
                        <div className="dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.muted, letterSpacing: '0.5px' }}>SYSTEM STATUS</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: colors.success, fontWeight: '700', fontSize: '0.9rem' }}>
                                    <div style={{ width: '6px', height: '6px', background: colors.success, borderRadius: '50%', boxShadow: `0 0 10px ${colors.success}` }}></div>
                                    ONLINE
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.muted, letterSpacing: '0.5px' }}>SERVER TIME</div>
                                <div style={{ fontSize: '1.25rem', fontFamily: 'monospace', fontWeight: '700', color: colors.text }}>
                                    {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
                            <div style={{ width: 40, height: 40, border: `3px solid ${colors.border}`, borderTopColor: colors.primary, borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                        </div>
                    ) : (
                        <div>
                            {/* Stats Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
                                {statCards.map((stat, index) => (
                                    <motion.div
                                        key={index}
                                        className="dashboard-card"
                                        whileHover={{ y: -5, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
                                        style={{ background: colors.bg, padding: '1.5rem', borderRadius: '20px', border: `1px solid ${colors.border}`, position: 'relative', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}
                                    >
                                        <div style={{ position: 'absolute', top: 0, right: 0, width: '100px', height: '100px', background: `radial-gradient(circle at top right, ${stat.color}10, transparent 70%)` }}></div>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', position: 'relative' }}>
                                            <div style={{ padding: '0.75rem', background: `${stat.color}10`, borderRadius: '12px', color: stat.color, fontSize: '1.5rem' }}>
                                                {stat.icon}
                                            </div>
                                            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.muted, letterSpacing: '0.5px' }}>30 DAY TREND</div>
                                        </div>
                                        <div style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem', color: colors.text }}>
                                            {stat.value}
                                        </div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: '600', color: colors.muted }}>
                                            {stat.label}
                                        </div>
                                        <div style={{ position: 'absolute', bottom: '1.5rem', right: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', color: colors.success, fontWeight: '700' }}>
                                            <FiArrowUpRight /> {stat.trend}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Content Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>

                                {/* Charts Row 1: Department Distribution Bar Chart + Pie Chart */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>

                                    {/* Enhanced Bar Chart */}
                                    <div className="dashboard-card" style={{ background: colors.bg, padding: '2.5rem', borderRadius: '24px', border: `1px solid ${colors.border}`, position: 'relative', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: colors.text, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ padding: '0.5rem', background: '#f3f4f6', borderRadius: '8px', color: colors.primary }}><FiGrid /></div>
                                                Department Distribution
                                            </h3>
                                            <button
                                                onClick={() => navigate('/admin/students')}
                                                style={{ fontSize: '0.85rem', color: colors.primary, fontWeight: '700', background: '#e0e7ff', border: 'none', borderRadius: '8px', padding: '0.5rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                            >
                                                View Details <FiArrowUpRight />
                                            </button>
                                        </div>

                                        {chartData.length > 0 ? (
                                            <ResponsiveContainer width="100%" height={300}>
                                                <BarChart data={chartData}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                                                    <XAxis
                                                        dataKey="branch"
                                                        tick={{ fill: colors.muted, fontSize: 12, fontWeight: 600 }}
                                                        axisLine={{ stroke: colors.border }}
                                                    />
                                                    <YAxis
                                                        tick={{ fill: colors.muted, fontSize: 12, fontWeight: 600 }}
                                                        axisLine={{ stroke: colors.border }}
                                                    />
                                                    <Tooltip
                                                        contentStyle={{
                                                            background: 'white',
                                                            border: `1px solid ${colors.border}`,
                                                            borderRadius: '12px',
                                                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                                                            padding: '12px'
                                                        }}
                                                        labelStyle={{ fontWeight: 700, color: colors.text }}
                                                    />
                                                    <Bar
                                                        dataKey="count"
                                                        fill="url(#colorGradient)"
                                                        radius={[8, 8, 0, 0]}
                                                        animationDuration={1000}
                                                    />
                                                    <defs>
                                                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="0%" stopColor={colors.primary} stopOpacity={1} />
                                                            <stop offset="100%" stopColor={colors.secondary} stopOpacity={1} />
                                                        </linearGradient>
                                                    </defs>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.muted }}>
                                                No student data available.
                                            </div>
                                        )}
                                    </div>

                                    {/* Pie Chart */}
                                    <div className="dashboard-card" style={{ background: colors.bg, padding: '2.5rem', borderRadius: '24px', border: `1px solid ${colors.border}`, position: 'relative', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                                        <div style={{ marginBottom: '2rem' }}>
                                            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: colors.text, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ padding: '0.5rem', background: '#f3f4f6', borderRadius: '8px', color: colors.secondary }}><FiPieChart /></div>
                                                Distribution %
                                            </h3>
                                        </div>

                                        {chartData.length > 0 ? (
                                            <>
                                                <ResponsiveContainer width="100%" height={200}>
                                                    <PieChart>
                                                        <Pie
                                                            data={chartData}
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius={50}
                                                            outerRadius={80}
                                                            fill="#8884d8"
                                                            dataKey="count"
                                                            label={({ branch, count }) => `${branch}: ${count}`}
                                                            animationDuration={1000}
                                                        >
                                                            {chartData.map((entry, index) => {
                                                                const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981'];
                                                                return <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />;
                                                            })}
                                                        </Pie>
                                                        <Tooltip
                                                            contentStyle={{
                                                                background: 'white',
                                                                border: `1px solid ${colors.border}`,
                                                                borderRadius: '12px',
                                                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
                                                            }}
                                                        />
                                                    </PieChart>
                                                </ResponsiveContainer>

                                                {/* Legend */}
                                                <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                                    {chartData.map((item, index) => {
                                                        const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981'];
                                                        const total = chartData.reduce((sum, d) => sum + d.count, 0);
                                                        const percentage = ((item.count / total) * 100).toFixed(1);
                                                        return (
                                                            <div key={item.branch} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: COLORS[index % COLORS.length] }}></div>
                                                                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: colors.text }}>{item.branch}</span>
                                                                </div>
                                                                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: colors.muted }}>{percentage}%</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </>
                                        ) : (
                                            <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.muted }}>
                                                No data available.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Charts Row 2: Area Chart + Activity Feed */}
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>

                                    {/* Area Chart - Student Growth Trend */}
                                    <div className="dashboard-card" style={{ background: colors.bg, padding: '2.5rem', borderRadius: '24px', border: `1px solid ${colors.border}`, position: 'relative', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                                        <div style={{ marginBottom: '2rem' }}>
                                            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: colors.text, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ padding: '0.5rem', background: '#f3f4f6', borderRadius: '8px', color: colors.success }}><FiTrendingUp /></div>
                                                Student Enrollment Trend
                                            </h3>
                                            <p style={{ fontSize: '0.85rem', color: colors.muted, marginTop: '0.5rem' }}>Last 6 months overview</p>
                                        </div>

                                        <ResponsiveContainer width="100%" height={250}>
                                            <AreaChart
                                                data={[
                                                    { month: 'Aug', students: 45 },
                                                    { month: 'Sep', students: 52 },
                                                    { month: 'Oct', students: 48 },
                                                    { month: 'Nov', students: 55 },
                                                    { month: 'Dec', students: 58 },
                                                    { month: 'Jan', students: stats.students }
                                                ]}
                                            >
                                                <defs>
                                                    <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor={colors.success} stopOpacity={0.3} />
                                                        <stop offset="95%" stopColor={colors.success} stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                                                <XAxis
                                                    dataKey="month"
                                                    tick={{ fill: colors.muted, fontSize: 12, fontWeight: 600 }}
                                                    axisLine={{ stroke: colors.border }}
                                                />
                                                <YAxis
                                                    tick={{ fill: colors.muted, fontSize: 12, fontWeight: 600 }}
                                                    axisLine={{ stroke: colors.border }}
                                                />
                                                <Tooltip
                                                    contentStyle={{
                                                        background: 'white',
                                                        border: `1px solid ${colors.border}`,
                                                        borderRadius: '12px',
                                                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                                                        padding: '12px'
                                                    }}
                                                    labelStyle={{ fontWeight: 700, color: colors.text }}
                                                />
                                                <Area
                                                    type="monotone"
                                                    dataKey="students"
                                                    stroke={colors.success}
                                                    strokeWidth={3}
                                                    fillOpacity={1}
                                                    fill="url(#colorStudents)"
                                                    animationDuration={1500}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Recent Activity Feed (Right Column) */}
                                    <div className="dashboard-card" style={{ background: '#000000', padding: '2rem', borderRadius: '24px', color: 'white', height: 'fit-content', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: colors.secondary }}>
                                            <FiCheckCircle /> Recent Activity
                                        </h3>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                            {[
                                                { action: 'Exam Scheduled', detail: 'Mid-Term Physics', time: '10:42 AM', type: 'exam' },
                                                { action: 'New User', detail: 'Admin Registration', time: '09:15 AM', type: 'user' },
                                                { action: 'System Backup', detail: 'Automated Service', time: '08:00 AM', type: 'system' },
                                                { action: 'Database Optimized', detail: 'Weekly Maintenance', time: 'Yesterday', type: 'system' }
                                            ].map((log, i) => (
                                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.1)' : 'none', paddingBottom: i < 3 ? '1rem' : 0 }}>
                                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: log.type === 'exam' ? colors.warning : log.type === 'user' ? colors.success : colors.primary, marginTop: '0.4rem' }}></div>
                                                        <div>
                                                            <div style={{ fontWeight: '600', fontSize: '0.95rem', marginBottom: '0.25rem' }}>{log.action}</div>
                                                            <div style={{ fontSize: '0.8rem', color: '#a3a3a3' }}>{log.detail}</div>
                                                        </div>
                                                    </div>
                                                    <div style={{ fontSize: '0.75rem', color: '#737373', fontFamily: 'monospace', opacity: 0.7 }}>{log.time}</div>
                                                </div>
                                            ))}
                                        </div>

                                        <motion.button
                                            whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.15)' }}
                                            whileTap={{ scale: 0.98 }}
                                            style={{ width: '100%', marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', transition: 'background 0.2s' }}
                                        >
                                            View All Logs
                                        </motion.button>
                                    </div>

                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
