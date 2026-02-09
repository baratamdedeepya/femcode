import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getStudentSeat, getSeatingByExam } from '../services/api';
import { useToast } from '../utils/toast';
import { FiSearch, FiMapPin, FiCalendar, FiClock, FiUser, FiArrowLeft, FiPrinter, FiMap } from 'react-icons/fi';

const StudentLookup = () => {
    const { showToast, ToastContainer } = useToast();
    const [rollNumber, setRollNumber] = useState('');
    const [seatData, setSeatData] = useState(null);
    const [roomSeats, setRoomSeats] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const handleLookup = async (e) => {
        e.preventDefault();
        if (!rollNumber.trim()) return;

        setLoading(true);
        setSeatData(null);
        setRoomSeats([]);
        setHasSearched(true);

        try {
            const response = await getStudentSeat(rollNumber);
            if (response.data.success) {
                const studentSeat = response.data.data;
                setSeatData(studentSeat);

                // Fetch all seats in the same room for visual map
                try {
                    const roomResponse = await getSeatingByExam(studentSeat.exam_id);
                    if (roomResponse.data.success) {
                        const allSeats = roomResponse.data.data;
                        // Filter seats for the same room
                        const sameRoomSeats = allSeats.filter(s =>
                            s.block_name === studentSeat.block_name &&
                            s.room_number === studentSeat.room_number
                        );
                        setRoomSeats(sameRoomSeats);
                    }
                } catch (err) {
                    console.error('Failed to fetch room seats:', err);
                }
            }
        } catch (error) {
            showToast(error.response?.data?.message || 'No seating found for this Roll Number', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Render visual room map
    const renderRoomMap = () => {
        if (!seatData || roomSeats.length === 0) return null;

        const maxRow = Math.max(...roomSeats.map(s => s.seat_row), 0);
        const maxCol = Math.max(...roomSeats.map(s => s.seat_column), 0);

        // Create grid
        const grid = Array(maxRow).fill(null).map(() => Array(maxCol).fill(null));
        roomSeats.forEach(seat => {
            if (seat.seat_row > 0 && seat.seat_column > 0) {
                grid[seat.seat_row - 1][seat.seat_column - 1] = seat;
            }
        });


        const isStudentSeat = (seat) => seat && seat.roll_number === seatData.roll_number;

        return (
            <div style={{ marginTop: '2rem', padding: '2rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <FiMap style={{ color: '#4361ee' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                            ROOM LAYOUT
                        </h3>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                        Your seat is highlighted in blue
                    </p>
                </div>

                <div style={{ overflowX: 'auto', paddingBottom: '1rem' }}>
                    <div style={{ minWidth: 'fit-content', margin: '0 auto', display: 'inline-block' }}>
                        {/* Column Headers */}
                        <div style={{ display: 'flex', marginBottom: '0.5rem', paddingLeft: '2.5rem' }}>
                            {Array(maxCol).fill(0).map((_, colIndex) => (
                                <div key={colIndex} style={{ width: '60px', textAlign: 'center', fontSize: '0.7rem', fontWeight: '700', color: '#94a3b8', marginRight: '0.25rem' }}>
                                    C{colIndex + 1}
                                </div>
                            ))}
                        </div>

                        {/* Grid Rows */}
                        {grid.map((row, rowIndex) => (
                            <div key={rowIndex} style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
                                {/* Row Label */}
                                <div style={{ width: '2.5rem', fontSize: '0.7rem', fontWeight: '700', color: '#94a3b8', textAlign: 'right', marginRight: '0.25rem' }}>
                                    R{rowIndex + 1}
                                </div>

                                {/* Seats */}
                                {row.map((seat, colIndex) => {
                                    const isYourSeat = isStudentSeat(seat);
                                    return (
                                        <motion.div
                                            key={`${rowIndex}-${colIndex}`}
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: isYourSeat ? 1.1 : 1 }}
                                            transition={{ delay: (rowIndex * maxCol + colIndex) * 0.01 }}
                                            style={{
                                                width: '60px',
                                                height: '50px',
                                                marginRight: '0.25rem',
                                                borderRadius: '6px',
                                                border: isYourSeat ? '3px solid #4361ee' : seat ? '1px solid #cbd5e1' : '1px dashed #e2e8f0',
                                                background: isYourSeat
                                                    ? 'linear-gradient(135deg, #4361ee, #7209b7)'
                                                    : seat ? '#ffffff' : '#f8fafc',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '0.25rem',
                                                position: 'relative',
                                                boxShadow: isYourSeat ? '0 8px 16px rgba(67, 97, 238, 0.3)' : seat ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                                            }}
                                        >
                                            {seat ? (
                                                <>
                                                    {isYourSeat && (
                                                        <motion.div
                                                            animate={{ scale: [1, 1.2, 1] }}
                                                            transition={{ repeat: Infinity, duration: 2 }}
                                                            style={{
                                                                position: 'absolute',
                                                                top: '-8px',
                                                                right: '-8px',
                                                                width: '20px',
                                                                height: '20px',
                                                                borderRadius: '50%',
                                                                background: '#10b981',
                                                                border: '2px solid white',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '0.6rem',
                                                                fontWeight: '800',
                                                                color: 'white'
                                                            }}
                                                        >
                                                            ✓
                                                        </motion.div>
                                                    )}
                                                    <div style={{
                                                        fontSize: '0.6rem',
                                                        fontWeight: '800',
                                                        color: isYourSeat ? 'white' : '#0f172a',
                                                        marginBottom: '0.1rem'
                                                    }}>
                                                        R{rowIndex + 1}-C{colIndex + 1}
                                                    </div>
                                                    {isYourSeat && (
                                                        <div style={{
                                                            fontSize: '0.55rem',
                                                            fontWeight: '700',
                                                            color: 'white',
                                                            background: 'rgba(255,255,255,0.2)',
                                                            padding: '0.1rem 0.3rem',
                                                            borderRadius: '3px'
                                                        }}>
                                                            YOU
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                <div style={{ fontSize: '0.6rem', color: '#cbd5e1', fontWeight: '600' }}>
                                                    -
                                                </div>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Legend */}
                <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: 'linear-gradient(135deg, #4361ee, #7209b7)', border: '2px solid #4361ee' }}></div>
                        <span style={{ fontWeight: '600', color: '#64748b' }}>Your Seat</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: '#ffffff', border: '1px solid #cbd5e1' }}></div>
                        <span style={{ fontWeight: '600', color: '#64748b' }}>Occupied</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: '#f8fafc', border: '1px dashed #e2e8f0' }}></div>
                        <span style={{ fontWeight: '600', color: '#64748b' }}>Empty</span>
                    </div>
                </div>
            </div>
        );
    };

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
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Inter', sans-serif" }}>
            <ToastContainer />

            {/* Header */}
            <nav style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontWeight: '800', fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.5px' }}>
                    Exam <span style={{ color: colors.primary }}>Alloc</span>
                </div>
                <Link to="/" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <FiArrowLeft /> Back to Home
                </Link>
            </nav>

            <div style={{ maxWidth: '700px', margin: '4rem auto', padding: '0 1.5rem' }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ textAlign: 'center', marginBottom: '3rem' }}
                >
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#0f172a', marginBottom: '1rem', lineHeight: 1.1 }}>
                        Find Your Seat
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1.1rem' }}>
                        Enter your roll number to check your exam hall allocation.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ background: 'white', padding: '0.5rem', borderRadius: '16px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0', display: 'flex', gap: '0.5rem' }}
                >
                    <div style={{ position: 'relative', flex: 1 }}>
                        <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '1.2rem' }} />
                        <input
                            type="text"
                            value={rollNumber}
                            onChange={(e) => setRollNumber(e.target.value)}
                            placeholder="Enter Roll Number (e.g. 21A91A0501)"
                            style={{
                                width: '100%', border: 'none', outline: 'none',
                                padding: '1rem 1rem 1rem 3rem', fontSize: '1.1rem',
                                fontWeight: '600', color: '#0f172a', borderRadius: '12px'
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && handleLookup(e)}
                        />
                    </div>
                    <button
                        onClick={handleLookup}
                        disabled={loading || !rollNumber}
                        style={{
                            background: '#0f172a', color: 'white', border: 'none',
                            padding: '0 2rem', borderRadius: '12px', fontWeight: '700',
                            cursor: 'pointer', fontSize: '1rem', transition: 'all 0.2s',
                            opacity: loading || !rollNumber ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Searching...' : 'Search'}
                    </button>
                </motion.div>

                <AnimatePresence>
                    {hasSearched && !loading && !seatData && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            style={{ textAlign: 'center', marginTop: '3rem', color: '#ef4444', fontWeight: '600', background: '#fef2f2', padding: '1rem', borderRadius: '12px', border: '1px solid #fee2e2' }}
                        >
                            No seating arrangement found for "{rollNumber}".
                        </motion.div>
                    )}

                    {seatData && (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: "spring", damping: 20 }}
                            style={{
                                marginTop: '3rem', background: 'white', borderRadius: '24px',
                                overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)',
                                border: '1px solid #e2e8f0'
                            }}
                        >
                            {/* Ticket Header */}
                            <div style={{ background: '#0f172a', padding: '2rem 2rem', color: 'white', position: 'relative', overflow: 'hidden' }}>
                                <div style={{ position: 'relative', zIndex: 2 }}>
                                    <div style={{ fontSize: '0.875rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700', marginBottom: '0.5rem' }}>Admit Card</div>
                                    <h2 style={{ fontSize: '1.75rem', fontWeight: '800', margin: 0 }}>{seatData.student_name}</h2>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', opacity: 0.9 }}>
                                        <FiUser /> {seatData.roll_number} • {seatData.branch}
                                    </div>
                                </div>
                                <div style={{ position: 'absolute', top: -20, right: -20, opacity: 0.1, fontSize: '10rem', fontWeight: '800' }}>{seatData.block_name?.[0]}</div>
                            </div>

                            {/* Ticket Body */}
                            <div style={{ padding: '2rem' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: '600', marginBottom: '0.25rem' }}>EXAMINATION</div>
                                        <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>{seatData.exam_name}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: '600', marginBottom: '0.25rem' }}>DATE / TIME</div>
                                        <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>
                                            {new Date(seatData.exam_date).toLocaleDateString()}
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: '#64748b' }}>{seatData.exam_time}</div>
                                    </div>
                                </div>

                                <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '1.5rem', border: '2px dashed #e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Block</div>
                                            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a' }}>{seatData.block_name}</div>
                                        </div>
                                        <div style={{ width: '1px', height: '40px', background: '#cbd5e1' }}></div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Room</div>
                                            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a' }}>{seatData.room_number}</div>
                                        </div>
                                    </div>

                                    <div style={{ background: '#0f172a', borderRadius: '12px', padding: '1rem', color: 'white', textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.8, fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Assigned Seat</div>
                                        <div style={{ fontSize: '2rem', fontWeight: '800', lineHeight: 1 }}>row{seatData.seat_row}-col{seatData.seat_column}</div>
                                        <div style={{ fontSize: '0.8rem', marginTop: '0.25rem', opacity: 0.8 }}>Bench Allocation: {seatData.bench_position}</div>
                                    </div>
                                </div>

                                {/* Visual Room Map */}
                                {renderRoomMap()}

                                <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                                    <button
                                        onClick={() => window.print()}
                                        style={{ background: 'transparent', border: 'none', color: '#64748b', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                                    >
                                        <FiPrinter /> Print details
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )
                    }
                </AnimatePresence>
            </div>
        </div>
    );
};

export default StudentLookup;
