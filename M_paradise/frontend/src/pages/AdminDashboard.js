import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API } from '../App';
import { Package, ShoppingBag, Edit, Trash2, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Tropical',
    image: '',
    stock: '',
    unit: 'kg'
  });

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API}/products`);
      setProducts(res.data);
    } catch (err) {
      toast.error('Failed to load products');
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/orders/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (err) {
      toast.error('Failed to load orders');
    }
  };

  const openProductModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        image: product.image,
        stock: product.stock,
        unit: product.unit
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        price: '',
        category: 'Tropical',
        image: '',
        stock: '',
        unit: 'kg'
      });
    }
    setShowProductModal(true);
  };

  const closeProductModal = () => {
    setShowProductModal(false);
    setEditingProduct(null);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const data = {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock)
      };

      if (editingProduct) {
        await axios.put(`${API}/products/${editingProduct.id}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Product updated successfully');
      } else {
        await axios.post(`${API}/products`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Product created successfully');
      }
      
      fetchProducts();
      closeProductModal();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save product');
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/orders/${orderId}?status=${newStatus}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Order status updated');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to update order status');
    }
  };

  const deleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Order deleted successfully');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to delete order');
    }
  };

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand" data-testid="brand-logo">M-Paradise</Link>
          <div className="navbar-menu">
            <Link to="/" className="navbar-link" data-testid="home-link">View Site</Link>
          </div>
        </div>
      </nav>

      <div className="container" style={{ padding: '4rem 2rem' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '1rem', color: '#2c2416' }} data-testid="admin-dashboard-title">
          Admin Dashboard
        </h1>
        <p style={{ color: '#5c4f3f', marginBottom: '3rem', fontSize: '18px' }}>
          Manage products, orders, and inventory
        </p>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem', borderBottom: '2px solid rgba(139, 115, 85, 0.1)' }}>
          <button
            onClick={() => setActiveTab('products')}
            style={{
              padding: '12px 32px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'products' ? '3px solid #8b7355' : '3px solid transparent',
              color: activeTab === 'products' ? '#8b7355' : '#5c4f3f',
              fontWeight: '600',
              fontSize: '16px',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            data-testid="products-tab"
          >
            <Package size={18} style={{ marginRight: '8px', display: 'inline' }} />
            Products
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            style={{
              padding: '12px 32px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'orders' ? '3px solid #8b7355' : '3px solid transparent',
              color: activeTab === 'orders' ? '#8b7355' : '#5c4f3f',
              fontWeight: '600',
              fontSize: '16px',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            data-testid="orders-tab"
          >
            <ShoppingBag size={18} style={{ marginRight: '8px', display: 'inline' }} />
            Orders
          </button>
        </div>

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '32px', color: '#2c2416' }} data-testid="products-section-title">Products Management</h2>
              <button 
                onClick={() => openProductModal()} 
                className="btn btn-primary"
                data-testid="add-product-btn"
              >
                <Plus size={18} style={{ marginRight: '8px', display: 'inline' }} />
                Add Product
              </button>
            </div>

            <div className="card" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(139, 115, 85, 0.2)' }}>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#2c2416' }}>Image</th>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#2c2416' }}>Name</th>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#2c2416' }}>Category</th>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#2c2416' }}>Price</th>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#2c2416' }}>Stock</th>
                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#2c2416' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id} style={{ borderBottom: '1px solid rgba(139, 115, 85, 0.1)' }} data-testid={`product-row-${product.id}`}>
                      <td style={{ padding: '16px' }}>
                        <img src={product.image} alt={product.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }} />
                      </td>
                      <td style={{ padding: '16px', fontWeight: '500' }} data-testid={`product-name-${product.id}`}>{product.name}</td>
                      <td style={{ padding: '16px' }}>{product.category}</td>
                      <td style={{ padding: '16px', fontWeight: '600', color: '#8b7355' }} data-testid={`product-price-${product.id}`}>₹{product.price}</td>
                      <td style={{ padding: '16px' }} data-testid={`product-stock-${product.id}`}>{product.stock} {product.unit}</td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            onClick={() => openProductModal(product)}
                            style={{ 
                              padding: '8px 12px', 
                              background: '#8b7355', 
                              color: 'white', 
                              border: 'none', 
                              borderRadius: '8px', 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                            data-testid={`edit-product-${product.id}`}
                          >
                            <Edit size={16} />
                            Edit
                          </button>
                          <button 
                            onClick={() => deleteProduct(product.id)}
                            style={{ 
                              padding: '8px 12px', 
                              background: '#d45d5d', 
                              color: 'white', 
                              border: 'none', 
                              borderRadius: '8px', 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                            data-testid={`delete-product-${product.id}`}
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            <h2 style={{ fontSize: '32px', marginBottom: '2rem', color: '#2c2416' }} data-testid="orders-section-title">Orders Management</h2>
            
            {orders.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '4rem' }} data-testid="no-orders">
                <ShoppingBag size={64} style={{ margin: '0 auto 1rem', color: '#8b7355' }} />
                <h3 style={{ fontSize: '24px', color: '#8b7355' }}>No orders yet</h3>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {orders.map(order => (
                  <div key={order.id} className="card" data-testid={`order-card-${order.id}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1.5rem' }}>
                      <div>
                        <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Order ID</div>
                        <div style={{ fontSize: '16px', fontWeight: '600', fontFamily: 'monospace' }}>
                          {order.id.substring(0, 8).toUpperCase()}
                        </div>
                        <div style={{ marginTop: '8px', fontSize: '14px', color: '#5c4f3f' }}>
                          Customer: {order.user_email}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          style={{
                            padding: '8px 16px',
                            border: '2px solid rgba(139, 115, 85, 0.3)',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            background: 'white'
                          }}
                          data-testid={`order-status-select-${order.id}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          onClick={() => deleteOrder(order.id)}
                          style={{
                            padding: '8px 12px',
                            background: '#d45d5d',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          data-testid={`delete-order-${order.id}`}
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(139, 115, 85, 0.1)', paddingTop: '1rem', marginBottom: '1rem' }}>
                      <div style={{ fontWeight: '600', marginBottom: '8px' }}>Order Items:</div>
                      {order.items.map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                          <span>{item.product_name} × {item.quantity}</span>
                          <span>₹{item.subtotal.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', borderTop: '1px solid rgba(139, 115, 85, 0.1)', paddingTop: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Total Amount</div>
                        <div style={{ fontSize: '20px', fontWeight: '600', color: '#8b7355' }}>₹{order.total.toFixed(2)}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', color: '#5c4f3f', marginBottom: '4px' }}>Payment Method</div>
                        <div style={{ fontSize: '16px', fontWeight: '500' }}>{order.payment_method}</div>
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
                      <div style={{ fontSize: '14px', color: '#5c4f3f', marginTop: '8px' }}>Phone: {order.phone}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Modal */}
      <Dialog open={showProductModal} onOpenChange={setShowProductModal}>
        <DialogContent className="sm:max-w-[600px]" data-testid="product-modal">
          <DialogHeader>
            <DialogTitle style={{ fontSize: '24px', fontFamily: 'Cormorant Garamond' }}>
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleProductSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem 0' }}>
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input
                  type="text"
                  className="input"
                  value={productForm.name}
                  onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                  required
                  data-testid="product-name-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="input"
                  rows="3"
                  value={productForm.description}
                  onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                  required
                  data-testid="product-description-input"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    value={productForm.price}
                    onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                    required
                    data-testid="product-price-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="input"
                    value={productForm.category}
                    onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                    required
                    data-testid="product-category-input"
                  >
                    <option value="Tropical">Tropical</option>
                    <option value="Citrus">Citrus</option>
                    <option value="Berries">Berries</option>
                    <option value="Stone Fruits">Stone Fruits</option>
                    <option value="Exotic">Exotic</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Stock *</label>
                  <input
                    type="number"
                    className="input"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                    required
                    data-testid="product-stock-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Unit *</label>
                  <input
                    type="text"
                    className="input"
                    value={productForm.unit}
                    onChange={(e) => setProductForm({...productForm, unit: e.target.value})}
                    required
                    placeholder="kg, piece, dozen"
                    data-testid="product-unit-input"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Image URL *</label>
                <input
                  type="url"
                  className="input"
                  value={productForm.image}
                  onChange={(e) => setProductForm({...productForm, image: e.target.value})}
                  required
                  placeholder="https://..."
                  data-testid="product-image-input"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={closeProductModal}
                data-testid="cancel-product-btn"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="btn btn-primary"
                data-testid="save-product-btn"
              >
                {editingProduct ? 'Update Product' : 'Create Product'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
