import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { ArrowLeft, ShoppingCart, Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await axios.get(`${API}/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      toast.error('Product not found');
      navigate('/');
    }
  };

  const addToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    
    if (user.is_admin) {
      toast.error('Admins cannot add items to cart');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/cart/add`, 
        { product_id: id, quantity },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      toast.success(`Added ${quantity} ${product.unit} to cart!`);
      navigate('/cart');
    } catch (err) {
      toast.error('Failed to add to cart');
    }
  };

  if (!product) return <div className="loading-screen">Loading...</div>;

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand" data-testid="brand-logo">M-Paradise</Link>
        </div>
      </nav>

      <div className="container" style={{ padding: '4rem 2rem' }}>
        <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginBottom: '2rem' }} data-testid="back-btn">
          <ArrowLeft size={18} style={{ marginRight: '8px', display: 'inline' }} />
          Back to Products
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'start' }}>
          <div>
            <img 
              src={product.image} 
              alt={product.name} 
              style={{ width: '100%', borderRadius: '20px', boxShadow: '0 10px 40px rgba(139, 115, 85, 0.2)' }}
              data-testid="product-detail-image"
            />
          </div>

          <div>
            <h1 style={{ fontSize: '48px', marginBottom: '1rem', color: '#2c2416' }} data-testid="product-detail-name">
              {product.name}
            </h1>
            <div style={{ fontSize: '32px', fontWeight: '600', color: '#8b7355', marginBottom: '1.5rem' }} data-testid="product-detail-price">
              ₹{product.price}/{product.unit}
            </div>
            <div style={{ 
              display: 'inline-block', 
              padding: '8px 20px', 
              background: 'rgba(139, 115, 85, 0.1)', 
              borderRadius: '50px',
              marginBottom: '2rem',
              color: '#8b7355',
              fontWeight: '500'
            }} data-testid="product-category">
              {product.category}
            </div>
            <p style={{ fontSize: '18px', lineHeight: '1.8', color: '#5c4f3f', marginBottom: '2rem' }} data-testid="product-description">
              {product.description}
            </p>

            <div style={{ marginBottom: '2rem' }}>
              <div style={{ fontWeight: '500', marginBottom: '12px', color: '#2c2416' }}>Stock Available</div>
              <div style={{ fontSize: '18px', color: '#8b7355' }} data-testid="product-stock">{product.stock} {product.unit}</div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <div style={{ fontWeight: '500', marginBottom: '12px', color: '#2c2416' }}>Quantity ({product.unit})</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setQuantity(Math.max(0.5, quantity - 0.5))}
                  style={{ width: '50px', height: '50px', padding: '0', borderRadius: '12px' }}
                  data-testid="quantity-decrease"
                >
                  <Minus size={20} />
                </button>
                <div style={{ 
                  fontSize: '24px', 
                  fontWeight: '600', 
                  minWidth: '80px', 
                  textAlign: 'center',
                  padding: '12px',
                  background: 'rgba(139, 115, 85, 0.05)',
                  borderRadius: '12px'
                }} data-testid="quantity-value">
                  {quantity}
                </div>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 0.5))}
                  style={{ width: '50px', height: '50px', padding: '0', borderRadius: '12px' }}
                  data-testid="quantity-increase"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '18px', fontSize: '18px' }}
              onClick={addToCart}
              data-testid="add-to-cart-detail"
            >
              <ShoppingCart size={20} style={{ marginRight: '12px', display: 'inline' }} />
              Add to Cart - ₹{(product.price * quantity).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
