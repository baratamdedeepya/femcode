import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import SeatGrid from '../../components/SeatGrid';
import { getExams, getSeatingByExam } from '../../services/api';
import * as XLSX from 'xlsx';
import { useToast } from '../../utils/toast';
import { FiDownload, FiPrinter, FiGrid, FiList, FiSearch, FiMap, FiUsers } from 'react-icons/fi';

const SeatingView = ({ onLogout }) => {
    const { showToast, ToastContainer } = useToast();
    const location = useLocation();
    const [exams, setExams] = useState([]);
    const [selectedExam, setSelectedExam] = useState('');
    const [seatingData, setSeatingData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' (2D visual), 'sheets' (room cards), or 'list' (table)
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchExams();
    }, []);

    // Auto-select exam from navigation state
    useEffect(() => {
        if (location.state?.selectedExam && exams.length > 0) {
            const examId = location.state.selectedExam.id.toString();
            setSelectedExam(examId);
            handleExamSelect(examId);
        }
    }, [location.state, exams]);

    const fetchExams = async () => {
        try {
            const response = await getExams();
            // Sort by date descending
            setExams(response.data.data.sort((a, b) => new Date(b.exam_date) - new Date(a.exam_date)));
        } catch (error) {
            showToast('Failed to fetch exams', 'error');
        }
    };

    const handleExamSelect = async (examId) => {
        setSelectedExam(examId);
        if (!examId) {
            setSeatingData([]);
            return;
        }

        setLoading(true);
        try {
            const response = await getSeatingByExam(examId);
            setSeatingData(response.data.data);
            if (response.data.data.length === 0) {
                showToast('No seating arrangement found for this exam', 'warning');
            }
        } catch (error) {
            showToast('Failed to fetch seating data', 'error');
            setSeatingData([]);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (seatingData.length === 0) return;

        const wb = XLSX.utils.book_new();

        // 1. Master Sheet
        const allStudentsWs = XLSX.utils.json_to_sheet(seatingData.map(s => ({
            'Block': s.block_name,
            'Room': s.room_number,
            'Roll No': s.roll_number,
            'Name': s.student_name,
            'Branch': s.branch,
            'Seat': `R${s.seat_row}-C${s.seat_column}`
        })));
        XLSX.utils.book_append_sheet(wb, allStudentsWs, "All Allocation");

        // 2. Room-wise Sheets
        const groupedByRoom = seatingData.reduce((acc, seat) => {
            const key = `${seat.block_name} - ${seat.room_number}`;
            if (!acc[key]) acc[key] = [];
            acc[key].push(seat);
            return acc;
        }, {});

        Object.entries(groupedByRoom).forEach(([roomName, seats]) => {
            // Sort by Seat Row then Column
            seats.sort((a, b) => {
                if (a.seat_row !== b.seat_row) return a.seat_row - b.seat_row;
                return a.seat_column - b.seat_column;
            });

            const ws = XLSX.utils.json_to_sheet(seats.map(s => ({
                'Roll No': s.roll_number,
                'Name': s.student_name,
                'Branch': s.branch,
                'Seat': `R${s.seat_row}-C${s.seat_column}`
            })));
            // Excel sheet names max 31 chars
            const safeName = roomName.replace(/[\\/?*[\]]/g, "").substring(0, 30);
            XLSX.utils.book_append_sheet(wb, ws, safeName);
        });

        const examName = exams.find(e => e.id == selectedExam)?.exam_name || 'Exam';
        XLSX.writeFile(wb, `Seating_${examName}.xlsx`);
        showToast('Exported successfully', 'success');
    };

    // Filter Logic
    const filteredSeats = seatingData.filter(seat =>
        seat.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        seat.roll_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        seat.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        seat.block_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Grouping
    const groupedByBlockAndRoom = filteredSeats.reduce((acc, seat) => {
        if (!acc[seat.block_name]) acc[seat.block_name] = {};
        if (!acc[seat.block_name][seat.room_number]) acc[seat.block_name][seat.room_number] = [];
        acc[seat.block_name][seat.room_number].push(seat);
        return acc;
    }, {});

    return (
        <div style={{ display: 'flex', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
            <ToastContainer />
            <Sidebar onLogout={onLogout} />

            <div className="page-wrapper" style={{ marginLeft: '280px', flex: 1, padding: '3rem' }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

                    {/* Header & Controls */}
                    <div className="page-header-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                        <div>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#0f172a', lineHeight: 1, marginBottom: '0.5rem' }}>
                                SEATING PLAN
                            </h1>
                            <p style={{ color: '#64748b' }}>View and export final seating arrangements.</p>

                            {/* Selected Exam Display */}
                            {selectedExam && exams.find(e => e.id == selectedExam) && (
                                <div style={{ marginTop: '1.5rem', padding: '1rem 1.5rem', background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '12px', display: 'inline-block' }}>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', marginBottom: '0.25rem' }}>Viewing Exam</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
                                        {exams.find(e => e.id == selectedExam)?.exam_name}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.25rem' }}>
                                        {new Date(exams.find(e => e.id == selectedExam)?.exam_date).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="controls-stack" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <button
                                onClick={handleExport}
                                disabled={seatingData.length === 0}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                                    background: '#166534', color: 'white',
                                    border: 'none', padding: '0.75rem 1.25rem',
                                    fontWeight: '700', borderRadius: '8px', cursor: 'pointer',
                                    opacity: seatingData.length === 0 ? 0.5 : 1
                                }}
                            >
                                <FiDownload /> EXCEL EXPORT
                            </button>
                        </div>
                    </div>

                    {/* View Controls */}
                    {seatingData.length > 0 && (
                        <div className="page-header-flex" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', background: 'white', padding: '0.25rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                <button
                                    onClick={() => setViewMode('grid')}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                                        padding: '0.5rem 1rem', border: 'none', borderRadius: '6px',
                                        background: viewMode === 'grid' ? '#4361ee' : 'transparent',
                                        color: viewMode === 'grid' ? 'white' : '#64748b',
                                        fontWeight: '600', cursor: 'pointer'
                                    }}
                                >
                                    <FiMap /> 2D GRID
                                </button>
                                <button
                                    onClick={() => setViewMode('sheets')}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                                        padding: '0.5rem 1rem', border: 'none', borderRadius: '6px',
                                        background: viewMode === 'sheets' ? '#4361ee' : 'transparent',
                                        color: viewMode === 'sheets' ? 'white' : '#64748b',
                                        fontWeight: '600', cursor: 'pointer'
                                    }}
                                >
                                    <FiGrid /> ROOM CARDS
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                                        padding: '0.5rem 1rem', border: 'none', borderRadius: '6px',
                                        background: viewMode === 'list' ? '#4361ee' : 'transparent',
                                        color: viewMode === 'list' ? 'white' : '#64748b',
                                        fontWeight: '600', cursor: 'pointer'
                                    }}
                                >
                                    <FiList /> MASTER LIST
                                </button>
                            </div>

                            <div style={{ position: 'relative' }}>
                                <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                <input
                                    type="text"
                                    placeholder="Search student, room..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{
                                        padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                        border: '1px solid #e2e8f0', borderRadius: '8px',
                                        outline: 'none', width: '250px'
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Content Area */}
                    {loading ? (
                        <div style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>Loading arrangement...</div>
                    ) : !selectedExam ? (
                        <div style={{ padding: '4rem', textAlign: 'center', border: '2px dashed #e2e8f0', borderRadius: '12px' }}>
                            <FiMap size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>Select an exam to view allocation</h3>
                        </div>
                    ) : seatingData.length === 0 ? (
                        <div style={{ padding: '4rem', textAlign: 'center', border: '2px dashed #e2e8f0', borderRadius: '12px' }}>
                            <FiUsers size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>No seats allocated yet</h3>
                            <p style={{ color: '#64748b' }}>Go to "Seating Generation" to create an arrangement.</p>
                        </div>
                    ) : (
                        <div style={{ minHeight: '500px' }}>
                            {/* 2D Grid View */}
                            {viewMode === 'grid' && Object.keys(groupedByBlockAndRoom).map(blockName => (
                                <div key={blockName} style={{ marginBottom: '3rem' }}>
                                    <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '6px', height: '40px', background: 'linear-gradient(135deg, #4361ee, #7209b7)', borderRadius: '3px' }}></div>
                                        BLOCK: {blockName}
                                    </h2>
                                    <div className="overflow-scroll-mobile" style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
                                        {Object.entries(groupedByBlockAndRoom[blockName]).map(([roomNum, seats]) => {
                                            const selectedExamData = exams.find(e => e.id == selectedExam);
                                            return (
                                                <SeatGrid
                                                    key={roomNum}
                                                    seats={seats}
                                                    roomNumber={roomNum}
                                                    blockName={blockName}
                                                    examDetails={selectedExamData ? {
                                                        name: selectedExamData.exam_name,
                                                        date: new Date(selectedExamData.exam_date).toLocaleDateString(),
                                                        time: selectedExamData.exam_time || 'N/A'
                                                    } : null}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}

                            {/* Room Cards View */}
                            {viewMode === 'sheets' && Object.keys(groupedByBlockAndRoom).map(blockName => (
                                <div key={blockName} style={{ marginBottom: '3rem' }}>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', marginBottom: '1.5rem', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                                        BLOCK: {blockName}
                                    </h2>
                                    <div className="room-card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
                                        {Object.entries(groupedByBlockAndRoom[blockName]).map(([roomNum, seats]) => (
                                            <motion.div
                                                key={roomNum}
                                                layout
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                style={{
                                                    background: 'white', border: '1px solid #e2e8f0',
                                                    borderRadius: '4px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                                    overflow: 'hidden'
                                                }}
                                            >
                                                <div style={{ background: '#0f172a', color: 'white', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>ROOM {roomNum}</span>
                                                    <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.2)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{seats.length} Students</span>
                                                </div>
                                                <div style={{ padding: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
                                                    <table style={{ width: '100%', fontSize: '0.85rem', borderCollapse: 'collapse' }}>
                                                        <thead>
                                                            <tr style={{ color: '#64748b', textAlign: 'left' }}>
                                                                <th style={{ padding: '0.5rem' }}>Seat</th>
                                                                <th style={{ padding: '0.5rem' }}>Roll No</th>
                                                                <th style={{ padding: '0.5rem' }}>Branch</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {seats.sort((a, b) => (a.seat_row - b.seat_row || a.seat_column - b.seat_column)).map(seat => (
                                                                <tr key={seat.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                                    <td style={{ padding: '0.5rem', fontWeight: '700', color: '#0f172a' }}>R{seat.seat_row}-C{seat.seat_column}</td>
                                                                    <td style={{ padding: '0.5rem', fontFamily: 'monospace' }}>{seat.roll_number}</td>
                                                                    <td style={{ padding: '0.5rem' }}>{seat.branch}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {viewMode === 'list' && (
                                <div className="overflow-scroll-mobile" style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                        <thead style={{ background: '#f8fafc', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>
                                            <tr>
                                                <th style={{ padding: '1rem', textAlign: 'left' }}>Roll No</th>
                                                <th style={{ padding: '1rem', textAlign: 'left' }}>Name</th>
                                                <th style={{ padding: '1rem', textAlign: 'left' }}>Branch</th>
                                                <th style={{ padding: '1rem', textAlign: 'left' }}>Block</th>
                                                <th style={{ padding: '1rem', textAlign: 'left' }}>Room</th>
                                                <th style={{ padding: '1rem', textAlign: 'left' }}>Seat</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredSeats.map(seat => (
                                                <tr key={seat.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                    <td style={{ padding: '1rem', fontFamily: 'monospace', fontWeight: '600' }}>{seat.roll_number}</td>
                                                    <td style={{ padding: '1rem' }}>{seat.student_name}</td>
                                                    <td style={{ padding: '1rem' }}><span style={{ padding: '0.2rem 0.5rem', background: '#e2e8f0', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600' }}>{seat.branch}</span></td>
                                                    <td style={{ padding: '1rem' }}>{seat.block_name}</td>
                                                    <td style={{ padding: '1rem', fontWeight: '700', color: '#0f172a' }}>{seat.room_number}</td>
                                                    <td style={{ padding: '1rem' }}>R{seat.seat_row} / C{seat.seat_column}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SeatingView;
