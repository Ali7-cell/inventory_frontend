import React, { useState } from 'react';
import { useStock } from '../hooks/useStock';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import { AlertCircle, ArrowRightLeft, TrendingDown, Plus, Package, MapPin, Calendar, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useBatches } from '../hooks/useBatches';
import Modal from '../components/common/Modal';

const KPICard = ({ title, value, icon: Icon, color, subtitle }) => (
    <Card className="kpi-card glass" style={{ borderLeft: `4px solid ${color}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '0.25rem' }}>{title}</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: '900', margin: 0 }}>{value}</h3>
                {subtitle && <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{subtitle}</p>}
            </div>
            <div style={{ background: `${color}15`, padding: '0.75rem', borderRadius: '12px' }}>
                <Icon size={24} color={color} />
            </div>
        </div>
    </Card>
);

const Stock = () => {
    const { stock, loading, refreshStock, adjustStock } = useStock();
    const { products } = useProducts();
    const { addBatch } = useBatches();
    const [isModalOpen, setModalOpen] = useState(false);
    const [isAdjustModalOpen, setAdjustModalOpen] = useState(false);
    const [newBatch, setNewBatch] = useState({
        product_id: '', batch_number: '', expiry_date: '', cost_price: '', selling_price: '', initial_quantity: ''
    });
    const [adjustment, setAdjustment] = useState({
        batch_id: '', movement_type: 'OUT', quantity: '', reason: 'correction', location: 'shop', notes: ''
    });

    const lowStockItems = stock.filter(s => s.quantity < (s.low_stock_threshold || 10));
    const outOfStockItems = stock.filter(s => s.quantity === 0);

    const headers = ['Batch Identity', 'Product Ref', 'Storage Location', 'Available Units', 'Expiry Status', 'Availability'];

    const renderRow = (item) => {
        const threshold = item.low_stock_threshold || 10;
        const isLow = item.quantity < threshold && item.quantity > 0;
        const isOut = item.quantity === 0;

        // Expiry calculation
        const expiryDate = new Date(item.expiry_date);
        const isExpired = expiryDate < new Date();
        const daysToExpiry = Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24));

        return (
            <>
                <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontFamily: 'monospace', fontWeight: '800', color: 'var(--primary)' }}>{item.batch_number}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>ID: #{item.id}</span>
                    </div>
                </td>
                <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '700', fontSize: '1rem' }}>{item.product_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.units_per_pack} {item.base_unit}s/Pk</div>
                </td>
                <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MapPin size={14} color="var(--text-muted)" />
                        <span style={{ textTransform: 'capitalize', fontWeight: '600' }}>{item.location}</span>
                    </div>
                </td>
                <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                        <span style={{
                            fontSize: '1.25rem',
                            fontWeight: '900',
                            color: isOut ? 'var(--danger)' : (isLow ? 'var(--warning)' : 'inherit')
                        }}>{item.quantity}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>{item.base_unit}s</span>
                    </div>
                </td>
                <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>
                            <Calendar size={14} color={isExpired ? 'var(--danger)' : 'inherit'} />
                            {expiryDate.toLocaleDateString()}
                        </div>
                        <span style={{
                            fontSize: '0.7rem',
                            fontWeight: '700',
                            color: isExpired ? 'var(--danger)' : (daysToExpiry < 90 ? 'var(--warning)' : 'var(--success)')
                        }}>
                            {isExpired ? 'EXPIRED' : `${daysToExpiry} days remaining`}
                        </span>
                    </div>
                </td>
                <td style={{ padding: '1rem' }}>
                    <span style={{
                        padding: '0.4rem 0.75rem',
                        borderRadius: '30px',
                        fontSize: '0.75rem',
                        fontWeight: '800',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        background: isOut ? 'rgba(239, 68, 68, 0.1)' : (isLow ? 'rgba(245, 158, 11, 0.1)' : 'rgba(34, 197, 94, 0.1)'),
                        color: isOut ? 'var(--danger)' : (isLow ? '#b45309' : 'var(--success)'),
                        border: `1px solid ${isOut ? 'rgba(239, 68, 68, 0.2)' : (isLow ? 'rgba(245, 158, 11, 0.2)' : 'rgba(34, 197, 94, 0.2)')}`
                    }}>
                        {isOut ? <AlertCircle size={14} /> : (isLow ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />)}
                        {isOut ? 'OUT OF STOCK' : (isLow ? 'LOW STOCK' : 'OPTIMAL')}
                    </span>
                </td>
            </>
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await addBatch(newBatch);
            setModalOpen(false);
            setNewBatch({ product_id: '', batch_number: '', expiry_date: '', cost_price: '', selling_price: '', initial_quantity: '' });
            refreshStock();
            alert('Batch registered successfully!');
        } catch (err) {
            alert(err.message);
        }
    };

    const handleAdjust = async (e) => {
        e.preventDefault();
        try {
            await adjustStock(adjustment);
            setAdjustModalOpen(false);
            setAdjustment({ batch_id: '', movement_type: 'OUT', quantity: '', reason: 'correction', location: 'shop', notes: '' });
            alert('Adjustment recorded!');
            refreshStock();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="stock-page">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Inventory Control</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Monitor shelf-life, availability, and storage locations.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <Button variant="outline" icon={Plus} onClick={() => setModalOpen(true)}>Register Batch</Button>
                    <Button variant="outline" icon={ArrowRightLeft} onClick={() => setAdjustModalOpen(true)}>Manual Adjust</Button>
                </div>
            </div>

            {lowStockItems.length > 0 && (
                <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '0.75rem 1rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#b45309' }}>
                    <AlertTriangle size={20} />
                    <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>Attention: {lowStockItems.length} items are running low on stock.</span>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <KPICard title="Low Stock Badges" value={lowStockItems.length} icon={TrendingDown} color="var(--danger)" subtitle="Items below threshold" />
                <KPICard title="In-Stock Units" value={stock.reduce((acc, curr) => acc + curr.quantity, 0)} icon={Package} color="var(--primary)" subtitle="Total available units" />
                <KPICard title="Tracked Batches" value={stock.length} icon={AlertCircle} color="var(--success)" subtitle="Currently in storage" />
            </div>

            <Card className="glass" title="Real-time Inventory Status">
                <Table
                    headers={headers}
                    data={stock}
                    renderRow={renderRow}
                    loading={loading}
                />
            </Card>

            {/* Register Batch Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                title="Register New Stock Batch"
                footer={<>
                    <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit}>Save Batch</Button>
                </>}
            >
                <form id="batchForm" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Select Product Catalog Reference</label>
                        <select
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                            value={newBatch.product_id}
                            onChange={(e) => setNewBatch({ ...newBatch, product_id: e.target.value })}
                        >
                            <option value="">Choose a product...</option>
                            {products.map(p => (
                                <option key={p.id} value={p.id}>{p.name} ({p.strength})</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Batch Identifier</label>
                            <input
                                placeholder="e.g. B-2024"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newBatch.batch_number}
                                onChange={(e) => setNewBatch({ ...newBatch, batch_number: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Expiry Date</label>
                            <input
                                type="date"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newBatch.expiry_date}
                                onChange={(e) => setNewBatch({ ...newBatch, expiry_date: e.target.value })}
                            />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Unit Cost</label>
                            <input
                                type="number"
                                placeholder="$"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newBatch.cost_price}
                                onChange={(e) => setNewBatch({ ...newBatch, cost_price: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Market Price</label>
                            <input
                                type="number"
                                placeholder="$"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newBatch.selling_price}
                                onChange={(e) => setNewBatch({ ...newBatch, selling_price: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Initial Units</label>
                            <input
                                type="number"
                                placeholder="Units"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newBatch.initial_quantity}
                                onChange={(e) => setNewBatch({ ...newBatch, initial_quantity: e.target.value })}
                            />
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Manual Adjustment Modal */}
            <Modal
                isOpen={isAdjustModalOpen}
                onClose={() => setAdjustModalOpen(false)}
                title="Manual Stock Correction"
                footer={<>
                    <Button variant="secondary" onClick={() => setAdjustModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleAdjust}>Save Adjustment</Button>
                </>}
            >
                <form id="adjustForm" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Select Batch to Adjust</label>
                        <select
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                            value={adjustment.batch_id}
                            onChange={(e) => setAdjustment({ ...adjustment, batch_id: e.target.value })}
                        >
                            <option value="">Choose a batch...</option>
                            {stock.map(s => (
                                <option key={s.batch_id} value={s.batch_id}>{s.product_name} - {s.batch_number} ({s.quantity} available)</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Action</label>
                            <select
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={adjustment.movement_type}
                                onChange={(e) => setAdjustment({ ...adjustment, movement_type: e.target.value })}
                            >
                                <option value="IN">Add (Stock Entry)</option>
                                <option value="OUT">Subtract (Stock Exit)</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Quantity (Units)</label>
                            <input
                                type="number"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={adjustment.quantity}
                                onChange={(e) => setAdjustment({ ...adjustment, quantity: parseInt(e.target.value) || '' })}
                            />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Reason</label>
                        <select
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                            value={adjustment.reason}
                            onChange={(e) => setAdjustment({ ...adjustment, reason: e.target.value })}
                        >
                            <option value="correction">Inventory Correction</option>
                            <option value="damage">Damaged Stock</option>
                            <option value="expiry">Expired Stock Removal</option>
                            <option value="return">Customer Return</option>
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: '600' }}>Internal Notes</label>
                        <textarea
                            placeholder="Reason for adjustment..."
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none', minHeight: '80px' }}
                            value={adjustment.notes}
                            onChange={(e) => setAdjustment({ ...adjustment, notes: e.target.value })}
                        />
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Stock;
