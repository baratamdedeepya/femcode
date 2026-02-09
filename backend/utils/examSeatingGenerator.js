/**
 * Exam Seating Generator
 * Handles Mid Exam and Semester Exam strategies with regeneration safety.
 */
const { canPlaceStudent } = require('./seatingValidator');

/**
 * Generate Seating Arrangement
 * 
 * @param {Object} db - Database connection
 * @param {Number} examId - Exam ID
 * @param {String} examType - 'MID_EXAM' | 'SEMESTER_EXAM'
 * @param {Array} selectedBlocks - List of block IDs
 * @param {Object} options - { forceRegenerate: boolean }
 */
async function generateExamSeating(db, examId, examType = 'MID_EXAM', selectedBlocks, options = {}) {

    // 1. Handle Regeneration Safety
    if (options.forceRegenerate) {
        // Only delete UNLOCKED seats to preserve manual adjustments
        await db.query('DELETE FROM seating_arrangements WHERE exam_id = ? AND is_locked = FALSE', [examId]);
    }

    // 2. Fetch Context Data
    const [existingArrangements] = await db.query(
        'SELECT * FROM seating_arrangements WHERE exam_id = ?',
        [examId]
    );

    // Get Students registered for this exam who are NOT yet seated
    // Assuming a 'student_exams' table or similar logic. Here we use 'students' table directly for simplicity as per current schema 
    // but filter out those already in arrangements.
    const allottedStudentIds = new Set(existingArrangements.map(a => a.student_id));

    // Fetch all students (In a real app, this would join with exam registration table)
    const [allStudents] = await db.query('SELECT * FROM students ORDER BY branch, subject, section');
    const unallocatedStudents = allStudents.filter(s => !allottedStudentIds.has(s.id));

    if (unallocatedStudents.length === 0) {
        return { message: 'All students already seated', seatsGenerated: 0 };
    }

    // 3. Fetch Available Rooms
    const blockIds = selectedBlocks.map(b => b.id || b);
    if (blockIds.length === 0) throw new Error("No blocks selected");

    const [rooms] = await db.query(
        `SELECT r.*, b.block_name FROM rooms r 
        INNER JOIN blocks b ON r.block_id = b.id 
        WHERE r.block_id IN (?) AND r.is_active = TRUE
        ORDER BY b.block_name, r.room_number`,
        [blockIds]
    );

    // 4. Run Strategy
    let newArrangements = [];
    if (examType === 'SEMESTER_EXAM') {
        newArrangements = await runSemesterStrategy(rooms, unallocatedStudents, existingArrangements);
    } else {
        newArrangements = await runMidExamStrategy(rooms, unallocatedStudents, existingArrangements);
    }

    // 5. Save to Database
    if (newArrangements.length > 0) {
        const values = newArrangements.map(a => [
            examId, a.student_id, a.room_id, a.block_id, a.seat_row, a.seat_column, a.bench_position || 'Left', false // is_locked default false
        ]);

        await db.query(
            `INSERT INTO seating_arrangements 
            (exam_id, student_id, room_id, block_id, seat_row, seat_column, bench_position, is_locked) 
            VALUES ?`,
            [values]
        );
    }

    return {
        message: 'Seating generation complete',
        seatsGenerated: newArrangements.length,
        unseatedCount: unallocatedStudents.length - newArrangements.length
    };
}

/**
 * Strategy: Semester Exam (Strict)
 * Zig-Zag / Checkerboard filling patterns
 */
async function runSemesterStrategy(rooms, students, existingArrangements) {
    const arrangements = [...existingArrangements];
    const newAllocations = [];

    // Shuffle students globally for maximum mix
    let studentQueue = shuffleArray([...students]);

    for (const room of rooms) {
        const capacity = room.rows * room.columns * (room.students_per_bench || 2);
        const currentRoomOccupants = arrangements.filter(a => a.room_id === room.id);

        // Skip full rooms
        if (currentRoomOccupants.length >= capacity) continue;

        // Iterate seats
        const studentsPerBench = room.students_per_bench || 2;
        const totalCols = room.columns * studentsPerBench;

        for (let row = 1; row <= room.rows; row++) {
            for (let col = 1; col <= totalCols; col++) {
                // Skip if seat occupied
                if (isSeatOccupied(arrangements, room.id, row, col)) continue;

                if (studentQueue.length === 0) break;

                // Attempt to place a student
                // Try N candidates to find a fit
                let allocated = false;
                const candidatesToCheck = Math.min(studentQueue.length, 50); // Optimization

                for (let i = 0; i < candidatesToCheck; i++) {
                    const candidate = studentQueue[i];
                    if (canPlaceStudent(arrangements, candidate, row, col, room.id, 'SEMESTER_EXAM')) {
                        // Place student
                        const benchPosition = getBenchPosition(col, studentsPerBench);
                        const allocation = {
                            student_id: candidate.id,
                            student: candidate, // for validator
                            room_id: room.id,
                            block_id: room.block_id,
                            seat_row: row,
                            seat_column: col,
                            bench_position: benchPosition
                        };

                        newAllocations.push(allocation);
                        arrangements.push(allocation); // Update local state for next checks

                        // Remove from queue
                        studentQueue.splice(i, 1);
                        allocated = true;
                        break;
                    }
                }

                if (!allocated) {
                    // Start leaving empty seats if strictly no fit
                    // Or implement a "relaxation" fallback here if desried
                }
            }
        }
    }
    return newAllocations;
}

/**
 * Strategy: Mid Exam (Moderate)
 * Block-based filling with simple constraint checks
 */
async function runMidExamStrategy(rooms, students, existingArrangements) {
    const arrangements = [...existingArrangements];
    const newAllocations = [];

    // Group by Subject for interleaving
    const subjectGroups = {};
    students.forEach(s => {
        if (!subjectGroups[s.subject]) subjectGroups[s.subject] = [];
        subjectGroups[s.subject].push(s);
    });

    // Create interleaved queue
    let studentQueue = [];
    const subjects = Object.keys(subjectGroups);
    let maxLen = Math.max(...subjects.map(s => subjectGroups[s].length));

    for (let i = 0; i < maxLen; i++) {
        subjects.forEach(sub => {
            if (subjectGroups[sub][i]) studentQueue.push(subjectGroups[sub][i]);
        });
    }

    for (const room of rooms) {
        const studentsPerBench = room.students_per_bench || 2;
        const totalCols = room.columns * studentsPerBench;

        for (let row = 1; row <= room.rows; row++) {
            for (let col = 1; col <= totalCols; col++) {
                if (isSeatOccupied(arrangements, room.id, row, col)) continue;
                if (studentQueue.length === 0) break;

                // Simple First Fit
                const candidate = studentQueue[0];
                if (canPlaceStudent(arrangements, candidate, row, col, room.id, 'MID_EXAM')) {
                    const benchPosition = getBenchPosition(col, studentsPerBench);
                    const allocation = {
                        student_id: candidate.id,
                        student: candidate,
                        room_id: room.id,
                        block_id: room.block_id,
                        seat_row: row,
                        seat_column: col,
                        bench_position: benchPosition
                    };
                    newAllocations.push(allocation);
                    arrangements.push(allocation);
                    studentQueue.shift();
                } else {
                    // If conflict, try next student (swap)
                    if (studentQueue.length > 1) {
                        const swapCandidate = studentQueue[1];
                        if (canPlaceStudent(arrangements, swapCandidate, row, col, room.id, 'MID_EXAM')) {
                            const benchPosition = getBenchPosition(col, studentsPerBench);
                            const allocation = {
                                student_id: swapCandidate.id,
                                student: swapCandidate,
                                room_id: room.id,
                                block_id: room.block_id,
                                seat_row: row,
                                seat_column: col,
                                bench_position: benchPosition
                            };
                            newAllocations.push(allocation);
                            arrangements.push(allocation);
                            studentQueue.splice(1, 1); // remove 2nd element
                        }
                    }
                }
            }
        }
    }
    return newAllocations;
}

// Helper: Check if seat is occupied
function isSeatOccupied(arrangements, roomId, row, col) {
    return arrangements.some(a => a.room_id === roomId && a.seat_row === row && a.seat_column === col);
}

// Helper: Get Bench Position Label
function getBenchPosition(col, studentsPerBench) {
    if (studentsPerBench === 1) return 'Single';
    if (studentsPerBench === 2) return col % 2 !== 0 ? 'Left' : 'Right';
    // For 3: 1=Left, 2=Middle, 0(3)=Right
    const mod = col % 3;
    return mod === 1 ? 'Left' : (mod === 2 ? 'Middle' : 'Right');
}

// Helper: Shuffle
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

module.exports = { generateExamSeating };
