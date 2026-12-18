import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { orderAPI } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import toast from 'react-hot-toast';
import '../styles/Orders.css';

const STATUS_META = {
  PENDING: { label: 'Pending', icon: Clock, cls: 'status-pending', step: 0 },
  CONFIRMED: { label: 'Confirmed', icon: CheckCircle2, cls: 'status-confirmed', step: 1 },
  PROCESSING: { label: 'Processing', icon: Package, cls: 'status-processing', step: 2 },
  SHIPPED: { label: 'Shipped', icon: Truck, cls: 'status-shipped', step: 3 },
  DELIVERED: { label: 'Delivered', icon: CheckCircle2, cls: 'status-delivered', step: 4 },
  CANCELLED: { label: 'Cancelled', icon: XCircle, cls: 'status-cancelled', step: -1 },
  REFUNDED: { label: 'Refunded', icon: XCircle, cls: 'status-cancelled', step: -1 },
};

const TRACKING_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await orderAPI.getUserOrders();
        setOrders(res.data || []);
      } catch {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await orderAPI.cancelOrder(cancelTarget.id);
      setOrders((prev) =>
        prev.map((o) => (o.id === cancelTarget.id ? { ...o, status: 'CANCELLED' } : o))
      );
      toast.success('Order cancelled and stock restored');
      setCancelTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading your order history...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-box">
          <Package size={32} />
        </div>
        <h2>No orders yet</h2>
        <p>When you place an order, you can track its delivery status and details right here.</p>
        <Link to="/products" className="btn btn-primary btn-md">
          Start Shopping <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  return (
    <div className="orders-page container">
      <div className="orders-header">
        <div>
          <h1>My Orders</h1>
          <p>Track shipments, review order details, and manage recent purchases.</p>
        </div>
        <Link to="/products" className="btn btn-secondary btn-sm">
          Shop More
        </Link>
      </div>

      <div className="orders-list">
        {orders.map((order) => {
          const meta = STATUS_META[order.status] || STATUS_META.PENDING;
          const StatusIcon = meta.icon;
          const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';

          return (
            <article key={order.id} className="order-card">
              <div className="order-card-head">
                <div className="order-id-group">
                  <span className="order-number">{order.orderNumber}</span>
                  <span className="order-date">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <span className={`order-status-pill ${meta.cls}`}>
                  <StatusIcon size={14} /> {meta.label}
                </span>
              </div>

              {/* Visual Order Tracking Stepper */}
              {meta.step >= 0 && (
                <div className="order-tracker" aria-label="Order progress">
                  {TRACKING_STEPS.map((label, idx) => {
                    const stepIndex = idx + 1;
                    const reached = meta.step >= stepIndex;
                    return (
                      <div key={label} className={`tracker-step ${reached ? 'reached' : ''}`}>
                        <span className="tracker-dot" />
                        <span className="tracker-label">{label}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Items */}
              <div className="order-items-grid">
                {order.items?.map((item) => (
                  <div key={item.id} className="order-item-row">
                    <img
                      src={item.product?.imageUrl || FALLBACK_IMAGE}
                      alt={item.productName}
                      onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                    />
                    <div className="order-item-meta">
                      <p>{item.productName}</p>
                      <span>Qty: {item.quantity} &times; ${Number(item.price || 0).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="order-card-foot">
                <div className="order-shipping-summary">
                  <MapPin size={15} />
                  <span>
                    {[order.shippingName, order.shippingAddress, order.shippingCity, order.shippingState]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>

                <div className="order-foot-actions">
                  <div className="order-total-wrap">
                    <span>Order Total</span>
                    <strong>${Number(order.totalAmount || 0).toFixed(2)}</strong>
                  </div>
                  {canCancel && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm order-cancel-btn"
                      onClick={() => setCancelTarget(order)}
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Order?"
        message={`Are you sure you want to cancel order ${cancelTarget?.orderNumber}? Product stock will be restored automatically.`}
        confirmText="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
