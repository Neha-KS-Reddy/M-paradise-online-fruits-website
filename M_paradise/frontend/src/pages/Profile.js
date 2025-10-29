import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { Package, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (err) {
      toast.error('Failed to load orders');
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock size={20} color="#f59e0b" />;
      case 'delivered': return <CheckCircle size={20} color="#4a9d5f" />;
      case 'cancelled': return <XCircle size={20} color="#d45d5d" />;
      default: return <Package size={20} color="#8b7355" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return '#f59e0b';
      case 'processing': return '#3b82f6';
      case 'shipped': return '#8b7355';
      case 'delivered': return '#4a9d5f';
      case 'cancelled': return '#d45d5d';
      default: return '#8b7355';
    }
  };

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand" data-testid="brand-logo">M-Paradise</Link>
          <div className="navbar-menu">
            <Link to="/" className="navbar-link" data-testid="home-link">Home</Link>
            <Link to="/cart" className="navbar-link" data-testid="cart-link">Cart</Link>
          </div>
        </div>
      </nav>

      <div className="container" style={{ padding: '4rem 2rem' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '1rem', color: '#2c2416' }} data-testid="profile-title">My Profile</h1>
        
        <div className="card" style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '1rem', color: '#2c2416' }}>Account Information</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Name</div>
              <div style={{ fontSize: '16px', fontWeight: '500' }} data-testid="profile-name">{user?.name}</div>
            </div>
            <div>
              <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Email</div>
              <div style={{ fontSize: '16px', fontWeight: '500' }} data-testid="profile-email">{user?.email}</div>
            </div>
            {user?.phone && (
              <div>
                <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Phone</div>
                <div style={{ fontSize: '16px', fontWeight: '500' }} data-testid="profile-phone">{user.phone}</div>
              </div>
            )}
          </div>
        </div>

        <h2 style={{ fontSize: '36px', marginBottom: '2rem', color: '#2c2416' }} data-testid="order-history-title">Order History</h2>
        
        {orders.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem' }} data-testid="no-orders">
            <Package size={64} style={{ margin: '0 auto 1rem', color: '#8b7355' }} />
            <h3 style={{ fontSize: '24px', marginBottom: '1rem', color: '#8b7355' }}>No orders yet</h3>
            <p style={{ color: '#5c4f3f', marginBottom: '2rem' }}>Start shopping to see your orders here!</p>
            <Link to="/" className="btn btn-primary" data-testid="start-shopping-btn">Start Shopping</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {orders.map(order => (
              <div key={order.id} className="card" data-testid={`order-${order.id}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1.5rem' }}>
                  <div>
                    <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Order ID</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', fontFamily: 'monospace' }} data-testid={`order-id-${order.id}`}>
                      {order.id.substring(0, 8).toUpperCase()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {getStatusIcon(order.status)}
                    <span style={{ 
                      fontSize: '14px', 
                      fontWeight: '600', 
                      color: getStatusColor(order.status),
                      textTransform: 'capitalize'
                    }} data-testid={`order-status-${order.id}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(139, 115, 85, 0.1)', paddingTop: '1rem', marginBottom: '1rem' }}>
                  {order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>{item.product_name} × {item.quantity}</span>
                      <span>₹{item.subtotal.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', borderTop: '1px solid rgba(139, 115, 85, 0.1)', paddingTop: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Total Amount</div>
                    <div style={{ fontSize: '20px', fontWeight: '600', color: '#8b7355' }} data-testid={`order-total-${order.id}`}>
                      ₹{order.total.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Payment Method</div>
                    <div style={{ fontSize: '16px', fontWeight: '500' }} data-testid={`order-payment-${order.id}`}>{order.payment_method}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Order Date</div>
                    <div style={{ fontSize: '16px', fontWeight: '500' }}>
                      {new Date(order.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(139, 115, 85, 0.1)', paddingTop: '1rem' }}>
                  <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Delivery Address</div>
                  <div style={{ fontSize: '16px' }}>{order.delivery_address}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
