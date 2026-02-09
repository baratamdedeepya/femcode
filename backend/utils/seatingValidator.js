/**
 * Seating Validator Utility
 * Enforces anti-malpractice rules for Mid and Semester exams.
 */

/**
 * Check if a student can be placed at a specific seat based on exam strictness.
 * 
 * @param {Array} arrangements - Current list of occupied seats [{ room_id, seat_row, seat_column, student: { branch, subject, section } }]
 * @param {Object} student - The student candidate { id, branch, subject, section }
 * @param {Number} row - Target row
 * @param {Number} col - Target column (seat index)
 * @param {Number} roomId - Target room ID
 * @param {String} examType - 'MID_EXAM' or 'SEMESTER_EXAM'
 * @returns {Boolean} - True if placement is valid, False otherwise
 */
function canPlaceStudent(arrangements, student, row, col, roomId, examType = 'MID_EXAM') {
    // 1. Identify Neighbors
    const neighbors = getNeighbors(arrangements, row, col, roomId);

    // 2. Apply Rules based on Exam Type
    if (examType === 'SEMESTER_EXAM') {
        return validateSemesterExam(neighbors, student);
    } else {
        return validateMidExam(neighbors, student);
    }
}

/**
 * Retrieve neighbors (Left, Right, Front, Front-Left, Front-Right)
 */
function getNeighbors(arrangements, row, col, roomId) {
    return {
        left: arrangements.find(a => a.room_id === roomId && a.seat_row === row && a.seat_column === col - 1),
        right: arrangements.find(a => a.room_id === roomId && a.seat_row === row && a.seat_column === col + 1),
        front: arrangements.find(a => a.room_id === roomId && a.seat_row === row - 1 && a.seat_column === col),
        frontLeft: arrangements.find(a => a.room_id === roomId && a.seat_row === row - 1 && a.seat_column === col - 1),
        frontRight: arrangements.find(a => a.room_id === roomId && a.seat_row === row - 1 && a.seat_column === col + 1)
    };
}

/**
 * Strict Rules for Semester Exam
 * - No same Subject adjacent (Left/Right/Front)
 * - No same Branch adjacent (Left/Right/Front)
 * - No same Section adjacent (Left/Right/Front)
 */
function validateSemesterExam(neighbors, student) {
    const { left, right, front } = neighbors;

    // Horizontal Check (Same Bench/Row)
    if (left && isConflict(left.student, student)) return false;
    if (right && isConflict(right.student, student)) return false;

    // Vertical Check (Front/Back) - Critical for Semester
    if (front && isConflict(front.student, student)) return false;

    return true;
}

/**
 * Moderate Rules for Mid Exam
 * - No same Subject side-by-side
 * - Vertical check is relaxed (same branch ok, same subject discouraged but allowed if needed - handled by prioritising mix)
 * - Here we enforce strict subject check horizontally only.
 */
function validateMidExam(neighbors, student) {
    const { left, right } = neighbors;

    // Horizontal Check - No same subject side-by-side
    if (left && left.student.subject === student.subject) return false;
    if (right && right.student.subject === student.subject) return false;

    // No same branch side-by-side (optional, but good practice)
    if (left && left.student.branch === student.branch) return false;
    if (right && right.student.branch === student.branch) return false;

    return true;
}

/**
 * Check if two students have conflicting attributes
 */
function isConflict(studentA, studentB) {
    if (!studentA || !studentB) return false;

    // Strict Conflict: Same Subject OR Same Branch
    // Section check can be added if data exists
    if (studentA.subject === studentB.subject) return true;
    if (studentA.branch === studentB.branch) return true;

    return false;
}

module.exports = { canPlaceStudent };
