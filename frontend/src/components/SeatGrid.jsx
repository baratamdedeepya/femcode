import React from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMapPin } from 'react-icons/fi';

/**
 * SeatGrid Component - Displays a 2D visual grid with bench grouping
 * Shows students grouped by bench (e.g., 2 students per bench displayed together)
 */
const SeatGrid = ({ seats, roomNumber, blockName, examDetails }) => {
    // Determine grid dimensions from seat data
    // Use configuration from first seat if available (populated by backend)
    const configStudentsPerBench = seats[0]?.students_per_bench;
    const configTotalBenches = seats[0]?.total_benches;
    const configTotalRows = seats[0]?.total_rows;

    // Detect students per bench
    const detectStudentsPerBench = () => {
        if (configStudentsPerBench) return configStudentsPerBench;

        const positions = [...new Set(seats.map(s => s.bench_position).filter(Boolean))];
        if (positions.includes('Middle')) return 3;
        if (positions.includes('Single')) return 1;
        return 2; // Default
    };

    const studentsPerBench = detectStudentsPerBench();

    // Determine grid dimensions
    // Use configTotalRows to show full room layout even if partially empty
    const maxRow = configTotalRows
        ? configTotalRows
        : (seats.length > 0 ? Math.max(...seats.map(s => s.seat_row), 0) : 0);

    let gridCols;
    let benchesPerRow;

    if (configTotalBenches) {
        benchesPerRow = configTotalBenches;
        gridCols = configTotalBenches * studentsPerBench;
    } else {
        const maxCol = Math.max(...seats.map(s => s.seat_column), 0);
        benchesPerRow = Math.ceil(maxCol / studentsPerBench) || 1;
        gridCols = maxCol || 1;
    }

    // Create a 2D array for the grid
    const grid = Array(maxRow).fill(null).map(() => Array(gridCols).fill(null));

    // Populate grid with seat data
    seats.forEach(seat => {
        if (seat.seat_row > 0 && seat.seat_column > 0) {
            // Ensure we don't go out of bounds if bad data
            if (seat.seat_row <= maxRow && seat.seat_column <= gridCols) {
                grid[seat.seat_row - 1][seat.seat_column - 1] = seat;
            }
        }
    });

    // Branch color mapping
    const getBranchColor = (branch) => {
        const colors = {
            'CSE': '#3b82f6',
            'ECE': '#8b5cf6',
            'EEE': '#f59e0b',
            'MECH': '#10b981',
            'CIVIL': '#ef4444',
            'IT': '#06b6d4',
        };
        return colors[branch?.toUpperCase()] || '#64748b';
    };

    // Group seats into benches
    const groupIntoBenches = (row) => {
        const benches = [];
        // Ensure we iterate correctly based on the fixed grid size
        for (let i = 0; i < gridCols; i += studentsPerBench) {
            benches.push(row.slice(i, i + studentsPerBench));
        }
        return benches;
    };

    return (
        <div className="seat-grid-container" style={{ background: 'white', borderRadius: '16px', padding: '2rem', border: '2px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
            {/* Room Header */}
            <div style={{ marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '2px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                        ROOM {roomNumber}
                    </h3>
                    <span style={{ background: '#0f172a', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '700' }}>
                        {blockName}
                    </span>
                </div>
                {examDetails && (
                    <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', color: '#64748b', marginTop: '0.5rem' }}>
                        <span><strong>Exam:</strong> {examDetails.name}</span>
                        <span><strong>Date:</strong> {examDetails.date}</span>
                        <span><strong>Time:</strong> {examDetails.time}</span>
                    </div>
                )}
                <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#64748b' }}>
                    <FiMapPin style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Layout: {maxRow} Rows × {benchesPerRow} Benches ({studentsPerBench} students/bench) = {seats.length} Students
                </div>
            </div>

            {/* Bench Grid */}
            <div className="overflow-scroll-mobile" style={{ overflowX: 'auto', paddingBottom: '1rem' }}>
                <div style={{ minWidth: 'fit-content' }}>
                    {/* Bench Column Labels */}
                    <div style={{ display: 'flex', marginBottom: '0.5rem', paddingLeft: '3rem' }}>
                        {Array(benchesPerRow).fill(0).map((_, benchIndex) => (
                            <div key={benchIndex} style={{
                                width: studentsPerBench === 1 ? '150px' : studentsPerBench === 2 ? '300px' : '450px',
                                textAlign: 'center',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                color: '#94a3b8',
                                marginRight: '1rem'
                            }}>
                                BENCH {benchIndex + 1}
                            </div>
                        ))}
                    </div>

                    {/* Grid Rows */}
                    {grid.map((row, rowIndex) => {
                        const benches = groupIntoBenches(row);

                        return (
                            <div key={rowIndex} style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                                {/* Row Label */}
                                <div style={{ width: '3rem', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textAlign: 'right', marginRight: '0.5rem' }}>
                                    ROW {rowIndex + 1}
                                </div>

                                {/* Benches in Row */}
                                {benches.map((bench, benchIndex) => (
                                    <motion.div
                                        key={benchIndex}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: (rowIndex * benches.length + benchIndex) * 0.03 }}
                                        style={{
                                            display: 'flex',
                                            marginRight: '1rem',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '12px',
                                            overflow: 'hidden',
                                            background: '#f8fafc'
                                        }}
                                    >
                                        {/* Students on this bench */}
                                        {bench.map((seat, seatIndex) => {
                                            const position = studentsPerBench === 1 ? 'Single' :
                                                studentsPerBench === 2 ? (seatIndex === 0 ? 'Left' : 'Right') :
                                                    (seatIndex === 0 ? 'Left' : seatIndex === 1 ? 'Middle' : 'Right');

                                            return (
                                                <div
                                                    key={seatIndex}
                                                    style={{
                                                        width: '150px',
                                                        height: '110px',
                                                        borderRight: seatIndex < bench.length - 1 ? '2px solid #e2e8f0' : 'none',
                                                        background: seat ? `linear-gradient(135deg, ${getBranchColor(seat.branch)}15, ${getBranchColor(seat.branch)}08)` : '#f8fafc',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        padding: '0.75rem',
                                                        position: 'relative',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    {seat ? (
                                                        <>
                                                            {/* Position Badge */}
                                                            <div style={{
                                                                position: 'absolute',
                                                                top: '0.35rem',
                                                                left: '0.35rem',
                                                                background: '#10b981',
                                                                color: 'white',
                                                                fontSize: '0.6rem',
                                                                fontWeight: '700',
                                                                padding: '0.2rem 0.4rem',
                                                                borderRadius: '4px',
                                                                textTransform: 'uppercase'
                                                            }}>
                                                                {position === 'Left' ? 'L' : position === 'Right' ? 'R' : position === 'Middle' ? 'M' : 'S'}
                                                            </div>

                                                            {/* Student Icon */}
                                                            <div style={{
                                                                width: '36px',
                                                                height: '36px',
                                                                borderRadius: '50%',
                                                                background: getBranchColor(seat.branch),
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                marginBottom: '0.5rem',
                                                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                                            }}>
                                                                <FiUser color="white" size={18} />
                                                            </div>

                                                            {/* Roll Number */}
                                                            <div style={{
                                                                fontSize: '0.8rem',
                                                                fontWeight: '800',
                                                                color: '#0f172a',
                                                                fontFamily: 'monospace',
                                                                marginBottom: '0.25rem',
                                                                textAlign: 'center'
                                                            }}>
                                                                {seat.roll_number}
                                                            </div>

                                                            {/* Branch Badge */}
                                                            <div style={{
                                                                fontSize: '0.7rem',
                                                                fontWeight: '700',
                                                                color: getBranchColor(seat.branch),
                                                                background: `${getBranchColor(seat.branch)}25`,
                                                                padding: '0.15rem 0.5rem',
                                                                borderRadius: '4px'
                                                            }}>
                                                                {seat.branch}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: '600' }}>
                                                            Empty
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </motion.div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Legend */}
            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.5rem' }}>
                    BRANCH COLOR LEGEND:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                    {['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'].map(branch => (
                        <div key={branch} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: getBranchColor(branch) }}></div>
                            <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b' }}>{branch}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SeatGrid;
