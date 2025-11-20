import { useNavigate } from 'react-router-dom';
import { isAuthenticated, isAdmin, removeToken, getCurrentUser } from '../../../utils/auth';
import './Header.css';

export default function Header() {
    const navigate = useNavigate();
    const authenticated = isAuthenticated();
    const admin = isAdmin();
    const user = getCurrentUser();

    const handleLogout = () => {
        removeToken();
        navigate('/login');
    };

    if (!authenticated) {
        return (
            <div className="Header">
                <div className="header-content">
                    <h1 className="logo" onClick={() => navigate('/login')}>🏖️ Vacations System</h1>
                    <nav>
                        <button onClick={() => navigate('/login')}>Login</button>
                        <button onClick={() => navigate('/register')}>Register</button>
                    </nav>
                </div>
            </div>
        );
    }

    return (
        <div className="Header">
            <div className="header-content">
                <h1 className="logo" onClick={() => navigate('/vacations')}>🏖️ Vacations System</h1>
                <nav>
                    {user && (
                        <span className="user-welcome">
                            Welcome, <strong>{user.username}</strong>
                        </span>
                    )}
                    <button onClick={() => navigate('/vacations')}>Vacations</button>
                    {admin && (
                        <>
                            <button onClick={() => navigate('/reports')}>Reports</button>
                            <button onClick={() => navigate('/admin/vacations')}>Manage Vacations</button>
                        </>
                    )}
                    <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </nav>
            </div>
        </div>
    );
}
