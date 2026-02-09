import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { getExams, generateExamSeating } from '../../services/api';
import { useToast } from '../../utils/toast';
import { FiZap, FiCheckCircle, FiAlertCircle, FiLayers, FiSettings, FiArrowRight } from 'react-icons/fi';

const SeatingGeneration = ({ onLogout }) => {
    const { showToast, ToastContainer } = useToast();
    const navigate = useNavigate();
    const location = useLocation();
    const [exams, setExams] = useState([]);
    const [selectedExam, setSelectedExam] = useState('');
    const [examType, setExamType] = useState('MID_EXAM');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [step, setStep] = useState(1); // 1: Select, 2: Confirm/Generate, 3: Success
    const userRole = localStorage.getItem('role') || 'admin';

    useEffect(() => {
        fetchExams();
    }, []);

    // Auto-select exam from navigation state or first available exam
    useEffect(() => {
        if (location.state?.selectedExam) {
            setSelectedExam(location.state.selectedExam.id.toString());
        } else if (exams.length > 0 && !selectedExam) {
            setSelectedExam(exams[0].id.toString());
        }
    }, [exams, location.state]);

    const fetchExams = async () => {
        try {
            const response = await getExams();
            // Sort exams by date descending (newest first)
            const sortedExams = response.data.data.sort((a, b) => new Date(b.exam_date) - new Date(a.exam_date));
            setExams(sortedExams);
        } catch (error) {
            showToast('Failed to fetch exams', 'error');
        }
    };

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const response = await generateExamSeating({
                examId: selectedExam,
                examType,
                forceRegenerate: true
            });
            showToast(response.data.message, 'success');
            setSuccess(true);
            setStep(3);
        } catch (error) {
            showToast(error.response?.data?.message || 'Generation failed', 'error');
        } finally {
            setLoading(false);
        }
    };

    const selectedExamDetails = exams.find(e => e.id === parseInt(selectedExam));

    return (
        <div style={{ display: 'flex', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
            <ToastContainer />
            <Sidebar onLogout={onLogout} />

            <div style={{ marginLeft: '280px', flex: 1, padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>

                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#0f172a', lineHeight: 1, marginBottom: '0.5rem' }}>
                            SEATING GENERATOR
                        </h1>
                        <p style={{ color: '#64748b' }}>AI-powered seating arrangement algorithm.</p>
                    </div>

                    {/* Steps Indicator */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '3rem', gap: '1rem' }}>
                        {[1, 2, 3].map(i => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', opacity: step >= i ? 1 : 0.3 }}>
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    background: step >= i ? '#0f172a' : '#e2e8f0', color: step >= i ? 'white' : '#64748b',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700'
                                }}>{i}</div>
                                {i < 3 && <div style={{ width: '40px', height: '2px', background: step > i ? '#0f172a' : '#e2e8f0', margin: '0 0.5rem' }} />}
                            </div>
                        ))}
                    </div>

                    {/* Main Card */}
                    <motion.div
                        layout
                        style={{ background: 'white', padding: '3rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.05)' }}
                    >
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <FiLayers /> Configure Seating Generation
                                    </h2>

                                    {/* Selected Exam Display */}
                                    {selectedExamDetails && (
                                        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', marginBottom: '0.5rem' }}>Selected Examination</div>
                                            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.5rem' }}>{selectedExamDetails.exam_name}</div>
                                            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem', color: '#475569' }}>
                                                <div>
                                                    <strong>Date:</strong> {new Date(selectedExamDetails.exam_date).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                                                </div>
                                                <div>
                                                    <strong>Time:</strong> {selectedExamDetails.exam_time} ({selectedExamDetails.session})
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ marginBottom: '2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600', color: '#475569' }}>Exam Type (Strictness Level)</label>
                                        <div style={{ display: 'grid', gridTemplateColumns: userRole === 'admin' ? '1fr 1fr' : '1fr', gap: '1rem' }}>
                                            <div
                                                onClick={() => setExamType('MID_EXAM')}
                                                style={{
                                                    padding: '1rem', borderRadius: '8px', border: `2px solid ${examType === 'MID_EXAM' ? '#0f172a' : '#e2e8f0'}`,
                                                    background: examType === 'MID_EXAM' ? '#f8fafc' : 'white', cursor: 'pointer', transition: 'all 0.2s'
                                                }}
                                            >
                                                <div style={{ fontWeight: '700', color: '#0f172a', marginBottom: '0.25rem' }}>Mid Exam</div>
                                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Moderate strictness. Mixes subjects.</div>
                                            </div>
                                            {userRole === 'admin' && (
                                                <div
                                                    onClick={() => setExamType('SEMESTER_EXAM')}
                                                    style={{
                                                        padding: '1rem', borderRadius: '8px', border: `2px solid ${examType === 'SEMESTER_EXAM' ? '#0f172a' : '#e2e8f0'}`,
                                                        background: examType === 'SEMESTER_EXAM' ? '#f8fafc' : 'white', cursor: 'pointer', transition: 'all 0.2s'
                                                    }}
                                                >
                                                    <div style={{ fontWeight: '700', color: '#0f172a', marginBottom: '0.25rem' }}>Semester Exam</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>High strictness. Zig-Zag pattern.</div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => setStep(2)}
                                        disabled={!selectedExam}
                                        style={{
                                            width: '100%', padding: '1rem', background: '#0f172a', color: 'white',
                                            border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '1rem',
                                            cursor: !selectedExam ? 'not-allowed' : 'pointer', opacity: !selectedExam ? 0.5 : 1,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                                        }}
                                    >
                                        NEXT STEP <FiArrowRight />
                                    </button>
                                </motion.div>
                            )}

                            {step === 2 && selectedExamDetails && (
                                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <FiSettings /> Confirm Configuration
                                    </h2>

                                    <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                            <div>
                                                <span style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Exam Name</span>
                                                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>{selectedExamDetails.exam_name}</div>
                                            </div>
                                            <div>
                                                <span style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Date & Time</span>
                                                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>
                                                    {new Date(selectedExamDetails.exam_date).toLocaleDateString()} | {selectedExamDetails.exam_time}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '2rem', padding: '1rem', background: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: '8px', color: '#166534', display: 'flex', gap: '0.75rem' }}>
                                        <FiAlertCircle style={{ marginTop: '0.2rem' }} />
                                        <div style={{ fontSize: '0.9rem' }}>
                                            <strong>Ready to Generate:</strong> System will allocate seats using the <strong>{examType === 'SEMESTER_EXAM' ? 'Strict Zig-Zag' : 'Standard'}</strong> algorithm. This action overwrites previous arrangements for this exam.
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <button
                                            onClick={() => setStep(1)}
                                            style={{ flex: 1, padding: '1rem', background: 'transparent', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}
                                        >
                                            BACK
                                        </button>
                                        <button
                                            onClick={handleGenerate}
                                            disabled={loading}
                                            style={{
                                                flex: 2, padding: '1rem', background: '#0f172a', color: 'white',
                                                border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '1rem',
                                                cursor: loading ? 'wait' : 'pointer',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                                            }}
                                        >
                                            {loading ? 'GENERATING...' : <><FiZap /> START GENERATION</>}
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div key="step3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '2rem 0' }}>
                                    <div style={{ display: 'inline-flex', padding: '1.5rem', background: '#dcfce7', borderRadius: '50%', color: '#166534', marginBottom: '1.5rem' }}>
                                        <FiCheckCircle size={48} />
                                    </div>
                                    <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.5rem' }}>Success!</h2>
                                    <p style={{ color: '#64748b', marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem' }}>
                                        Seating arrangement has been successfully generated for <strong>{selectedExamDetails?.exam_name}</strong>.
                                    </p>

                                    <button
                                        onClick={() => navigate('/admin/seating-view', { state: { selectedExam: selectedExamDetails } })}
                                        style={{
                                            padding: '1rem 2rem', background: '#0f172a', color: 'white',
                                            border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '1rem',
                                            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem'
                                        }}
                                    >
                                        VIEW ARRANGEMENT <FiArrowRight />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                </div>
            </div>
        </div>
    );
};

export default SeatingGeneration;
