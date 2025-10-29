import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '../App';
import { ShoppingCart, User, LogOut, Search } from 'lucide-react';
import { toast } from 'sonner';

const Home = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  
  const categories = ['All', 'Tropical', 'Citrus', 'Berries', 'Stone Fruits', 'Exotic'];

  useEffect(() => {
    fetchProducts();
    if (user && !user.is_admin) {
      fetchCartCount();
    }
    seedData();
  }, [user]);

  const seedData = async () => {
    try {
      await axios.post(`${API}/seed`);
    } catch (err) {
      console.log('Seed error:', err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API}/products`);
      setProducts(res.data);
      setFilteredProducts(res.data);
    } catch (err) {
      toast.error('Failed to load products');
    }
  };

  const fetchCartCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCartCount(res.data.items.length);
    } catch (err) {
      console.log('Cart fetch error');
    }
  };

  useEffect(() => {
    let filtered = products;
    
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredProducts(filtered);
  }, [selectedCategory, searchQuery, products]);

  const addToCart = async (productId) => {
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
        { product_id: productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      toast.success('Added to cart!');
      fetchCartCount();
    } catch (err) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand" data-testid="brand-logo">M-Paradise</Link>
          <div className="navbar-menu">
            {user ? (
              user.is_admin ? (
                <>
                  <Link to="/admin" className="navbar-link" data-testid="admin-dashboard-link">Dashboard</Link>
                  <button onClick={logout} className="btn btn-secondary" data-testid="logout-btn">
                    <LogOut size={18} style={{ marginRight: '8px', display: 'inline' }} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/profile" className="navbar-link" data-testid="profile-link">
                    <User size={18} style={{ marginRight: '4px', display: 'inline' }} />
                    Profile
                  </Link>
                  <Link to="/cart" className="navbar-link cart-badge" data-testid="cart-link">
                    <ShoppingCart size={18} />
                    {cartCount > 0 && <span className="badge" data-testid="cart-count">{cartCount}</span>}
                  </Link>
                  <button onClick={logout} className="btn btn-secondary" data-testid="logout-btn">
                    <LogOut size={18} style={{ marginRight: '8px', display: 'inline' }} />
                    Logout
                  </button>
                </>
              )
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary" data-testid="user-login-btn">User Login</Link>
                <Link to="/admin-login" className="btn btn-primary" data-testid="admin-login-btn">Admin Login</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="container">
          <h1 data-testid="hero-title">Premium Fruits Delivered Fresh</h1>
          <p data-testid="hero-subtitle">Discover exotic and organic fruits handpicked for perfection</p>
        </div>
      </section>

      {/* Search */}
      <div className="container">
        <div style={{ maxWidth: '600px', margin: '2rem auto', position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#8b7355' }} />
          <input
            type="text"
            className="input"
            placeholder="Search fruits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '50px' }}
            data-testid="search-input"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="container">
        <div className="filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
              data-testid={`filter-${cat.toLowerCase().replace(' ', '-')}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products */}
      <div className="container">
        <div className="product-grid">
          {filteredProducts.map(product => (
            <div key={product.id} className="product-card" data-testid={`product-card-${product.id}`}>
              <img 
                src={product.image} 
                alt={product.name} 
                className="product-image"
                onClick={() => navigate(`/product/${product.id}`)}
                data-testid={`product-image-${product.id}`}
              />
              <div className="product-info">
                <h3 className="product-name" data-testid={`product-name-${product.id}`}>{product.name}</h3>
                <div className="product-price" data-testid={`product-price-${product.id}`}>₹{product.price}/{product.unit}</div>
                <p style={{ color: '#5c4f3f', fontSize: '14px', marginBottom: '16px' }}>
                  {product.description.substring(0, 80)}...
                </p>
                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%' }}
                  onClick={() => addToCart(product.id)}
                  data-testid={`add-to-cart-${product.id}`}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
        {filteredProducts.length === 0 && (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#8b7355' }} data-testid="no-products">
            <h2>No products found</h2>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer style={{ background: '#2c2416', color: 'white', padding: '3rem 0', marginTop: '5rem', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontFamily: 'Cormorant Garamond', marginBottom: '1rem', color: '#a88968' }}>M-Paradise</h2>
          <p style={{ color: '#b8a99a' }}>Premium fruits for a premium lifestyle</p>
          <p style={{ marginTop: '1rem', fontSize: '14px', color: '#9a8d7e' }}>© 2025 M-Paradise. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
