import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../../components/Sidebar';
import { getStudents, createStudent, deleteStudent, bulkCreateStudents } from '../../services/api';
import * as XLSX from 'xlsx';
import { useToast } from '../../utils/toast';
import { FiPlus, FiTrash2, FiSearch, FiUploadCloud, FiFileText, FiX, FiUsers, FiFilter, FiDownload } from 'react-icons/fi';

const StudentManagement = ({ onLogout }) => {
    const { showToast, ToastContainer } = useToast();
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('list'); // 'list' or 'import'
    const [searchTerm, setSearchTerm] = useState('');
    const [filterBranch, setFilterBranch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [processingFiles, setProcessingFiles] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        roll_number: '', name: '', branch: '', year: '', section: '', subject: ''
    });

    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchStudents();
    }, []);

    useEffect(() => {
        let result = students;
        if (searchTerm) {
            result = result.filter(s =>
                s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.roll_number.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        if (filterBranch) {
            result = result.filter(s => s.branch === filterBranch);
        }
        setFilteredStudents(result);
    }, [searchTerm, filterBranch, students]);

    const fetchStudents = async () => {
        try {
            const response = await getStudents();
            setStudents(response.data.data);
        } catch (error) {
            showToast('Failed to fetch students', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            setUploadedFiles(files.map((file, index) => ({
                id: `${file.name}-${index}`,
                file: file,
                name: file.name,
                status: 'pending', // 'pending', 'processing', 'success', 'error'
                recordCount: 0,
                error: null
            })));
        }
    };

    const handleDownloadTemplate = (e) => {
        e.preventDefault();
        const templateData = [
            { 'Roll Number': '101', 'Name': 'John Doe', 'Branch': 'CSE', 'Year': '3', 'Section': 'A', 'Subject': 'Physics' },
            { 'Roll Number': '102', 'Name': 'Jane Smith', 'Branch': 'ECE', 'Year': '2', 'Section': 'B', 'Subject': 'Maths' }
        ];

        const ws = XLSX.utils.json_to_sheet(templateData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Students");
        XLSX.writeFile(wb, "student_import_template.xlsx");
    };

    const processFile = (fileObj, index) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async (evt) => {
                try {
                    const bstr = evt.target.result;
                    const wb = XLSX.read(bstr, { type: 'binary' });
                    const wsname = wb.SheetNames[0];
                    const ws = wb.Sheets[wsname];
                    const data = XLSX.utils.sheet_to_json(ws);

                    if (data.length === 0) {
                        reject(new Error('Excel file is empty'));
                        return;
                    }

                    const formattedData = data.map(row => ({
                        roll_number: row.roll_number || row['Roll Number'] || '',
                        name: row.name || row['Name'] || '',
                        branch: row.branch || row['Branch'] || '',
                        year: row.year || row['Year'] || '',
                        section: row.section || row['Section'] || '',
                        subject: row.subject || row['Subject'] || ''
                    })).filter(s => s.roll_number && s.name);

                    if (formattedData.length === 0) {
                        reject(new Error('No valid records found'));
                        return;
                    }

                    await bulkCreateStudents(formattedData);
                    resolve({ recordCount: formattedData.length });
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsBinaryString(fileObj.file);
        });
    };

    const processAllFiles = async () => {
        if (uploadedFiles.length === 0) return;

        setProcessingFiles(true);
        let totalRecords = 0;
        let successCount = 0;
        let errorCount = 0;

        for (let i = 0; i < uploadedFiles.length; i++) {
            const fileObj = uploadedFiles[i];

            // Update status to processing
            setUploadedFiles(prev => prev.map((f, idx) =>
                idx === i ? { ...f, status: 'processing' } : f
            ));

            try {
                const result = await processFile(fileObj, i);

                // Update status to success
                setUploadedFiles(prev => prev.map((f, idx) =>
                    idx === i ? { ...f, status: 'success', recordCount: result.recordCount } : f
                ));

                totalRecords += result.recordCount;
                successCount++;
            } catch (error) {
                // Update status to error
                setUploadedFiles(prev => prev.map((f, idx) =>
                    idx === i ? { ...f, status: 'error', error: error.message } : f
                ));
                errorCount++;
            }
        }

        setProcessingFiles(false);

        if (successCount > 0) {
            showToast(`Successfully processed ${successCount} file(s) with ${totalRecords} total records`, 'success');
            fetchStudents();
        }

        if (errorCount > 0) {
            showToast(`${errorCount} file(s) failed to process`, 'error');
        }
    };

    const removeFile = (fileId) => {
        setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    };

    const clearAllFiles = () => {
        setUploadedFiles([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createStudent(formData);
            showToast('Student added successfully', 'success');
            setFormData({ roll_number: '', name: '', branch: '', year: '', section: '', subject: '' });
            fetchStudents();
            setIsModalOpen(false);
        } catch (error) {
            showToast('Failed to add student', 'error');
        }
    };

    const uniqueBranches = [...new Set(students.map(s => s.branch))].filter(Boolean);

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
                                STUDENT MANAGEMENT
                            </h1>
                            <p style={{ color: '#64748b' }}>Manage student records and enrollments.</p>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => setActiveTab('import')}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                                    background: activeTab === 'import' ? '#0f172a' : 'white',
                                    color: activeTab === 'import' ? 'white' : '#0f172a',
                                    border: '1px solid #0f172a', padding: '0.75rem 1.25rem',
                                    fontWeight: '700', cursor: 'pointer'
                                }}
                            >
                                <FiUploadCloud /> BULK IMPORT
                            </button>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                                    background: '#0f172a', color: 'white',
                                    border: 'none', padding: '0.75rem 1.25rem',
                                    fontWeight: '700', cursor: 'pointer'
                                }}
                            >
                                <FiPlus /> ADD STUDENT
                            </button>
                        </div>
                    </div>

                    {/* View Switcher Content */}
                    {activeTab === 'import' ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            style={{ background: 'white', padding: '3rem', border: '1px solid #e2e8f0', textAlign: 'center' }}
                        >
                            <div
                                style={{
                                    border: '2px dashed #cbd5e1', borderRadius: '12px',
                                    padding: '4rem 2rem', marginBottom: '2rem',
                                    background: '#f8fafc', cursor: 'pointer'
                                }}
                                onClick={() => fileInputRef.current.click()}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    processFile(e.dataTransfer.files[0]);
                                }}
                            >
                                <FiUploadCloud size={64} color="#94a3b8" style={{ marginBottom: '1rem' }} />
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>
                                    Drag & Drop Excel Files
                                </h3>
                                <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>or click to browse (multiple files supported)</p>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileUpload}
                                    accept=".xlsx, .xls"
                                    multiple
                                    style={{ display: 'none' }}
                                />
                                <button style={{ padding: '0.75rem 1.5rem', background: '#0f172a', color: 'white', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
                                    SELECT FILES
                                </button>
                            </div>

                            {/* Uploaded Files List */}
                            {uploadedFiles.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    style={{ marginTop: '2rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}
                                >
                                    <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                                            Selected Files ({uploadedFiles.length})
                                        </h4>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={processAllFiles}
                                                disabled={processingFiles || uploadedFiles.every(f => f.status === 'success')}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    background: processingFiles ? '#94a3b8' : '#10b981',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    fontWeight: '700',
                                                    cursor: processingFiles ? 'not-allowed' : 'pointer',
                                                    fontSize: '0.85rem'
                                                }}
                                            >
                                                {processingFiles ? 'Processing...' : 'Process All Files'}
                                            </button>
                                            <button
                                                onClick={clearAllFiles}
                                                disabled={processingFiles}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    background: 'transparent',
                                                    color: '#ef4444',
                                                    border: '1px solid #ef4444',
                                                    borderRadius: '6px',
                                                    fontWeight: '700',
                                                    cursor: processingFiles ? 'not-allowed' : 'pointer',
                                                    fontSize: '0.85rem'
                                                }}
                                            >
                                                Clear All
                                            </button>
                                        </div>
                                    </div>
                                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                        {uploadedFiles.map((fileObj) => (
                                            <div
                                                key={fileObj.id}
                                                style={{
                                                    padding: '1rem 1.5rem',
                                                    borderBottom: '1px solid #f1f5f9',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    background: fileObj.status === 'processing' ? '#f8fafc' : 'white'
                                                }}
                                            >
                                                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                    <FiFileText size={24} color="#64748b" />
                                                    <div>
                                                        <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '0.9rem' }}>
                                                            {fileObj.name}
                                                        </div>
                                                        {fileObj.status === 'success' && (
                                                            <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.25rem' }}>
                                                                ✓ {fileObj.recordCount} records imported
                                                            </div>
                                                        )}
                                                        {fileObj.status === 'error' && (
                                                            <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.25rem' }}>
                                                                ✗ {fileObj.error}
                                                            </div>
                                                        )}
                                                        {fileObj.status === 'processing' && (
                                                            <div style={{ fontSize: '0.75rem', color: '#3b82f6', marginTop: '0.25rem' }}>
                                                                ⟳ Processing...
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    {fileObj.status === 'pending' && (
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem',
                                                            background: '#f1f5f9',
                                                            color: '#64748b',
                                                            borderRadius: '12px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: '700'
                                                        }}>
                                                            PENDING
                                                        </span>
                                                    )}
                                                    {fileObj.status === 'processing' && (
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem',
                                                            background: '#dbeafe',
                                                            color: '#3b82f6',
                                                            borderRadius: '12px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: '700'
                                                        }}>
                                                            PROCESSING
                                                        </span>
                                                    )}
                                                    {fileObj.status === 'success' && (
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem',
                                                            background: '#d1fae5',
                                                            color: '#10b981',
                                                            borderRadius: '12px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: '700'
                                                        }}>
                                                            SUCCESS
                                                        </span>
                                                    )}
                                                    {fileObj.status === 'error' && (
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem',
                                                            background: '#fee2e2',
                                                            color: '#ef4444',
                                                            borderRadius: '12px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: '700'
                                                        }}>
                                                            ERROR
                                                        </span>
                                                    )}
                                                    {fileObj.status !== 'processing' && (
                                                        <button
                                                            onClick={() => removeFile(fileObj.id)}
                                                            style={{
                                                                background: 'transparent',
                                                                border: 'none',
                                                                color: '#94a3b8',
                                                                cursor: 'pointer',
                                                                padding: '0.25rem'
                                                            }}
                                                        >
                                                            <FiX size={18} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            <div style={{ textAlign: 'left', maxWidth: '600px', margin: '2rem auto 0' }}>
                                <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Instructions:</h4>
                                <ul style={{ color: '#64748b', lineHeight: '1.6', fontSize: '0.9rem' }}>
                                    <li>File must be in <strong>.xlsx</strong> format.</li>
                                    <li>Required columns: <strong>Roll Number, Name, Branch, Year</strong>.</li>
                                    <li>Optional columns: Section, Subject.</li>
                                </ul>
                                <a href="#" onClick={handleDownloadTemplate} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', color: '#3b82f6', fontWeight: '600', textDecoration: 'none' }}>
                                    <FiDownload /> Download Template
                                </a>
                            </div>
                        </motion.div>
                    ) : (
                        <div style={{ background: 'white', border: '1px solid #e2e8f0' }}>
                            {/* Toolbar */}
                            <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '1rem' }}>
                                <div style={{ position: 'relative', flex: 1 }}>
                                    <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                    <input
                                        type="text"
                                        placeholder="Search by name or roll number..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #e2e8f0', outline: 'none' }}
                                    />
                                </div>
                                <select
                                    value={filterBranch}
                                    onChange={(e) => setFilterBranch(e.target.value)}
                                    style={{ padding: '0.75rem', border: '1px solid #e2e8f0', outline: 'none', minWidth: '150px' }}
                                >
                                    <option value="">All Branches</option>
                                    {uniqueBranches.map(b => <option key={b} value={b}>{b}</option>)}
                                </select>
                            </div>

                            {/* Table */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr 1fr 1fr', padding: '1rem 2rem', background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', fontWeight: '700', fontSize: '0.875rem', color: '#64748b', textTransform: 'uppercase' }}>
                                <div>Roll No</div>
                                <div>Name</div>
                                <div>Branch</div>
                                <div>Year</div>
                                <div>Section</div>
                                <div style={{ textAlign: 'right' }}>Actions</div>
                            </div>

                            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                                {loading ? (
                                    <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Loading...</div>
                                ) : filteredStudents.length === 0 ? (
                                    <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                                        <FiUsers size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                                        <p>No students found.</p>
                                    </div>
                                ) : (
                                    filteredStudents.map((student) => (
                                        <div
                                            key={student.id}
                                            style={{
                                                display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr 1fr 1fr',
                                                padding: '1rem 2rem', borderBottom: '1px solid #f1f5f9',
                                                alignItems: 'center', fontSize: '0.95rem'
                                            }}
                                        >
                                            <div style={{ fontFamily: 'monospace', fontWeight: '600' }}>{student.roll_number}</div>
                                            <div style={{ fontWeight: '600', color: '#0f172a' }}>{student.name}</div>
                                            <div><span style={{ padding: '0.25rem 0.5rem', background: '#e2e8f0', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '700' }}>{student.branch}</span></div>
                                            <div>{student.year}</div>
                                            <div>{student.section || '-'}</div>
                                            <div style={{ textAlign: 'right' }}>
                                                <button
                                                    onClick={async () => {
                                                        if (confirm('Delete student?')) {
                                                            await deleteStudent(student.id);
                                                            fetchStudents();
                                                            showToast('Deleted', 'success');
                                                        }
                                                    }}
                                                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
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
                            onClick={() => setIsModalOpen(false)}
                            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)' }}
                        />
                        <motion.div
                            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
                            style={{ background: 'white', padding: '2.5rem', width: '100%', maxWidth: '600px', position: 'relative', zIndex: 101, border: '1px solid #e2e8f0' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>ADD STUDENT</h2>
                                <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.25rem' }}><FiX /></button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>FULL NAME</label>
                                        <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>ROLL NUMBER</label>
                                        <input type="text" value={formData.roll_number} onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })} required style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>BRANCH</label>
                                        <input type="text" value={formData.branch} onChange={(e) => setFormData({ ...formData, branch: e.target.value })} required placeholder="e.g. CSE" style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>YEAR</label>
                                        <input type="number" value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })} required style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.875rem' }}>SECTION</label>
                                        <input type="text" value={formData.section} onChange={(e) => setFormData({ ...formData, section: e.target.value })} style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', outline: 'none' }} />
                                    </div>
                                </div>
                                <button type="submit" style={{ width: '100%', padding: '1rem', background: '#0f172a', color: 'white', border: 'none', fontWeight: '700', cursor: 'pointer' }}>ADD STUDENT RECORD</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StudentManagement;
