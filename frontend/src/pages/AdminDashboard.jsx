import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FolderTree,
  DollarSign,
  Truck,
  CheckCircle2,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Info,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { adminAPI, productAPI, categoryAPI } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import toast from 'react-hot-toast';
import '../styles/Admin.css';

const TABS = [
  { id: 'Overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'Products', label: 'Products', icon: Package },
  { id: 'Categories', label: 'Categories', icon: FolderTree },
  { id: 'Orders', label: 'Orders', icon: ShoppingCart },
  { id: 'Customers', label: 'Customers', icon: Users },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  price: '',
  discountPrice: '',
  stockQuantity: '10',
  brand: '',
  imageUrl: '',
  featured: false,
  active: true,
};

const EMPTY_CATEGORY = { name: '', description: '', imageUrl: '', active: true };

export default function AdminDashboard() {
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [productSearch, setProductSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Product modal
  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Category modal
  const [catModal, setCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState(EMPTY_CATEGORY);
  const [savingCat, setSavingCat] = useState(false);

  const fetchAllAdminData = async () => {
    try {
      const [statsRes, prodRes, catRes, ordersRes, usersRes] = await Promise.all([
        adminAPI.getDashboard(),
        productAPI.getAll(0, 100, 'id', 'desc'),
        categoryAPI.getAll(),
        adminAPI.getAllOrders(0, 50),
        adminAPI.getAllUsers(),
      ]);
      setStats(statsRes.data);
      setProducts(prodRes.data?.content || []);
      setCategories(catRes.data || []);
      setOrders(ordersRes.data?.content || []);
      setUsers(usersRes.data || []);
    } catch {
      toast.error('Failed to load admin dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await adminAPI.updateOrderStatus(orderId, status);
      toast.success(`Order updated to ${status}`);
      fetchAllAdminData();
    } catch {
      toast.error('Failed to update order status');
    }
  };

  // Product Handlers
  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm(EMPTY_PRODUCT);
    setProductModal(true);
  };

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name || '',
      description: p.description || '',
      price: p.price ?? '',
      discountPrice: p.discountPrice ?? '',
      stockQuantity: p.stockQuantity ?? 0,
      brand: p.brand || '',
      imageUrl: p.imageUrl || '',
      featured: Boolean(p.featured),
      active: p.active !== false,
    });
    setProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    const payload = {
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      price: Number(productForm.price),
      discountPrice: productForm.discountPrice !== '' ? Number(productForm.discountPrice) : null,
      stockQuantity: Number(productForm.stockQuantity),
      brand: productForm.brand.trim(),
      imageUrl: productForm.imageUrl.trim(),
      featured: Boolean(productForm.featured),
      active: Boolean(productForm.active),
    };

    try {
      if (editingProduct) {
        await adminAPI.updateProduct(editingProduct.id, payload);
        toast.success('Product updated');
      } else {
        await adminAPI.createProduct(payload);
        toast.success('Product created');
      }
      setProductModal(false);
      fetchAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeactivateProduct = async () => {
    if (!deleteTarget) return;
    try {
      await adminAPI.deleteProduct(deleteTarget.id);
      toast.success('Product deactivated');
      setDeleteTarget(null);
      fetchAllAdminData();
    } catch {
      toast.error('Failed to deactivate product');
    }
  };

  // Category Handlers
  const openAddCategory = () => {
    setEditingCat(null);
    setCatForm(EMPTY_CATEGORY);
    setCatModal(true);
  };

  const openEditCategory = (cat) => {
    setEditingCat(cat);
    setCatForm({
      name: cat.name || '',
      description: cat.description || '',
      imageUrl: cat.imageUrl || '',
      active: cat.active !== false,
    });
    setCatModal(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      if (editingCat) {
        await adminAPI.updateCategory(editingCat.id, catForm);
        toast.success('Category updated');
      } else {
        await adminAPI.createCategory(catForm);
        toast.success('Category created');
      }
      setCatModal(false);
      fetchAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSavingCat(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading admin workspace...</p>
      </div>
    );
  }

  const chartData = stats?.monthlySales
    ? Object.entries(stats.monthlySales).map(([month, total]) => ({
        name: MONTHS[parseInt(month, 10) - 1] || `M${month}`,
        sales: parseFloat(total),
      }))
    : [];

  const filteredProducts = products.filter((p) => {
    const q = productSearch.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      p.categoryName?.toLowerCase().includes(q)
    );
  });

  const filteredUsers = users.filter((u) => {
    const q = userSearch.toLowerCase();
    return (
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.fullName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-shell container">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-head">
          <span className="admin-badge">Admin Workspace</span>
          <h2>ShopSphere Control</h2>
        </div>

        <nav className="admin-nav">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={`admin-nav-btn ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <section className="admin-main">
        {tab === 'Overview' && (
          <div className="admin-section">
            <div className="admin-page-head">
              <div>
                <h1>Dashboard Overview</h1>
                <p>Live store metrics, revenue performance, and recent order activity.</p>
              </div>
            </div>

            <div className="kpi-grid">
              <div className="kpi-card">
                <span className="kpi-icon blue"><Package size={20} /></span>
                <div>
                  <span className="kpi-label">Total Products</span>
                  <strong className="kpi-val">{stats?.totalProducts ?? 0}</strong>
                </div>
              </div>
              <div className="kpi-card">
                <span className="kpi-icon navy"><ShoppingCart size={20} /></span>
                <div>
                  <span className="kpi-label">Total Orders</span>
                  <strong className="kpi-val">{stats?.totalOrders ?? 0}</strong>
                </div>
              </div>
              <div className="kpi-card">
                <span className="kpi-icon slate"><Users size={20} /></span>
                <div>
                  <span className="kpi-label">Total Customers</span>
                  <strong className="kpi-val">{stats?.totalUsers ?? 0}</strong>
                </div>
              </div>
              <div className="kpi-card">
                <span className="kpi-icon green"><DollarSign size={20} /></span>
                <div>
                  <span className="kpi-label">Total Revenue</span>
                  <strong className="kpi-val">${Number(stats?.totalRevenue || 0).toFixed(2)}</strong>
                </div>
              </div>
              <div className="kpi-card">
                <span className="kpi-icon amber"><Truck size={20} /></span>
                <div>
                  <span className="kpi-label">Pending Orders</span>
                  <strong className="kpi-val">{stats?.pendingOrders ?? 0}</strong>
                </div>
              </div>
              <div className="kpi-card">
                <span className="kpi-icon green"><CheckCircle2 size={20} /></span>
                <div>
                  <span className="kpi-label">Delivered Orders</span>
                  <strong className="kpi-val">{stats?.deliveredOrders ?? 0}</strong>
                </div>
              </div>
            </div>

            {/* Monthly Sales Chart */}
            <div className="admin-panel-card">
              <div className="panel-card-head">
                <h3>Monthly Sales ({new Date().getFullYear()})</h3>
                <span className="panel-sub">Based on non-cancelled orders</span>
              </div>
              {chartData.length > 0 ? (
                <div style={{ width: '100%', height: 290 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: '#101828',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '10px',
                          fontSize: '13px',
                        }}
                      />
                      <Bar dataKey="sales" fill="#2563EB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="panel-empty">No sales data recorded yet for the current year.</p>
              )}
            </div>

            {/* Recent Orders */}
            <div className="admin-panel-card">
              <div className="panel-card-head">
                <h3>Recent Orders</h3>
                <button type="button" className="view-all-link" onClick={() => setTab('Orders')}>
                  View All Orders
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="panel-empty">No orders placed yet.</p>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o.id}>
                          <td><strong>{o.orderNumber}</strong></td>
                          <td>{o.shippingName || o.user?.username || 'Customer'}</td>
                          <td><strong>${Number(o.totalAmount || 0).toFixed(2)}</strong></td>
                          <td>
                            <span className={`status-pill status-${o.status?.toLowerCase()}`}>
                              {o.status}
                            </span>
                          </td>
                          <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'Products' && (
          <div className="admin-section">
            <div className="admin-page-head">
              <div>
                <h1>Product Management</h1>
                <p>Create, edit, or deactivate products in the storefront catalog.</p>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={openAddProduct}>
                <Plus size={16} /> Add Product
              </button>
            </div>

            <div className="admin-toolbar">
              <div className="admin-search">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Search products by name, brand, or category..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-panel-card" style={{ padding: 0 }}>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Featured</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="table-product-cell">
                            <img src={p.imageUrl} alt="" />
                            <div>
                              <strong>{p.name}</strong>
                              <span>{p.brand}</span>
                            </div>
                          </div>
                        </td>
                        <td>{p.categoryName || 'Uncategorized'}</td>
                        <td>
                          <strong>${Number(p.discountPrice ?? p.price).toFixed(2)}</strong>
                          {p.discountPrice && (
                            <span className="table-sub-strike"> ${Number(p.price).toFixed(2)}</span>
                          )}
                        </td>
                        <td>
                          <span className={`stock-pill ${p.stockQuantity > 0 ? 'ok' : 'low'}`}>
                            {p.stockQuantity}
                          </span>
                        </td>
                        <td>{p.featured ? 'Yes' : 'No'}</td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="icon-action-btn"
                              onClick={() => openEditProduct(p)}
                              title="Edit product"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-action-btn danger"
                              onClick={() => setDeleteTarget(p)}
                              title="Deactivate product"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'Categories' && (
          <div className="admin-section">
            <div className="admin-page-head">
              <div>
                <h1>Category Management</h1>
                <p>Organize store departments and category descriptions.</p>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={openAddCategory}>
                <Plus size={16} /> Add Category
              </button>
            </div>

            <div className="admin-panel-card" style={{ padding: 0 }}>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c.id}>
                        <td>#{c.id}</td>
                        <td><strong>{c.name}</strong></td>
                        <td>{c.description || '—'}</td>
                        <td>
                          <span className={`status-pill ${c.active ? 'status-delivered' : 'status-cancelled'}`}>
                            {c.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="icon-action-btn"
                            onClick={() => openEditCategory(c)}
                            title="Edit category"
                          >
                            <Pencil size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'Orders' && (
          <div className="admin-section">
            <div className="admin-page-head">
              <div>
                <h1>Order Management</h1>
                <p>Review customer orders and update fulfillment statuses.</p>
              </div>
            </div>

            <div className="admin-panel-card" style={{ padding: 0 }}>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Recipient</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Update Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td><strong>{order.orderNumber}</strong></td>
                        <td>{order.shippingName || '—'}</td>
                        <td>{order.items?.length ?? 0}</td>
                        <td><strong>${Number(order.totalAmount || 0).toFixed(2)}</strong></td>
                        <td>
                          <span className={`status-pill status-${order.status?.toLowerCase()}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td>
                          <select
                            className="status-select"
                            value={order.status}
                            onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'Customers' && (
          <div className="admin-section">
            <div className="admin-page-head">
              <div>
                <h1>Customer Management</h1>
                <p>Registered accounts and assigned access roles.</p>
              </div>
            </div>

            <div className="admin-toolbar">
              <div className="admin-search">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Search customers by name, username, or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-panel-card" style={{ padding: 0 }}>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Roles</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td>#{u.id}</td>
                        <td><strong>{u.fullName || '—'}</strong></td>
                        <td>{u.username}</td>
                        <td>{u.email}</td>
                        <td>
                          <div className="roles-cell">
                            {u.roles?.map((r) => (
                              <span key={r.id || r.name} className="status-pill status-confirmed">
                                {r.name?.replace('ROLE_', '')}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Product Modal */}
      {productModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card modal-card-lg">
            <div className="modal-head">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" onClick={() => setProductModal(false)} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="admin-modal-form">
              <div className="field-group">
                <label>Product Name</label>
                <input
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="checkout-row-2">
                <div className="field-group">
                  <label>Brand</label>
                  <input
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.stockQuantity}
                    onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="checkout-row-2">
                <div className="field-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    required
                  />
                </div>
                <div className="field-group">
                  <label>Discount Price ($, optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={productForm.discountPrice}
                    onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                  />
                </div>
              </div>

              <div className="field-group">
                <label>Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                />
              </div>

              <div className="modal-checks">
                <label>
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                  />
                  Featured on Homepage
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={productForm.active}
                    onChange={(e) => setProductForm({ ...productForm, active: e.target.checked })}
                  />
                  Active in Store
                </label>
              </div>

              <div className="alert-banner alert-info">
                <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Note: Backend <code>Product.java</code> does not include a <code>setCategoryId</code> setter, so category assignment via API requires adding that setter on the backend.
                </span>
              </div>

              <div className="modal-foot">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setProductModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingProduct}>
                  {savingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {catModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-head">
              <h3>{editingCat ? 'Edit Category' : 'Add Category'}</h3>
              <button type="button" onClick={() => setCatModal(false)} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="admin-modal-form">
              <div className="field-group">
                <label>Category Name</label>
                <input
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="field-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label>Image URL (optional)</label>
                <input
                  type="url"
                  value={catForm.imageUrl}
                  onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })}
                />
              </div>
              <div className="modal-foot">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCatModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingCat}>
                  {savingCat ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Deactivate Product?"
        message={`"${deleteTarget?.name}" will be hidden from the storefront (soft delete) while preserving past order records.`}
        confirmText="Deactivate"
        onConfirm={handleDeactivateProduct}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
