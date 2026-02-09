import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { getExams, getBlocks, createExam, updateExam } from '../../services/api';
import { useToast } from '../../utils/toast';
import { FiPlus, FiCalendar, FiClock, FiMapPin, FiCheckCircle, FiX, FiSearch, FiFilter, FiEdit2, FiArrowRight } from 'react-icons/fi';

const ExamManagement = ({ onLogout }) => {
    const navigate = useNavigate();
    const { showToast, ToastContainer } = useToast();
    const [exams, setExams] = useState([]);
    const [blocks, setBlocks] = useState([]);
    const [filteredExams, setFilteredExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('upcoming'); // 'all', 'upcoming', 'completed'
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [editingExamId, setEditingExamId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({ exam_name: '', exam_date: '', exam_time: '', session: 'FN' });
    const [selectedBlocks, setSelectedBlocks] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        let result = exams;
        const now = new Date();

        // Filter by Status
        if (statusFilter === 'upcoming') {
            result = result.filter(e => new Date(e.exam_date) >= now);
        } else if (statusFilter === 'completed') {
            result = result.filter(e => new Date(e.exam_date) < now);
        }

        // Filter by Search
        if (searchTerm) {
            result = result.filter(e => e.exam_name.toLowerCase().includes(searchTerm.toLowerCase()));
        }

        // Sort by Date
        result.sort((a, b) => new Date(a.exam_date) - new Date(b.exam_date));

        setFilteredExams(result);
    }, [exams, statusFilter, searchTerm]);

    const fetchData = async () => {
        try {
            const [examsRes, blocksRes] = await Promise.all([getExams(), getBlocks()]);
            setExams(examsRes.data.data);
            setBlocks(blocksRes.data.data);
        } catch (error) {
            showToast('Failed to fetch data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleBlockToggle = (blockId) => {
        setSelectedBlocks(prev =>
            prev.includes(blockId) ? prev.filter(id => id !== blockId) : [...prev, blockId]
        );
    };

    const handleEdit = (exam) => {
        setEditMode(true);
        setEditingExamId(exam.id);
        setFormData({
            exam_name: exam.exam_name,
            exam_date: exam.exam_date,
            exam_time: exam.exam_time,
            session: exam.session
        });
        const blocks = JSON.parse(exam.selected_blocks || '[]');
        setSelectedBlocks(blocks.map(b => typeof b === 'object' ? b.id : b));
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditMode(false);
        setEditingExamId(null);
        setFormData({ exam_name: '', exam_date: '', exam_time: '', session: 'FN' });
        setSelectedBlocks([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedBlocks.length === 0) {
            showToast('Please select at least one block', 'warning');
            return;
        }
        try {
            if (editMode) {
                await updateExam(editingExamId, { ...formData, selected_blocks: selectedBlocks });
                showToast('Exam updated successfully', 'success');
            } else {
                await createExam({ ...formData, selected_blocks: selectedBlocks });
                showToast('Exam scheduled successfully', 'success');
            }
            handleCloseModal();
            fetchData();
        } catch (error) {
            showToast(editMode ? 'Failed to update exam' : 'Failed to schedule exam', 'error');
        }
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
                                EXAM SCHEDULE
                            </h1>
                            <p style={{ color: '#64748b' }}>Plan and manage examination timetables.</p>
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
                            <FiPlus /> SCHEDULE EXAM
                        </button>
                    </div>

                    {/* Toolbar */}
                    <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', background: 'white', padding: '0.25rem', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                            {['upcoming', 'completed', 'all'].map(status => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        background: statusFilter === status ? '#0f172a' : 'transparent',
                                        color: statusFilter === status ? 'white' : '#64748b',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontWeight: '700',
                                        textTransform: 'uppercase',
                                        fontSize: '0.8rem'
                                    }}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>

                        <div style={{ position: 'relative', flex: 1 }}>
                            <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input
                                type="text"
                                placeholder="Search exams..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                    border: '1px solid #e2e8f0', background: 'white',
                                    borderRadius: '8px', outline: 'none'
                                }}
                            />
                        </div>
                    </div>

                    {/* Exam Grid */}
                    {loading ? (
                        <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading...</div>
                    ) : filteredExams.length === 0 ? (
                        <div style={{ padding: '4rem', textAlign: 'center', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                            <FiCalendar size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>No exams found</h3>
                            <p style={{ color: '#64748b' }}>Try adjusting your filters or schedule a new exam.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                            {filteredExams.map((exam) => {
                                const isPast = new Date(exam.exam_date) < new Date();
                                const blocksList = JSON.parse(exam.selected_blocks || '[]');

                                return (
                                    <motion.div
                                        key={exam.id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        whileHover={{ y: -4, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)' }}
                                        style={{
                                            background: 'white',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '12px',
                                            overflow: 'hidden',
                                            position: 'relative',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        <div
                                            onClick={() => navigate('/admin/seating-generation', { state: { selectedExam: exam } })}
                                            style={{ padding: '1.5rem', borderBottom: '1px solid #f1f5f9' }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', lineHeight: 1.2 }}>{exam.exam_name}</h3>
                                                <span style={{
                                                    padding: '0.25rem 0.5rem', borderRadius: '4px',
                                                    background: isPast ? '#f1f5f9' : '#dcfce7',
                                                    color: isPast ? '#64748b' : '#166534',
                                                    fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase'
                                                }}>
                                                    {isPast ? 'COMPLETED' : 'UPCOMING'}
                                                </span>
                                            </div>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: '#475569', fontSize: '0.9rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <FiCalendar color="#94a3b8" />
                                                    <strong>{new Date(exam.exam_date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</strong>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <FiClock color="#94a3b8" />
                                                    {exam.exam_time} ({exam.session})
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Allocated Blocks</div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                {blocksList.map((blockId, i) => {
                                                    const block = blocks.find(b => b.id === blockId);
                                                    return block ? (
                                                        <span key={i} style={{ padding: '0.25rem 0.5rem', background: '#e2e8f0', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600', color: '#475569' }}>
                                                            {block.block_name}
                                                        </span>
                                                    ) : null;
                                                })}
                                            </div>

                                            {/* Action Buttons */}
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.75rem' }}>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEdit(exam);
                                                    }}
                                                    style={{
                                                        padding: '0.75rem',
                                                        background: 'white',
                                                        color: '#0f172a',
                                                        border: '1px solid #e2e8f0',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                        fontWeight: '700',
                                                        fontSize: '0.875rem',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        transition: 'all 0.2s'
                                                    }}
                                                    onMouseOver={(e) => {
                                                        e.currentTarget.style.background = '#f8fafc';
                                                        e.currentTarget.style.borderColor = '#0f172a';
                                                    }}
                                                    onMouseOut={(e) => {
                                                        e.currentTarget.style.background = 'white';
                                                        e.currentTarget.style.borderColor = '#e2e8f0';
                                                    }}
                                                >
                                                    <FiEdit2 size={16} />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate('/admin/seating-generation', { state: { selectedExam: exam } });
                                                    }}
                                                    style={{
                                                        padding: '0.75rem',
                                                        background: '#0f172a',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                        fontWeight: '700',
                                                        fontSize: '0.875rem',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        transition: 'background 0.2s'
                                                    }}
                                                    onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
                                                    onMouseOut={(e) => e.currentTarget.style.background = '#0f172a'}
                                                >
                                                    Generate <FiArrowRight size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={handleCloseModal}
                            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)' }}
                        />
                        <motion.div
                            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
                            style={{ background: 'white', padding: '2.5rem', width: '100%', maxWidth: '600px', position: 'relative', zIndex: 101, border: '1px solid #e2e8f0' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>
                                    {editMode ? 'EDIT EXAM' : 'SCHEDULE NEW EXAM'}
                                </h2>
                                <button onClick={handleCloseModal} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.25rem' }}><FiX /></button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>EXAM NAME / SUBJECT</label>
                                    <input type="text" value={formData.exam_name} onChange={(e) => setFormData({ ...formData, exam_name: e.target.value })} required placeholder="e.g. Final Year Mathematics" style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }} />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <div style={{ gridColumn: 'span 1' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>DATE</label>
                                        <input type="date" value={formData.exam_date} onChange={(e) => setFormData({ ...formData, exam_date: e.target.value })} required style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>TIME</label>
                                        <input type="time" value={formData.exam_time} onChange={(e) => setFormData({ ...formData, exam_time: e.target.value })} required style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>SESSION</label>
                                        <select value={formData.session} onChange={(e) => setFormData({ ...formData, session: e.target.value })} style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }}>
                                            <option value="FN">FN (Morning)</option>
                                            <option value="AN">AN (Afternoon)</option>
                                        </select>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '2rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>ALLOCATED BLOCKS</label>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {blocks.map(block => (
                                            <button
                                                key={block.id}
                                                type="button"
                                                onClick={() => handleBlockToggle(block.id)}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    background: selectedBlocks.includes(block.id) ? '#0f172a' : 'white',
                                                    color: selectedBlocks.includes(block.id) ? 'white' : '#0f172a',
                                                    border: '1px solid #0f172a',
                                                    fontWeight: '600',
                                                    cursor: 'pointer',
                                                    fontSize: '0.85rem'
                                                }}
                                            >
                                                {block.block_name}
                                                {selectedBlocks.includes(block.id) && <FiCheckCircle style={{ marginLeft: '0.5rem' }} />}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button type="submit" style={{ width: '100%', padding: '1rem', background: '#0f172a', color: 'white', border: 'none', fontWeight: '700', cursor: 'pointer' }}>SCHEDULE EXAM</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ExamManagement;
