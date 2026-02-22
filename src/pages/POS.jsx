import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
    Search, ShoppingCart, Trash2, Plus, Minus, Printer,
    Download, CheckCircle2, User, Package, AlertTriangle,
    X, CreditCard, Banknote, FileText, RefreshCw
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

/* ─── helpers ─────────────────────────────────────────────────── */
const formatCurrency = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 0 })}`;
const today = () => new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' });
const invoiceNo = () => `INV-${Date.now().toString().slice(-6)}`;

/* ─── styles ──────────────────────────────────────────────────── */
const S = {
    page: {
        display: 'grid',
        gridTemplateColumns: '1fr 400px',
        gap: 0,
        height: 'calc(100vh - var(--topbar-height))',
        overflow: 'hidden',
    },
    leftPanel: {
        display: 'flex',
        flexDirection: 'column',
        background: '#fff8f5',
        borderRight: '2px solid var(--border-color)',
        overflow: 'hidden',
    },
    leftHeader: {
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid var(--border-color)',
        background: '#fff',
    },
    catalogScroll: {
        flex: 1,
        overflowY: 'auto',
        padding: '1.25rem 1.5rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '1rem',
        alignContent: 'start',
    },
    rightPanel: {
        display: 'flex',
        flexDirection: 'column',
        background: '#fff',
        overflow: 'hidden',
    },
    rightHeader: {
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--primary)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
    },
    cartScroll: {
        flex: 1,
        overflowY: 'auto',
        padding: '0.75rem',
    },
};

/* ─── Medicine Card ───────────────────────────────────────────── */
const MedCard = ({ item, inCart, onAdd }) => {
    const isLow = item.quantity < (item.low_stock_threshold || 10) && item.quantity > 0;
    const isOut = item.quantity <= 0;
    return (
        <div
            onClick={() => !isOut && onAdd(item)}
            style={{
                background: inCart ? 'rgba(249,115,22,0.07)' : '#fff',
                border: `2px solid ${inCart ? 'var(--primary)' : isOut ? '#fecaca' : isLow ? '#fde68a' : '#e2e8f0'}`,
                borderRadius: '12px',
                padding: '0.9rem',
                cursor: isOut ? 'not-allowed' : 'pointer',
                opacity: isOut ? 0.55 : 1,
                transition: 'all 0.18s ease',
                position: 'relative',
                boxShadow: inCart ? '0 0 0 1px var(--primary)' : 'none',
            }}
            onMouseEnter={e => { if (!isOut) e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
        >
            {inCart && (
                <div style={{
                    position: 'absolute', top: '8px', right: '8px',
                    background: 'var(--primary)', color: '#fff',
                    borderRadius: '50%', width: '22px', height: '22px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: '800'
                }}>✓</div>
            )}
            <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#1e293b', marginBottom: '4px', lineHeight: 1.3 }}>
                {item.product_name}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Batch: {item.batch_number} · {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString('en-PK', { month: 'short', year: 'numeric' }) : 'N/A'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <div style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--primary)' }}>
                        {formatCurrency(item.selling_price)}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>per unit</div>
                </div>
                <div style={{
                    fontSize: '0.7rem', fontWeight: '700', padding: '2px 8px',
                    borderRadius: '20px', color: isOut ? '#991b1b' : isLow ? '#92400e' : '#166534',
                    background: isOut ? '#fee2e2' : isLow ? '#fef3c7' : '#dcfce7'
                }}>
                    {isOut ? 'Out of Stock' : isLow ? `⚠ ${item.quantity} left` : `${item.quantity} units`}
                </div>
            </div>
        </div>
    );
};

/* ─── Cart Item Row ───────────────────────────────────────────── */
const CartRow = ({ line, onQtyChange, onRemove }) => (
    <div style={{
        display: 'flex', flexDirection: 'column', gap: '4px',
        padding: '0.65rem 0.75rem', borderBottom: '1px solid #f1f5f9',
        background: '#fff'
    }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#1e293b', flex: 1, lineHeight: 1.3 }}>
                {line.product_name}
                <span style={{ display: 'block', fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: '500' }}>
                    {line.batch_number} · {formatCurrency(line.selling_price)}/unit
                </span>
            </span>
            <button onClick={() => onRemove(line.key)} style={{ color: '#ef4444', cursor: 'pointer', padding: '2px', borderRadius: '4px', lineHeight: 0 }}>
                <X size={14} />
            </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button onClick={() => onQtyChange(line.key, line.qty - 1)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '6px', width: '26px', height: '26px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Minus size={13} />
                </button>
                <input
                    type="number"
                    min={1}
                    max={line.maxQty}
                    value={line.qty}
                    onChange={e => onQtyChange(line.key, parseInt(e.target.value) || 1)}
                    style={{ width: '40px', textAlign: 'center', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '3px', fontSize: '0.82rem', fontWeight: '700' }}
                />
                <button onClick={() => onQtyChange(line.key, line.qty + 1)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '6px', width: '26px', height: '26px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={13} />
                </button>
            </div>
            <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '0.9rem' }}>
                {formatCurrency(line.qty * line.selling_price)}
            </span>
        </div>
    </div>
);

/* ─── Receipt Modal ───────────────────────────────────────────── */
const ReceiptModal = ({ sale, onClose }) => {
    const { user } = useAuth();
    const receiptRef = useRef(null);
    const [invNo] = useState(invoiceNo());

    const subtotal = sale.items.reduce((s, i) => s + (i.qty * i.selling_price), 0);
    const discAmt = (subtotal * (sale.discount / 100)).toFixed(2);
    const taxAmt = ((subtotal - discAmt) * 0.0).toFixed(2); // tax-free for pharmacy
    const total = (subtotal - discAmt).toFixed(2);

    const handlePrint = () => {
        const content = receiptRef.current?.innerHTML || '';
        const pw = window.open('', '_blank', 'width=420,height=700');
        pw.document.write(`<html><head><title>Invoice #${invNo}</title><style>
            * { box-sizing: border-box; }
            body { margin: 0; padding: 20px; font-family: 'Courier New', monospace; color: #000; font-size: 12px; }
            h1 { font-size: 16px; text-align: center; margin: 0 0 2px; }
            .center { text-align: center; }
            .right { text-align: right; }
            hr { border: none; border-top: 1px dashed #999; margin: 8px 0; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; padding: 4px 2px; border-bottom: 1px solid #ccc; font-size: 11px; }
            td { padding: 4px 2px; vertical-align: top; }
            .total-row td { font-weight: bold; font-size: 13px; }
            @media print { @page { margin: 0.5cm; size: 80mm auto; } }
        </style></head><body>${content}</body></html>`);
        pw.document.close();
        pw.focus();
        setTimeout(() => { pw.print(); pw.close(); }, 400);
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
            <div style={{ background: '#fff', borderRadius: '16px', maxWidth: '460px', width: '100%', maxHeight: '90vh', overflow: 'auto' }}>
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontWeight: '800', fontSize: '1.1rem' }}>✅ Sale Complete</h2>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>Invoice generated successfully</p>
                    </div>
                    <button onClick={onClose} style={{ cursor: 'pointer', color: '#64748b' }}><X size={22} /></button>
                </div>

                {/* Receipt */}
                <div ref={receiptRef} style={{ padding: '20px', fontFamily: 'Courier New, monospace', fontSize: '12px', color: '#000' }}>
                    <h1 style={{ textAlign: 'center', fontSize: '16px', fontWeight: '900', margin: '0 0 4px' }}>🏥 DreamsPOS Pharmacy</h1>
                    <p style={{ textAlign: 'center', margin: '0 0 2px', fontSize: '11px', color: '#555' }}>Medical Store Management System</p>
                    <hr style={{ border: 'none', borderTop: '1px dashed #999', margin: '8px 0' }} />
                    <div style={{ marginBottom: '6px' }}>
                        <div><strong>Invoice #:</strong> {invNo}</div>
                        <div><strong>Date:</strong> {today()}</div>
                        <div><strong>Cashier:</strong> {user?.username || 'Staff'}</div>
                        <div><strong>Patient/Customer:</strong> {sale.customer || 'Walk-in'}</div>
                        <div><strong>Payment:</strong> {sale.paymentMethod}</div>
                    </div>
                    <hr style={{ border: 'none', borderTop: '1px dashed #999', margin: '8px 0' }} />
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={{ textAlign: 'left', padding: '3px 2px', borderBottom: '1px solid #ccc', fontSize: '11px' }}>Medicine</th>
                                <th style={{ textAlign: 'center', padding: '3px 2px', borderBottom: '1px solid #ccc', fontSize: '11px' }}>Qty</th>
                                <th style={{ textAlign: 'right', padding: '3px 2px', borderBottom: '1px solid #ccc', fontSize: '11px' }}>Unit</th>
                                <th style={{ textAlign: 'right', padding: '3px 2px', borderBottom: '1px solid #ccc', fontSize: '11px' }}>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sale.items.map((it, i) => (
                                <tr key={i}>
                                    <td style={{ padding: '3px 2px', fontSize: '11px' }}>{it.product_name}</td>
                                    <td style={{ textAlign: 'center', padding: '3px 2px' }}>{it.qty}</td>
                                    <td style={{ textAlign: 'right', padding: '3px 2px' }}>Rs{Number(it.selling_price).toFixed(0)}</td>
                                    <td style={{ textAlign: 'right', padding: '3px 2px', fontWeight: '700' }}>Rs{(it.qty * it.selling_price).toFixed(0)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <hr style={{ border: 'none', borderTop: '1px dashed #999', margin: '8px 0' }} />
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <tbody>
                            <tr>
                                <td>Subtotal:</td>
                                <td style={{ textAlign: 'right' }}>Rs {Number(subtotal).toFixed(0)}</td>
                            </tr>
                            {sale.discount > 0 && (
                                <tr>
                                    <td>Discount ({sale.discount}%):</td>
                                    <td style={{ textAlign: 'right' }}>- Rs {Number(discAmt).toFixed(0)}</td>
                                </tr>
                            )}
                            <tr style={{ fontWeight: '900', fontSize: '14px' }}>
                                <td>TOTAL DUE:</td>
                                <td style={{ textAlign: 'right' }}>Rs {Number(total).toFixed(0)}</td>
                            </tr>
                        </tbody>
                    </table>
                    <hr style={{ border: 'none', borderTop: '1px dashed #999', margin: '8px 0' }} />
                    <p style={{ textAlign: 'center', fontSize: '11px', color: '#666', margin: '6px 0 0' }}>
                        Thank you for choosing DreamsPOS Pharmacy!<br />Get well soon • Please come again
                    </p>
                </div>

                {/* Buttons */}
                <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.75rem' }}>
                    <button
                        onClick={handlePrint}
                        style={{
                            flex: 1, padding: '0.75rem', borderRadius: '10px', fontWeight: '700',
                            background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', gap: '0.5rem', cursor: 'pointer', border: 'none', fontSize: '0.9rem'
                        }}
                    >
                        <Printer size={18} /> Print Receipt
                    </button>
                    <button
                        onClick={onClose}
                        style={{
                            flex: 1, padding: '0.75rem', borderRadius: '10px', fontWeight: '700',
                            background: '#f1f5f9', color: '#1e293b', border: 'none', cursor: 'pointer', fontSize: '0.9rem'
                        }}
                    >
                        New Sale
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ─── Main POS Component ──────────────────────────────────────── */
const POS = () => {
    const { user } = useAuth();
    const [stock, setStock] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [cart, setCart] = useState([]);          // [{key, batch_id, product_name, batch_number, selling_price, qty, maxQty}]
    const [customer, setCustomer] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [discount, setDiscount] = useState(0);
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [completedSale, setCompletedSale] = useState(null);
    const [error, setError] = useState('');

    const loadStock = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/stock');
            setStock(data);
        } catch {
            setError('Failed to load stock data. Please refresh.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadStock(); }, [loadStock]);

    /* filtered catalog */
    const catalog = useMemo(() => {
        const term = search.toLowerCase().trim();
        return stock.filter(s =>
            s.quantity > 0 &&
            (!term || s.product_name.toLowerCase().includes(term) || s.batch_number.toLowerCase().includes(term))
        );
    }, [stock, search]);

    /* cart helpers */
    const addToCart = (item) => {
        const key = `${item.batch_id}`;
        setCart(prev => {
            const existing = prev.find(c => c.key === key);
            if (existing) {
                // Just increase qty if already in cart
                return prev.map(c => c.key === key
                    ? { ...c, qty: Math.min(c.qty + 1, c.maxQty) }
                    : c
                );
            }
            return [...prev, {
                key,
                batch_id: item.batch_id,
                product_name: item.product_name,
                batch_number: item.batch_number,
                selling_price: item.selling_price,
                qty: 1,
                maxQty: item.quantity,
            }];
        });
    };

    const updateQty = (key, newQty) => {
        if (newQty <= 0) { removeFromCart(key); return; }
        setCart(prev => prev.map(c => c.key === key
            ? { ...c, qty: Math.min(newQty, c.maxQty) }
            : c
        ));
    };

    const removeFromCart = (key) => setCart(prev => prev.filter(c => c.key !== key));

    const subtotal = cart.reduce((s, c) => s + (c.qty * c.selling_price), 0);
    const discAmt = (subtotal * (Number(discount) / 100));
    const total = subtotal - discAmt;
    const cartInKeys = new Set(cart.map(c => c.key));

    const handleCheckout = async () => {
        if (cart.length === 0) { setError('Cart is empty!'); return; }
        setCheckoutLoading(true);
        setError('');
        try {
            const discountedTotal = total; // already calculated above
            const payload = {
                customer_name: customer || 'Walk-in',
                payment_method: paymentMethod,
                discount: Number(discount),
                total_amount: parseFloat(subtotal.toFixed(2)),
                net_amount: parseFloat(discountedTotal.toFixed(2)),
                items: cart.map(c => ({
                    batch_id: c.batch_id,
                    quantity: c.qty,
                    unit_price: c.selling_price,
                    subtotal: parseFloat((c.qty * c.selling_price).toFixed(2)),
                    sold_as: 'unit',
                }))
            };
            await api.post('/sales', payload);
            setCompletedSale({ items: cart, customer: customer || 'Walk-in', paymentMethod, discount: Number(discount) });
        } catch (err) {
            setError(err.response?.data?.error || 'Checkout failed. Please try again.');
        } finally {
            setCheckoutLoading(false);
        }
    };

    const handleNewSale = () => {
        setCart([]);
        setCustomer('');
        setDiscount(0);
        setPaymentMethod('Cash');
        setCompletedSale(null);
        setError('');
        loadStock();
    };

    return (
        <div style={S.page}>
            {/* ─── LEFT: Catalog ─────────────────── */}
            <div style={S.leftPanel}>
                {/* Header */}
                <div style={S.leftHeader}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e293b' }}>
                            💊 Medicine Catalog
                        </h2>
                        <button onClick={loadStock} style={{ cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', fontWeight: '600' }}>
                            <RefreshCw size={14} className={loading ? 'rotate' : ''} />
                            {loading ? 'Loading...' : 'Refresh'}
                        </button>
                    </div>
                    {/* Search bar */}
                    <div style={{ position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            placeholder="Search by medicine name or batch..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            style={{
                                width: '100%', padding: '0.65rem 1rem 0.65rem 2.4rem',
                                borderRadius: '10px', border: '2px solid var(--border-color)',
                                outline: 'none', fontSize: '0.875rem',
                                transition: 'border-color 0.2s',
                            }}
                            onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                            onBlur={e => e.target.style.borderColor = 'var(--border-color)'}
                        />
                    </div>
                    {error && (
                        <div style={{ marginTop: '0.5rem', padding: '0.5rem 0.75rem', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <AlertTriangle size={14} /> {error}
                        </div>
                    )}
                    <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {catalog.length} medicines available · <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{cart.length} in cart</span>
                    </div>
                </div>

                {/* Medicine Grid */}
                {loading ? (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        <RefreshCw size={24} className="rotate" />
                    </div>
                ) : catalog.length === 0 ? (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        <Package size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                        <p style={{ fontWeight: '600' }}>{search ? 'No medicines found' : 'No stock available'}</p>
                        <p style={{ fontSize: '0.8rem' }}>Add stock from the Stock page first</p>
                    </div>
                ) : (
                    <div style={S.catalogScroll}>
                        {catalog.map(item => (
                            <MedCard
                                key={item.id || item.batch_id}
                                item={item}
                                inCart={cartInKeys.has(`${item.batch_id}`)}
                                onAdd={addToCart}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* ─── RIGHT: Cart & Billing ─────────── */}
            <div style={S.rightPanel}>
                {/* Cart Header */}
                <div style={S.rightHeader}>
                    <div style={{ background: 'rgba(255,255,255,0.25)', borderRadius: '10px', padding: '8px', lineHeight: 0 }}>
                        <ShoppingCart size={22} />
                    </div>
                    <div>
                        <div style={{ fontWeight: '800', fontSize: '1rem' }}>Bill / Cart</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>{cart.length} item{cart.length !== 1 ? 's' : ''} added</div>
                    </div>
                    {cart.length > 0 && (
                        <button onClick={() => setCart([])} style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '8px', padding: '5px 10px', color: '#fff', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Trash2 size={13} /> Clear
                        </button>
                    )}
                </div>

                {/* Customer & Payment */}
                <div style={{ padding: '0.75rem', borderBottom: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ position: 'relative' }}>
                        <User size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            placeholder="Patient / Customer Name (optional)"
                            value={customer}
                            onChange={e => setCustomer(e.target.value)}
                            style={{
                                width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.1rem',
                                borderRadius: '8px', border: '1px solid var(--border-color)',
                                fontSize: '0.82rem', outline: 'none'
                            }}
                        />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <select
                            value={paymentMethod}
                            onChange={e => setPaymentMethod(e.target.value)}
                            style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.82rem', outline: 'none', background: '#fff' }}
                        >
                            <option value="Cash">💵 Cash</option>
                            <option value="Card">💳 Card</option>
                            <option value="Credit">📋 Credit</option>
                        </select>
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '0.78rem', fontWeight: '700' }}>%</span>
                            <input
                                type="number"
                                min={0} max={100}
                                placeholder="Discount %"
                                value={discount}
                                onChange={e => setDiscount(Math.min(100, Math.max(0, e.target.value)))}
                                style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 1.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.82rem', outline: 'none' }}
                            />
                        </div>
                    </div>
                </div>

                {/* Cart Items */}
                <div style={S.cartScroll}>
                    {cart.length === 0 ? (
                        <div style={{ padding: '3rem 1rem', textAlign: 'center', color: '#94a3b8' }}>
                            <ShoppingCart size={40} style={{ marginBottom: '1rem', opacity: 0.4 }} />
                            <p style={{ fontWeight: '700', fontSize: '0.9rem' }}>Cart is empty</p>
                            <p style={{ fontSize: '0.78rem' }}>Click on any medicine to add it</p>
                        </div>
                    ) : (
                        cart.map(line => (
                            <CartRow
                                key={line.key}
                                line={line}
                                onQtyChange={updateQty}
                                onRemove={removeFromCart}
                            />
                        ))
                    )}
                </div>

                {/* Totals & Checkout */}
                <div style={{ borderTop: '2px solid var(--border-color)', padding: '0.875rem' }}>
                    {/* Breakdown */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '0.75rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Subtotal</span>
                            <span style={{ fontWeight: '600', color: '#1e293b' }}>{formatCurrency(subtotal)}</span>
                        </div>
                        {discount > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16a34a' }}>
                                <span>Discount ({discount}%)</span>
                                <span style={{ fontWeight: '600' }}>- {formatCurrency(discAmt)}</span>
                            </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.4rem', borderTop: '2px solid var(--border-color)', fontSize: '1.05rem', fontWeight: '900', color: '#1e293b' }}>
                            <span>TOTAL</span>
                            <span style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>{formatCurrency(total)}</span>
                        </div>
                    </div>

                    {/* Checkout Button */}
                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || checkoutLoading}
                        style={{
                            width: '100%', padding: '0.875rem', borderRadius: '12px',
                            background: cart.length === 0 ? '#e2e8f0' : 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
                            color: cart.length === 0 ? '#94a3b8' : '#fff',
                            border: 'none', cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
                            fontWeight: '800', fontSize: '1rem',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                            transition: 'all 0.2s ease',
                            boxShadow: cart.length > 0 ? '0 4px 14px rgba(249,115,22,0.4)' : 'none'
                        }}
                    >
                        {checkoutLoading
                            ? <><RefreshCw size={18} className="rotate" /> Processing...</>
                            : <><CheckCircle2 size={18} /> Complete Sale · {formatCurrency(total)}</>
                        }
                    </button>
                </div>
            </div>

            {/* Receipt Modal */}
            {completedSale && <ReceiptModal sale={completedSale} onClose={handleNewSale} />}
        </div>
    );
};

export default POS;
