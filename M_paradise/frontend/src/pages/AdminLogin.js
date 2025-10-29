import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { User, Lock } from 'lucide-react';
import { toast } from 'sonner';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/auth/admin-login`, formData);
      login(res.data.token, res.data.user);
      toast.success('Admin login successful!');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid admin credentials');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <Link to="/" className="navbar-brand" style={{ display: 'block', textAlign: 'center', marginBottom: '2rem' }} data-testid="brand-logo">
          M-Paradise
        </Link>
        <h1 className="auth-title" data-testid="admin-login-title">Admin Login</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#8b7355' }} />
              <input
                type="text"
                className="input"
                placeholder="adminNeha"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                required
                style={{ paddingLeft: '50px' }}
                data-testid="admin-username-input"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#8b7355' }} />
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
                style={{ paddingLeft: '50px' }}
                data-testid="admin-password-input"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} data-testid="admin-login-submit-btn">
            Login as Admin
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '1.5rem', color: '#5c4f3f' }}>
          <Link to="/login" style={{ color: '#8b7355', fontWeight: '600', textDecoration: 'none' }} data-testid="user-login-link">
            User Login Instead
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
