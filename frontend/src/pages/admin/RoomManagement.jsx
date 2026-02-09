import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../../components/Sidebar';
import { getRooms, getBlocks, createRoom, deleteRoom } from '../../services/api';
import { useToast } from '../../utils/toast';
import { FiPlus, FiTrash2, FiSearch, FiMapPin, FiX } from 'react-icons/fi';

const RoomManagement = ({ onLogout }) => {
    const { showToast, ToastContainer } = useToast();
    const [rooms, setRooms] = useState([]);
    const [blocks, setBlocks] = useState([]);
    const [filteredRooms, setFilteredRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        block_id: '',
        room_number: '',
        rows: '',
        columns: '',
        students_per_bench: '2'  // Default: 2 students per bench
    });

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        setFilteredRooms(
            rooms.filter(room =>
                room.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                room.block_name?.toLowerCase().includes(searchTerm.toLowerCase())
            )
        );
    }, [searchTerm, rooms]);

    const fetchData = async () => {
        try {
            const [roomsRes, blocksRes] = await Promise.all([getRooms(), getBlocks()]);
            setRooms(roomsRes.data.data);
            setBlocks(blocksRes.data.data);
        } catch (error) {
            showToast('Failed to fetch data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createRoom(formData);
            showToast('Room created successfully', 'success');
            setFormData({ block_id: '', room_number: '', rows: '', columns: '', students_per_bench: '2' });
            fetchData();
            handleCloseModal();
        } catch (error) {
            showToast(error.response?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this room?')) return;
        try {
            await deleteRoom(id);
            showToast('Room deleted successfully', 'success');
            fetchData();
        } catch (error) {
            showToast('Failed to delete room', 'error');
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ block_id: '', room_number: '', rows: '', columns: '' });
    };

    return (
        <div style={{ display: 'flex', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
            <ToastContainer />
            <Sidebar onLogout={onLogout} />

            <div style={{ marginLeft: '280px', flex: 1, padding: '3rem' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                        <div>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#0f172a', lineHeight: 1, marginBottom: '0.5rem' }}>
                                ROOM MANAGEMENT
                            </h1>
                            <p style={{ color: '#64748b' }}>Configure seating capacity and layout for each room.</p>
                        </div>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '0.5rem',
                                background: '#0f172a', color: 'white',
                                border: 'none', padding: '1rem 1.5rem',
                                fontWeight: '700', cursor: 'pointer',
                                letterSpacing: '0.5px'
                            }}
                        >
                            <FiPlus /> ADD ROOM
                        </button>
                    </div>

                    {/* Search Bar */}
                    <div style={{ marginBottom: '2rem', position: 'relative' }}>
                        <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            placeholder="Search by room number or block..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%', padding: '1rem 1rem 1rem 3rem',
                                border: '1px solid #e2e8f0', background: 'white',
                                fontSize: '1rem', outline: 'none',
                                color: '#0f172a'
                            }}
                        />
                    </div>

                    {/* Room List Table */}
                    <div style={{ background: 'white', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.4fr 0.4fr 0.6fr 0.6fr 0.5fr', padding: '1rem 2rem', background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', fontWeight: '700', fontSize: '0.875rem', color: '#64748b', textTransform: 'uppercase' }}>
                            <div>Room Number</div>
                            <div>Block</div>
                            <div style={{ textAlign: 'center' }}>Rows</div>
                            <div style={{ textAlign: 'center' }}>Cols</div>
                            <div style={{ textAlign: 'center' }}>Per Bench</div>
                            <div style={{ textAlign: 'center' }}>Capacity</div>
                            <div style={{ textAlign: 'right' }}>Actions</div>
                        </div>

                        {loading ? (
                            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading...</div>
                        ) : filteredRooms.length === 0 ? (
                            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                                <FiMapPin size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                                <p>No rooms found. Create one to get started.</p>
                            </div>
                        ) : (
                            filteredRooms.map((room) => (
                                <motion.div
                                    key={room.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    style={{
                                        display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.4fr 0.4fr 0.6fr 0.6fr 0.5fr',
                                        padding: '1.5rem 2rem', borderBottom: '1px solid #e2e8f0',
                                        alignItems: 'center', transition: 'background 0.2s',
                                        background: 'white'
                                    }}
                                    whileHover={{ background: '#f8fafc' }}
                                >
                                    <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>{room.room_number}</div>
                                    <div style={{ color: '#64748b', fontSize: '0.9rem' }}>{room.block_name || '-'}</div>
                                    <div style={{ textAlign: 'center', color: '#64748b' }}>{room.rows}</div>
                                    <div style={{ textAlign: 'center', color: '#64748b' }}>{room.columns}</div>
                                    <div style={{ textAlign: 'center' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            background: room.students_per_bench === 1 ? '#dbeafe' : room.students_per_bench === 3 ? '#fef3c7' : '#dcfce7',
                                            color: room.students_per_bench === 1 ? '#1e40af' : room.students_per_bench === 3 ? '#92400e' : '#166534',
                                            borderRadius: '4px',
                                            fontSize: '0.85rem',
                                            fontWeight: '700'
                                        }}>
                                            {room.students_per_bench || 2}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'center', fontWeight: '700', color: '#0f172a' }}>{room.total_seats || (room.rows * room.columns * (room.students_per_bench || 2))}</div>
                                    <div style={{ textAlign: 'right' }}>
                                        <button
                                            onClick={() => handleDelete(room.id)}
                                            style={{ padding: '0.5rem', background: 'transparent', border: '1px solid #ef4444', cursor: 'pointer', color: '#ef4444' }}
                                            title="Delete Room"
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseModal}
                            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)' }}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            style={{ background: 'white', padding: '2.5rem', width: '100%', maxWidth: '600px', position: 'relative', zIndex: 101, border: '1px solid #e2e8f0', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>ADD NEW ROOM</h2>
                                <button onClick={handleCloseModal} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.25rem' }}><FiX /></button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>BLOCK</label>
                                        <select
                                            className="select"
                                            value={formData.block_id}
                                            onChange={(e) => setFormData({ ...formData, block_id: e.target.value })}
                                            required
                                            style={{ width: '100%', padding: '1rem', border: '2px solid #e2e8f0', outline: 'none', fontSize: '1rem', color: '#0f172a', background: 'white' }}
                                        >
                                            <option value="">Select Block</option>
                                            {blocks.map(b => <option key={b.id} value={b.id}>{b.block_name}</option>)}
                                        </select>
                                    </div>

                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>ROOM NUMBER</label>
                                        <input
                                            type="text"
                                            value={formData.room_number}
                                            onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                                            required
                                            placeholder="e.g. 101"
                                            style={{ width: '100%', padding: '1rem', border: '2px solid #e2e8f0', outline: 'none', fontSize: '1rem', color: '#0f172a' }}
                                        />
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>ROWS</label>
                                        <input
                                            type="number"
                                            value={formData.rows}
                                            onChange={(e) => setFormData({ ...formData, rows: e.target.value })}
                                            required
                                            min="1"
                                            style={{ width: '100%', padding: '1rem', border: '2px solid #e2e8f0', outline: 'none', fontSize: '1rem', color: '#0f172a' }}
                                        />
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>COLUMNS</label>
                                        <input
                                            type="number"
                                            value={formData.columns}
                                            onChange={(e) => setFormData({ ...formData, columns: e.target.value })}
                                            required
                                            min="1"
                                            style={{ width: '100%', padding: '1rem', border: '2px solid #e2e8f0', outline: 'none', fontSize: '1rem', color: '#0f172a' }}
                                        />
                                    </div>

                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>STUDENTS PER BENCH</label>
                                        <select
                                            className="select"
                                            value={formData.students_per_bench}
                                            onChange={(e) => setFormData({ ...formData, students_per_bench: e.target.value })}
                                            required
                                            style={{ width: '100%', padding: '1rem', border: '2px solid #e2e8f0', outline: 'none', fontSize: '1rem', color: '#0f172a', background: 'white' }}
                                        >
                                            <option value="1">1 Student per Bench (Social Distancing)</option>
                                            <option value="2">2 Students per Bench (Standard)</option>
                                            <option value="3">3 Students per Bench (Maximum Capacity)</option>
                                        </select>
                                    </div>
                                </div>

                                <div style={{ background: '#f1f5f9', padding: '1rem', marginBottom: '2rem', textAlign: 'center', fontWeight: '700', color: '#64748b' }}>
                                    TOTAL CAPACITY: <span style={{ color: '#0f172a' }}>{(formData.rows * formData.columns * (parseInt(formData.students_per_bench) || 2)) || 0} SEATS</span>
                                    <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: '#94a3b8' }}>
                                        {formData.rows} rows × {formData.columns} columns × {formData.students_per_bench || 2} students/bench
                                    </div>
                                </div>

                                <button type="submit" style={{ width: '100%', padding: '1rem', background: '#0f172a', color: 'white', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
                                    CREATE ROOM
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RoomManagement;
