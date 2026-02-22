import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Stock from './pages/Stock';
import Reports from './pages/Reports';
import POS from './pages/POS';
import Login from './pages/Login';
import Signup from './pages/Signup';

/**
 * Protected Route Wrapper
 */
const ProtectedRoute = () => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) return null; // Or a loading spinner

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

/**
 * Main Application Routing setup.
 */
function App() {
    return (
        <Router>
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<Layout><Outlet /></Layout>}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/products" element={<Products />} />
                        <Route path="/stock" element={<Stock />} />
                        <Route path="/pos" element={<POS />} />
                        <Route path="/reports" element={<Reports />} />
                    </Route>
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
