import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { ArrowLeft, Trash2, Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], total: 0 });

  useEffect(() => {
    if (user && !user.is_admin) {
      fetchCart();
    }
  }, [user]);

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

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity <= 0) return;
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/cart/update`,
        { product_id: productId, quantity: newQuantity },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      fetchCart();
    } catch (err) {
      toast.error('Failed to update quantity');
    }
  };

  const removeItem = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/cart/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Item removed from cart');
      fetchCart();
    } catch (err) {
      toast.error('Failed to remove item');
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
        <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginBottom: '2rem' }} data-testid="back-to-products">
          <ArrowLeft size={18} style={{ marginRight: '8px', display: 'inline' }} />
          Continue Shopping
        </button>

        <h1 style={{ fontSize: '48px', marginBottom: '3rem', color: '#2c2416' }} data-testid="cart-title">Shopping Cart</h1>

        {cart.items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem' }} data-testid="empty-cart">
            <h2 style={{ color: '#8b7355', marginBottom: '1rem' }}>Your cart is empty</h2>
            <p style={{ color: '#5c4f3f', marginBottom: '2rem' }}>Add some delicious fruits to get started!</p>
            <Link to="/" className="btn btn-primary" data-testid="shop-now-btn">Shop Now</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            <div>
              {cart.items.map((item) => (
                <div key={item.product_id} className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1.5rem' }} data-testid={`cart-item-${item.product_id}`}>
                  <img 
                    src={item.product.image} 
                    alt={item.product.name}
                    style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '12px' }}
                    data-testid={`cart-item-image-${item.product_id}`}
                  />
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '24px', marginBottom: '8px', color: '#2c2416' }} data-testid={`cart-item-name-${item.product_id}`}>
                      {item.product.name}
                    </h3>
                    <div style={{ fontSize: '18px', color: '#8b7355', marginBottom: '1rem' }} data-testid={`cart-item-price-${item.product_id}`}>
                      ₹{item.product.price}/{item.product.unit}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <button 
                        className="btn btn-secondary" 
                        onClick={() => updateQuantity(item.product_id, item.quantity - 0.5)}
                        style={{ width: '40px', height: '40px', padding: '0', borderRadius: '8px' }}
                        data-testid={`decrease-qty-${item.product_id}`}
                      >
                        <Minus size={18} />
                      </button>
                      <span style={{ fontSize: '18px', fontWeight: '600', minWidth: '60px', textAlign: 'center' }} data-testid={`cart-item-qty-${item.product_id}`}>
                        {item.quantity} {item.product.unit}
                      </span>
                      <button 
                        className="btn btn-secondary" 
                        onClick={() => updateQuantity(item.product_id, item.quantity + 0.5)}
                        style={{ width: '40px', height: '40px', padding: '0', borderRadius: '8px' }}
                        data-testid={`increase-qty-${item.product_id}`}
                      >
                        <Plus size={18} />
                      </button>
                      <button 
                        onClick={() => removeItem(item.product_id)}
                        style={{ 
                          marginLeft: 'auto', 
                          background: 'transparent', 
                          border: 'none', 
                          color: '#d45d5d', 
                          cursor: 'pointer',
                          padding: '8px'
                        }}
                        data-testid={`remove-item-${item.product_id}`}
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '24px', fontWeight: '600', color: '#2c2416' }} data-testid={`cart-item-subtotal-${item.product_id}`}>
                      ₹{item.subtotal.toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="card" style={{ position: 'sticky', top: '100px' }}>
                <h2 style={{ fontSize: '28px', marginBottom: '1.5rem', color: '#2c2416' }} data-testid="order-summary">Order Summary</h2>
                <div style={{ borderTop: '1px solid rgba(139, 115, 85, 0.2)', paddingTop: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '16px' }}>
                    <span>Subtotal</span>
                    <span data-testid="cart-subtotal">₹{cart.total.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '16px' }}>
                    <span>Delivery</span>
                    <span style={{ color: '#4a9d5f' }} data-testid="delivery-fee">FREE</span>
                  </div>
                </div>
                <div style={{ 
                  borderTop: '2px solid rgba(139, 115, 85, 0.3)', 
                  paddingTop: '1rem', 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  fontSize: '24px',
                  fontWeight: '600',
                  marginBottom: '1.5rem'
                }}>
                  <span>Total</span>
                  <span style={{ color: '#8b7355' }} data-testid="cart-total">₹{cart.total.toFixed(2)}</span>
                </div>
                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '16px', fontSize: '16px' }}
                  onClick={() => navigate('/checkout')}
                  data-testid="proceed-checkout-btn"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
