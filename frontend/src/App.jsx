import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import StudentLookup from './pages/StudentLookup';
import Dashboard from './pages/admin/Dashboard';
import BlockManagement from './pages/admin/BlockManagement';
import RoomManagement from './pages/admin/RoomManagement';
import StudentManagement from './pages/admin/StudentManagement';
import ExamManagement from './pages/admin/ExamManagement';
import SeatingGeneration from './pages/admin/SeatingGeneration';
import SeatingView from './pages/admin/SeatingView';

function App() {
    const [isAuthenticated, setIsAuthenticated] = React.useState(
        localStorage.getItem('isAdminLoggedIn') === 'true'
    );

    const handleLogin = () => {
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('isAdminLoggedIn');
        setIsAuthenticated(false);
    };

    // Protected Route wrapper
    const ProtectedRoute = ({ children }) => {
        return isAuthenticated ? children : <Navigate to="/login" />;
    };

    return (
        <Router>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
                <Route path="/student-lookup" element={<StudentLookup />} />

                <Route path="/admin/dashboard" element={
                    <ProtectedRoute>
                        <Dashboard onLogout={handleLogout} />
                    </ProtectedRoute>
                } />
                <Route path="/admin/blocks" element={
                    <ProtectedRoute>
                        <BlockManagement onLogout={handleLogout} />
                    </ProtectedRoute>
                } />
                <Route path="/admin/rooms" element={
                    <ProtectedRoute>
                        <RoomManagement onLogout={handleLogout} />
                    </ProtectedRoute>
                } />
                <Route path="/admin/students" element={
                    <ProtectedRoute>
                        <StudentManagement onLogout={handleLogout} />
                    </ProtectedRoute>
                } />
                <Route path="/admin/exams" element={
                    <ProtectedRoute>
                        <ExamManagement onLogout={handleLogout} />
                    </ProtectedRoute>
                } />
                <Route path="/admin/seating-generation" element={
                    <ProtectedRoute>
                        <SeatingGeneration onLogout={handleLogout} />
                    </ProtectedRoute>
                } />
                <Route path="/admin/seating-view" element={
                    <ProtectedRoute>
                        <SeatingView onLogout={handleLogout} />
                    </ProtectedRoute>
                } />
            </Routes>
        </Router>
    );
}

export default App;
