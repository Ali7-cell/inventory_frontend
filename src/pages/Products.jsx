import React, { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import { Plus, Search, Pill, FlaskConical, ClipboardList, Info, Edit, Trash2, Filter } from 'lucide-react';
import Modal from '../components/common/Modal';

const Products = () => {
    const { products, loading, addProduct, deleteProduct, refreshProducts } = useProducts();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterForm, setFilterForm] = useState('All');
    const [isModalOpen, setModalOpen] = useState(false);
    const [newProduct, setNewProduct] = useState({
        name: '',
        generic_name: '',
        dosage_form: '',
        strength: '',
        pack_size: '',
        base_unit: 'Tablet',
        units_per_pack: 1,
        low_stock_threshold: 10
    });

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.generic_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterForm === 'All' || p.dosage_form === filterForm;
        return matchesSearch && matchesFilter;
    });

    const headers = ['Medicine Detail', 'Formula Context', 'Formulation', 'Potency', 'Standard Pack', 'Management'];

    const renderRow = (item) => (
        <>
            <td style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'var(--bg-main)', padding: '0.6rem', borderRadius: '10px', color: 'var(--primary)' }}>
                        <Pill size={20} />
                    </div>
                    <div>
                        <div style={{ fontWeight: '800', fontSize: '1rem' }}>{item.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU: MED-{item.id}</div>
                    </div>
                </div>
            </td>
            <td style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FlaskConical size={14} color="var(--text-muted)" />
                    <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{item.generic_name}</span>
                </div>
            </td>
            <td style={{ padding: '1rem' }}>
                <span style={{
                    padding: '0.3rem 0.6rem',
                    background: 'var(--bg-main)',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.02em',
                    color: 'var(--primary)',
                    border: '1px solid var(--border-color)'
                }}>
                    {item.dosage_form}
                </span>
            </td>
            <td style={{ padding: '1rem', fontWeight: '700' }}>{item.strength}</td>
            <td style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ClipboardList size={14} color="var(--text-muted)" />
                        <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>{item.pack_size}</span>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.units_per_pack} {item.base_unit}s/Pk</span>
                </div>
            </td>
            <td style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button style={{ padding: '0.4rem', borderRadius: '6px', color: 'var(--text-muted)' }} title="Details">
                        <Info size={18} />
                    </button>
                    <button style={{ padding: '0.4rem', borderRadius: '6px', color: 'var(--primary)' }} title="Edit">
                        <Edit size={18} />
                    </button>
                    <button
                        onClick={() => { if (window.confirm('Delete this product?')) deleteProduct(item.id) }}
                        style={{ padding: '0.4rem', borderRadius: '6px', color: 'var(--danger)' }}
                        title="Delete"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </td>
        </>
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await addProduct(newProduct);
            setModalOpen(false);
            setNewProduct({
                name: '', generic_name: '', dosage_form: '', strength: '', pack_size: '',
                base_unit: 'Tablet', units_per_pack: 1, low_stock_threshold: 10
            });
            refreshProducts();
        } catch (error) {
            alert(error.message);
        }
    };

    const dosageForms = ['All', 'Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment'];

    return (
        <div className="products-page">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Medical Catalog</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage pharmaceutical products and formulations.</p>
                </div>
                <Button icon={Plus} onClick={() => setModalOpen(true)}>Add New Medicine</Button>
            </div>

            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search by brand or generic name..."
                        style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.8rem', borderRadius: '12px', border: '1px solid var(--border-color)', fontSize: '0.9rem', outline: 'none', transition: 'all 0.2s' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-card)', padding: '0.25rem 0.5rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                    <Filter size={16} color="var(--text-muted)" />
                    <select
                        value={filterForm}
                        onChange={(e) => setFilterForm(e.target.value)}
                        style={{ border: 'none', background: 'none', outline: 'none', fontSize: '0.85rem', fontWeight: '600', padding: '0.5rem' }}
                    >
                        {dosageForms.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                </div>
            </div>

            <Card className="glass" title={`Active Products (${filteredProducts.length})`}>
                <Table
                    headers={headers}
                    data={filteredProducts}
                    renderRow={renderRow}
                    loading={loading}
                />
            </Card>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                title="Register New Product"
                footer={<>
                    <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit}>Save Product</Button>
                </>}
            >
                <form id="productForm" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '700' }}>Brand Name</label>
                        <input
                            placeholder="e.g. Panadol"
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                            value={newProduct.name}
                            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '700' }}>Generic Reference</label>
                        <input
                            placeholder="e.g. Paracetamol"
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                            value={newProduct.generic_name}
                            onChange={(e) => setNewProduct({ ...newProduct, generic_name: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '700' }}>Dosage Form</label>
                            <select
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newProduct.dosage_form}
                                onChange={(e) => setNewProduct({ ...newProduct, dosage_form: e.target.value })}
                            >
                                <option value="">Select form...</option>
                                <option value="Tablet">Tablet</option>
                                <option value="Capsule">Capsule</option>
                                <option value="Syrup">Syrup</option>
                                <option value="Injection">Injection</option>
                                <option value="Ointment">Ointment</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '700' }}>Potency (Strength)</label>
                            <input
                                placeholder="e.g. 500mg"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newProduct.strength}
                                onChange={(e) => setNewProduct({ ...newProduct, strength: e.target.value })}
                            />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '700' }}>Pack Specification (Total Qty Text)</label>
                        <input
                            placeholder="e.g. 10x10 Tablets"
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                            value={newProduct.pack_size}
                            onChange={(e) => setNewProduct({ ...newProduct, pack_size: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '700' }}>Base Unit (Item)</label>
                            <input
                                placeholder="e.g. Tablet"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newProduct.base_unit}
                                onChange={(e) => setNewProduct({ ...newProduct, base_unit: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '700' }}>Units per Pack</label>
                            <input
                                type="number"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newProduct.units_per_pack}
                                onChange={(e) => setNewProduct({ ...newProduct, units_per_pack: parseInt(e.target.value) || 1 })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '700' }}>Low Stock Alert Level (Units)</label>
                            <input
                                type="number"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
                                value={newProduct.low_stock_threshold}
                                onChange={(e) => setNewProduct({ ...newProduct, low_stock_threshold: parseInt(e.target.value) || 10 })}
                                title="Low stock threshold alert (in base units)"
                            />
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Products;
