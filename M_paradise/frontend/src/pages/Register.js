import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Mail, Lock, User, Phone } from 'lucide-react';
import { toast } from 'sonner';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/auth/register`, formData);
      login(res.data.token, res.data.user);
      toast.success('Registration successful!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <Link to="/" className="navbar-brand" style={{ display: 'block', textAlign: 'center', marginBottom: '2rem' }} data-testid="brand-logo">
          M-Paradise
        </Link>
        <h1 className="auth-title" data-testid="register-title">Create Account</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#8b7355' }} />
              <input
                type="text"
                className="input"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
                style={{ paddingLeft: '50px' }}
                data-testid="register-name-input"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#8b7355' }} />
              <input
                type="email"
                className="input"
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
                style={{ paddingLeft: '50px' }}
                data-testid="register-email-input"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Phone (Optional)</label>
            <div style={{ position: 'relative' }}>
              <Phone size={18} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#8b7355' }} />
              <input
                type="tel"
                className="input"
                placeholder="9876543210"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                style={{ paddingLeft: '50px' }}
                data-testid="register-phone-input"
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
                data-testid="register-password-input"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} data-testid="register-submit-btn">
            Register
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '1.5rem', color: '#5c4f3f' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#8b7355', fontWeight: '600', textDecoration: 'none' }} data-testid="login-link">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
