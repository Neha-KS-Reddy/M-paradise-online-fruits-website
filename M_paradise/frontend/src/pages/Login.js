import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/auth/login`, formData);
      login(res.data.token, res.data.user);
      toast.success('Login successful!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <Link to="/" className="navbar-brand" style={{ display: 'block', textAlign: 'center', marginBottom: '2rem' }} data-testid="brand-logo">
          M-Paradise
        </Link>
        <h1 className="auth-title" data-testid="login-title">User Login</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#8b7355' }} />
              <input
                type="email"
                className="input"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
                style={{ paddingLeft: '50px' }}
                data-testid="login-email-input"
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
                data-testid="login-password-input"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} data-testid="login-submit-btn">
            Login
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '1.5rem', color: '#5c4f3f' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#8b7355', fontWeight: '600', textDecoration: 'none' }} data-testid="register-link">
            Register
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
