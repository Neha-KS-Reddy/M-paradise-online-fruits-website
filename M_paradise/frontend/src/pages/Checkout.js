import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { ArrowLeft, CreditCard, Smartphone } from 'lucide-react';
import { toast } from 'sonner';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [formData, setFormData] = useState({
    payment_method: 'COD',
    upi_number: '',
    delivery_address: '',
    phone: user?.phone || ''
  });

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCart(res.data);
    } catch (err) {
      toast.error('Failed to load cart');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (cart.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const orderData = {
        items: cart.items.map(item => ({
          product_id: item.product_id,
          product_name: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
          subtotal: item.subtotal
        })),
        total: cart.total,
        ...formData
      };

      await axios.post(`${API}/orders`, orderData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Order placed successfully!');
      navigate('/profile');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to place order');
    }
  };

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand" data-testid="brand-logo">M-Paradise</Link>
        </div>
      </nav>

      <div className="container" style={{ padding: '4rem 2rem' }}>
        <button onClick={() => navigate('/cart')} className="btn btn-secondary" style={{ marginBottom: '2rem' }} data-testid="back-to-cart">
          <ArrowLeft size={18} style={{ marginRight: '8px', display: 'inline' }} />
          Back to Cart
        </button>

        <h1 style={{ fontSize: '48px', marginBottom: '3rem', color: '#2c2416' }} data-testid="checkout-title">Checkout</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div className="card" style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '28px', marginBottom: '1.5rem', color: '#2c2416' }}>Delivery Information</h2>
              <div className="form-group">
                <label className="form-label">Delivery Address *</label>
                <textarea
                  className="input"
                  rows="4"
                  placeholder="Enter your complete delivery address"
                  value={formData.delivery_address}
                  onChange={(e) => setFormData({...formData, delivery_address: e.target.value})}
                  required
                  data-testid="delivery-address-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input
                  type="tel"
                  className="input"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  required
                  data-testid="phone-input"
                />
              </div>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '28px', marginBottom: '1.5rem', color: '#2c2416' }}>Payment Method</h2>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  padding: '1.5rem', 
                  border: formData.payment_method === 'COD' ? '2px solid #8b7355' : '2px solid rgba(139, 115, 85, 0.2)',
                  borderRadius: '12px',
                  marginBottom: '1rem',
                  cursor: 'pointer',
                  background: formData.payment_method === 'COD' ? 'rgba(139, 115, 85, 0.05)' : 'white'
                }} data-testid="cod-option">
                  <input
                    type="radio"
                    name="payment_method"
                    value="COD"
                    checked={formData.payment_method === 'COD'}
                    onChange={(e) => setFormData({...formData, payment_method: e.target.value})}
                    style={{ marginRight: '12px' }}
                  />
                  <CreditCard size={24} style={{ marginRight: '12px', color: '#8b7355' }} />
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '16px', color: '#2c2416' }}>Cash on Delivery</div>
                    <div style={{ fontSize: '14px', color: '#5c4f3f' }}>Pay when you receive</div>
                  </div>
                </label>

                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  padding: '1.5rem', 
                  border: formData.payment_method === 'UPI' ? '2px solid #8b7355' : '2px solid rgba(139, 115, 85, 0.2)',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  background: formData.payment_method === 'UPI' ? 'rgba(139, 115, 85, 0.05)' : 'white'
                }} data-testid="upi-option">
                  <input
                    type="radio"
                    name="payment_method"
                    value="UPI"
                    checked={formData.payment_method === 'UPI'}
                    onChange={(e) => setFormData({...formData, payment_method: e.target.value})}
                    style={{ marginRight: '12px' }}
                  />
                  <Smartphone size={24} style={{ marginRight: '12px', color: '#8b7355' }} />
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '16px', color: '#2c2416' }}>UPI Payment</div>
                    <div style={{ fontSize: '14px', color: '#5c4f3f' }}>Pay via UPI apps</div>
                  </div>
                </label>
              </div>

              {formData.payment_method === 'UPI' && (
                <div className="form-group">
                  <label className="form-label">UPI Number *</label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="91+ 9008573453"
                    value={formData.upi_number}
                    onChange={(e) => setFormData({...formData, upi_number: e.target.value})}
                    required={formData.payment_method === 'UPI'}
                    data-testid="upi-number-input"
                  />
                </div>
              )}
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '2rem', padding: '18px', fontSize: '18px' }}
              data-testid="place-order-btn"
            >
              Place Order - ₹{cart.total.toFixed(2)}
            </button>
          </form>

          <div>
            <div className="card" style={{ position: 'sticky', top: '100px' }}>
              <h2 style={{ fontSize: '24px', marginBottom: '1.5rem', color: '#2c2416' }} data-testid="order-summary">Order Summary</h2>
              <div style={{ marginBottom: '1.5rem' }}>
                {cart.items.map(item => (
                  <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '14px' }}>
                    <span>{item.product.name} × {item.quantity}</span>
                    <span>₹{item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid rgba(139, 115, 85, 0.2)', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span>Subtotal</span>
                  <span data-testid="checkout-subtotal">₹{cart.total.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span>Delivery</span>
                  <span style={{ color: '#4a9d5f' }} data-testid="checkout-delivery">FREE</span>
                </div>
                <div style={{ 
                  borderTop: '2px solid rgba(139, 115, 85, 0.3)', 
                  paddingTop: '12px',
                  display: 'flex', 
                  justifyContent: 'space-between',
                  fontSize: '20px',
                  fontWeight: '600'
                }}>
                  <span>Total</span>
                  <span style={{ color: '#8b7355' }} data-testid="checkout-total">₹{cart.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
