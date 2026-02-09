import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../../components/Sidebar';
import { getBlocks, createBlock, updateBlock, deleteBlock } from '../../services/api';
import { useToast } from '../../utils/toast';
import { FiPlus, FiEdit2, FiTrash2, FiBox, FiX, FiSearch, FiTruck } from 'react-icons/fi';

const BlockManagement = ({ onLogout }) => {
    const { showToast, ToastContainer } = useToast();
    const [blocks, setBlocks] = useState([]);
    const [filteredBlocks, setFilteredBlocks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ block_name: '' });
    const [editId, setEditId] = useState(null);

    // Corporate Palette
    const colors = {
        primary: '#0f172a',   // Navy
        secondary: '#f97316', // Orange
        text: '#334155',      // Slate
        bg: '#f1f5f9',        // Light Gray
        white: '#ffffff',
        danger: '#ef4444',
        success: '#10b981'
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    useEffect(() => {
        fetchBlocks();
    }, []);

    useEffect(() => {
        setFilteredBlocks(
            blocks.filter(block =>
                block.block_name.toLowerCase().includes(searchTerm.toLowerCase())
            )
        );
    }, [searchTerm, blocks]);

    const fetchBlocks = async () => {
        try {
            const response = await getBlocks();
            setBlocks(response.data.data);
        } catch (error) {
            showToast('Failed to fetch blocks', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await updateBlock(editId, formData);
                showToast('Block updated successfully', 'success');
            } else {
                await createBlock(formData);
                showToast('Block created successfully', 'success');
            }
            handleCloseModal();
            fetchBlocks();
        } catch (error) {
            showToast(error.response?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleEdit = (block) => {
        setEditId(block.id);
        setFormData({ block_name: block.block_name });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this block?')) return;
        try {
            await deleteBlock(id);
            showToast('Block deleted successfully', 'success');
            fetchBlocks();
        } catch (error) {
            showToast('Failed to delete block', 'error');
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ block_name: '' });
        setEditId(null);
    };

    return (
        <div style={{ display: 'flex', background: colors.bg, minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
            <ToastContainer />
            <Sidebar onLogout={onLogout} />

            <div style={{ marginLeft: '280px', flex: 1, padding: '3rem' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', paddingBottom: '1.5rem', borderBottom: `2px solid ${colors.primary}` }}
                    >
                        <div>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: colors.primary, lineHeight: 1, marginBottom: '0.5rem', letterSpacing: '-1px' }}>
                                BLOCK MANAGEMENT
                            </h1>
                            <p style={{ color: colors.text, fontSize: '1.1rem' }}>Manage your university infrastructure and buildings.</p>
                        </div>
                        <motion.button
                            onClick={() => setIsModalOpen(true)}
                            whileHover={{ scale: 1.05, boxShadow: '0 4px 6px -1px rgba(249, 115, 22, 0.4)' }}
                            whileTap={{ scale: 0.95 }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '0.5rem',
                                background: colors.primary, color: 'white',
                                border: 'none', padding: '0.8rem 1.5rem', borderRadius: '8px',
                                fontWeight: '700', cursor: 'pointer',
                                letterSpacing: '0.5px', fontSize: '0.9rem',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                        >
                            <FiPlus size={20} color={colors.secondary} /> ADD NEW BLOCK
                        </motion.button>
                    </motion.div>

                    {/* Controls & Search */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}
                    >
                        <div style={{ position: 'relative', flex: 1 }}>
                            <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input
                                type="text"
                                placeholder="Search building blocks..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%', padding: '1rem 1rem 1rem 3rem',
                                    border: '1px solid #e2e8f0', borderRadius: '12px', background: 'white',
                                    fontSize: '1rem', outline: 'none',
                                    color: colors.primary, boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                                }}
                            />
                        </div>
                    </motion.div>

                    {/* Block List Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}
                    >
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 100px', padding: '1.25rem 2rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontWeight: '700', fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            <div>Block Name</div>
                            <div>Registration Date</div>
                            <div style={{ textAlign: 'right' }}>Actions</div>
                        </div>

                        {loading ? (
                            <div style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} style={{ display: 'inline-block' }}>
                                    <FiBox size={32} color={colors.secondary} />
                                </motion.div>
                                <div style={{ marginTop: '1rem', fontSize: '0.9rem', fontWeight: '600' }}>Loading blocks...</div>
                            </div>
                        ) : filteredBlocks.length === 0 ? (
                            <div style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>
                                <FiBox size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                                <p style={{ fontSize: '1rem', fontWeight: '500' }}>No blocks found matches your criteria.</p>
                            </div>
                        ) : (
                            <motion.div
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                            >
                                {filteredBlocks.map((block) => (
                                    <motion.div
                                        key={block.id}
                                        variants={itemVariants}
                                        layoutId={block.id}
                                        style={{
                                            display: 'grid', gridTemplateColumns: '2fr 1fr 100px',
                                            padding: '1.5rem 2rem', borderBottom: '1px solid #f1f5f9',
                                            alignItems: 'center', transition: 'background 0.2s',
                                            background: 'white'
                                        }}
                                        whileHover={{ background: '#f8fafc' }}
                                    >
                                        <div>
                                            <div style={{ fontWeight: '700', color: colors.primary, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{block.block_name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>ID: BLK-{String(block.id).padStart(3, '0')}</div>
                                        </div>
                                        <div style={{ color: colors.text, fontSize: '0.95rem', fontWeight: '500' }}>{new Date(block.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                                        <div style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                            <motion.button
                                                whileHover={{ scale: 1.1, color: colors.secondary }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleEdit(block)}
                                                style={{ padding: '0.5rem', background: '#eff6ff', borderRadius: '8px', border: 'none', cursor: 'pointer', color: colors.primary }}
                                                title="Edit Block"
                                            >
                                                <FiEdit2 size={16} />
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.1, color: '#dc2626', background: '#fee2e2' }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleDelete(block.id)}
                                                style={{ padding: '0.5rem', background: '#fff1f2', borderRadius: '8px', border: 'none', cursor: 'pointer', color: colors.danger, transition: 'all 0.2s' }}
                                                title="Delete Block"
                                            >
                                                <FiTrash2 size={16} />
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </motion.div>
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
                            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)' }}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            style={{ background: 'white', padding: '2.5rem', width: '100%', maxWidth: '500px', position: 'relative', zIndex: 101, borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <div>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: colors.primary }}>{editId ? 'Edit Block' : 'Add New Block'}</h2>
                                    <p style={{ margin: '0.5rem 0 0', color: '#64748b', fontSize: '0.9rem' }}>Enter the details below.</p>
                                </div>
                                <button onClick={handleCloseModal} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', transition: 'all 0.2s' }}><FiX size={20} /></button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: '2rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '700', fontSize: '0.875rem', color: colors.primary, letterSpacing: '0.5px' }}>BLOCK NAME</label>
                                    <input
                                        type="text"
                                        value={formData.block_name}
                                        onChange={(e) => setFormData({ block_name: e.target.value })}
                                        placeholder="e.g. Engineering Block A"
                                        style={{ width: '100%', padding: '1rem', border: '2px solid #e2e8f0', borderRadius: '12px', outline: 'none', fontSize: '1rem', color: colors.primary, transition: 'border-color 0.2s' }}
                                        onFocus={(e) => e.target.style.borderColor = colors.secondary}
                                        onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                        required
                                    />
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    style={{ width: '100%', padding: '1rem', background: colors.primary, color: 'white', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                >
                                    {editId ? <><FiEdit2 /> Update Block</> : <><FiPlus /> Create Block</>}
                                </motion.button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BlockManagement;
