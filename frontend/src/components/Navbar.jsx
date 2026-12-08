import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="navbar">
      <strong>Evaluation System</strong>
      {user && (
        <div>
          {user.name} ({user.role}){' '}
          <button className="secondary" onClick={() => { logout(); navigate('/login'); }}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
}