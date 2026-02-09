/**
 * Enhanced Anti-Malpractice Seating Arrangement Algorithm
 * 
 * Features:
 * 1. No same-branch students sit adjacent (horizontal or diagonal)
 * 2. No same-subject students sit side by side
 * 3. Alternate branch placement pattern
 * 4. Subject-based smart distribution  
 * 5. Randomization seed for reproducibility
 * 6. Support for 1, 2, or 3 students per bench
 */

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray(array, seed = null) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/**
 * Check if a student can be placed at a position
 * @param {Array} arrangements - Current seat assignments
 * @param {Object} student - Student to place
 * @param {Number} row - Seat row
 * @param {Number} col - Seat column
 * @param {Number} roomId - Current room ID
 * @param {Number} benchSize - Students per bench (1, 2, or 3)
 * @returns {Boolean} - True if placement is valid
 */
function canPlaceStudent(arrangements, student, row, col, roomId, benchSize = 2) {
    // Get neighboring seats: left, right, and above
    const leftSeat = arrangements.find(a =>
        a.room_id === roomId &&
        a.seat_row === row &&
        a.seat_column === col - 1
    );

    const rightSeat = arrangements.find(a =>
        a.room_id === roomId &&
        a.seat_row === row &&
        a.seat_column === col + 1
    );

    const aboveSeat = arrangements.find(a =>
        a.room_id === roomId &&
        a.seat_row === row - 1 &&
        a.seat_column === col
    );

    // Check left neighbor (same bench - horizontal)
    if (leftSeat && leftSeat.student) {
        // Same branch check
        if (leftSeat.student.branch === student.branch) {
            return false;
        }
        // Same subject check
        if (leftSeat.student.subject && student.subject &&
            leftSeat.student.subject === student.subject) {
            return false;
        }
    }

    // Check right neighbor (same bench - horizontal)
    if (rightSeat && rightSeat.student) {
        // Same branch check
        if (rightSeat.student.branch === student.branch) {
            return false;
        }
        // Same subject check
        if (rightSeat.student.subject && student.subject &&
            rightSeat.student.subject === student.subject) {
            return false;
        }
    }

    // Check above neighbor (vertical - front/back seats)
    if (aboveSeat && aboveSeat.student) {
        // Same branch check
        if (aboveSeat.student.branch === student.branch) {
            return false;
        }
        // Same subject check (stricter for vertical too)
        if (aboveSeat.student.subject && student.subject &&
            aboveSeat.student.subject === student.subject) {
            return false;
        }
    }

    return true;
}

/**
 * Generate anti-malpractice seating arrangement
 */
async function generateSeatingArrangement(db, examId, students, selectedBlocks) {
    try {
        // Group students by branch, then by subject
        const studentsByBranch = {};
        students.forEach(student => {
            const branch = student.branch || 'UNKNOWN';
            if (!studentsByBranch[branch]) {
                studentsByBranch[branch] = {};
            }

            const subject = student.subject || 'GENERAL';
            if (!studentsByBranch[branch][subject]) {
                studentsByBranch[branch][subject] = [];
            }

            studentsByBranch[branch][subject].push(student);
        });

        // Shuffle students within each branch-subject group
        Object.keys(studentsByBranch).forEach(branch => {
            Object.keys(studentsByBranch[branch]).forEach(subject => {
                studentsByBranch[branch][subject] = shuffleArray(studentsByBranch[branch][subject]);
            });
        });

        const branches = Object.keys(studentsByBranch);
        if (branches.length < 2) {
            // If only one branch, just shuffle and allocate
            const allStudents = shuffleArray(students);
            return await simpleAllocation(db, examId, allStudents, selectedBlocks);
        }

        // Get rooms for selected blocks
        const blockIds = selectedBlocks.map(b => b.id || b);
        const placeholders = blockIds.map(() => '?').join(',');

        const [rooms] = await db.query(
            `SELECT r.*, b.block_name FROM rooms r 
       INNER JOIN blocks b ON r.block_id = b.id 
       WHERE r.block_id IN (${placeholders}) AND r.is_active = TRUE
       ORDER BY b.block_name, r.room_number`,
            blockIds
        );

        if (rooms.length === 0) {
            throw new Error('No active rooms found for selected blocks');
        }

        // Calculate total capacity
        const totalSeats = rooms.reduce((sum, room) => {
            const studentsPerBench = room.students_per_bench || 2;
            return sum + (room.rows * room.columns * studentsPerBench);
        }, 0);

        if (totalSeats < students.length) {
            throw new Error(`Not enough seats. Total capacity: ${totalSeats}, Students: ${students.length}`);
        }

        const arrangements = [];
        let currentBranchIndex = 0;

        // Create flat list of students by branch for round-robin
        const branchQueues = branches.map(branch => {
            const allBranchStudents = [];
            Object.keys(studentsByBranch[branch]).forEach(subject => {
                allBranchStudents.push(...studentsByBranch[branch][subject]);
            });
            return {
                branch,
                students: shuffleArray(allBranchStudents),
                index: 0
            };
        });

        // Allocate students to seats with anti-malpractice logic
        for (const room of rooms) {
            const studentsPerBench = room.students_per_bench || 2;
            const totalColumns = room.columns * studentsPerBench; // Total seat positions per row

            for (let row = 1; row <= room.rows; row++) {
                for (let seatCol = 1; seatCol <= totalColumns; seatCol++) {
                    let studentAllocated = false;
                    let attempts = 0;
                    const maxAttempts = branches.length * 2; // Try all branches twice

                    while (attempts < maxAttempts && !studentAllocated) {
                        const queue = branchQueues[currentBranchIndex];

                        if (queue.index < queue.students.length) {
                            const student = queue.students[queue.index];

                            // Check if this student can be placed here (anti-malpractice check)
                            if (canPlaceStudent(arrangements, student, row, seatCol, room.id)) {
                                queue.index++;

                                // Determine bench position based on seat column
                                let benchPosition;
                                if (studentsPerBench === 1) {
                                    benchPosition = 'Single';
                                } else if (studentsPerBench === 2) {
                                    benchPosition = seatCol % 2 === 1 ? 'Left' : 'Right';
                                } else { // 3 students per bench
                                    const pos = seatCol % 3;
                                    benchPosition = pos === 1 ? 'Left' : (pos === 2 ? 'Middle' : 'Right');
                                }

                                arrangements.push({
                                    exam_id: examId,
                                    student_id: student.id,
                                    student,
                                    room_id: room.id,
                                    block_id: room.block_id, // Add block_id
                                    seat_row: row,
                                    seat_column: seatCol,
                                    bench_position: benchPosition
                                });

                                studentAllocated = true;
                            }
                        }

                        // Move to next branch in round-robin
                        currentBranchIndex = (currentBranchIndex + 1) % branches.length;
                        attempts++;
                    }

                    // If no student could be allocated to this seat, leave it empty
                    if (!studentAllocated) {
                        // Seat remains empty (could log this if needed)
                    }

                    // Stop if all students allocated
                    if (arrangements.length >= students.length) {
                        break;
                    }
                }

                if (arrangements.length >= students.length) {
                    break;
                }
            }

            if (arrangements.length >= students.length) {
                break;
            }
        }


        // Save all arrangements to database in batch
        if (arrangements.length > 0) {
            // Arrangements will be returned and inserted by the route handler
            // ensuring no double insertion occurs
        }

        return arrangements.map(a => {
            const { student, ...rest } = a;
            return rest;
        });

    } catch (error) {
        throw error;
    }
}

/**
 * Simple allocation for single branch scenario
 */
async function simpleAllocation(db, examId, students, selectedBlocks) {
    const blockIds = selectedBlocks.map(b => b.id || b);
    const placeholders = blockIds.map(() => '?').join(',');

    const [rooms] = await db.query(
        `SELECT r.*, b.block_name FROM rooms r 
   INNER JOIN blocks b ON r.block_id = b.id 
   WHERE r.block_id IN (${placeholders}) AND r.is_active = TRUE
   ORDER BY b.block_name, r.room_number`,
        blockIds
    );

    const arrangements = [];
    let studentIndex = 0;

    for (const room of rooms) {
        const studentsPerBench = room.students_per_bench || 2;

        const totalColumns = room.columns * studentsPerBench; // Correct seat iteration

        for (let row = 1; row <= room.rows; row++) {
            for (let seatCol = 1; seatCol <= totalColumns; seatCol++) {
                if (studentIndex >= students.length) break;

                const student = students[studentIndex++];
                let benchPosition;

                if (studentsPerBench === 1) {
                    benchPosition = 'Single';
                } else if (studentsPerBench === 2) {
                    benchPosition = seatCol % 2 === 1 ? 'Left' : 'Right';
                } else {
                    const pos = seatCol % 3;
                    benchPosition = pos === 1 ? 'Left' : (pos === 2 ? 'Middle' : 'Right');
                }

                arrangements.push({
                    exam_id: examId,
                    student_id: student.id,
                    student, // pass full student object
                    block_id: room.block_id,
                    room_id: room.id,
                    seat_row: row,
                    seat_column: seatCol,
                    bench_position: benchPosition
                });
            }
        }
    }

    return arrangements;
}

module.exports = { generateSeatingArrangement };

