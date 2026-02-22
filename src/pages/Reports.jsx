import React, { useState, useEffect } from 'react';
import { Download, Calendar, TrendingUp, Package, DollarSign, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

const Reports = () => {
    const [stats, setStats] = useState({
        totalProducts: 0,
        lowStockItems: 0,
        inventoryValue: 0,
        totalRevenue: 0
    });
    const [salesTrend, setSalesTrend] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [dailySales, setDailySales] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const [statsRes, trendRes, topRes, dailyRes] = await Promise.all([
                api.get('/analytics/dashboard-stats'),
                api.get('/analytics/sales-trend'),
                api.get('/analytics/top-products'),
                api.get('/analytics/daily-sales')
            ]);

            setStats(statsRes.data);
            setSalesTrend(trendRes.data);
            setTopProducts(topRes.data);
            setDailySales(dailyRes.data);
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleExportPDF = () => {
        const printWindow = window.open('', '_blank');
        const topProductsRows = topProducts.map((p, i) =>
            `<tr><td>${i + 1}</td><td>${p.name}</td><td>${p.total_sold}</td></tr>`
        ).join('');
        const dailySalesRows = dailySales.map(d =>
            `<tr><td>${d.day}</td><td>Rs${Number(d.revenue).toLocaleString()}</td></tr>`
        ).join('');
        const monthlyRows = salesTrend.map(t =>
            `<tr><td>${t.month}</td><td>Rs${Number(t.revenue).toLocaleString()}</td></tr>`
        ).join('');

        printWindow.document.write(`
            <html>
            <head>
                <title>Business Analytics Report - ${new Date().toLocaleDateString()}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 30px; color: #1a1a2e; }
                    h1 { font-size: 1.8rem; color: #4f46e5; margin-bottom: 4px; }
                    .subtitle { color: #6b7280; margin-bottom: 20px; font-size: 0.9rem; }
                    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 30px; }
                    .kpi-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px; text-align: center; }
                    .kpi-card .value { font-size: 1.5rem; font-weight: 900; color: #4f46e5; }
                    .kpi-card .label { font-size: 0.8rem; color: #6b7280; margin-top: 4px; }
                    h2 { font-size: 1.1rem; margin-bottom: 10px; border-bottom: 2px solid #4f46e5; padding-bottom: 6px; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                    th { background: #4f46e5; color: #fff; padding: 10px; text-align: left; }
                    td { padding: 8px 10px; border-bottom: 1px solid #e5e7eb; }
                    tr:nth-child(even) { background: #f9fafb; }
                    .footer { margin-top: 30px; text-align: center; font-size: 0.75rem; color: #9ca3af; }
                    .page-break { page-break-after: always; }
                </style>
            </head>
            <body>
                <h1>📊 Business Analytics Report</h1>
                <p class="subtitle">Generated: ${new Date().toLocaleString()} &nbsp;|&nbsp; Dreams POS Inventory System</p>

                <div class="kpi-grid">
                    <div class="kpi-card">
                        <div class="value">Rs${Number(stats.totalRevenue).toLocaleString()}</div>
                        <div class="label">Total Revenue</div>
                    </div>
                    <div class="kpi-card">
                        <div class="value">Rs${Number(stats.inventoryValue).toLocaleString()}</div>
                        <div class="label">Inventory Value</div>
                    </div>
                    <div class="kpi-card">
                        <div class="value">${stats.totalProducts}</div>
                        <div class="label">Total Products</div>
                    </div>
                    <div class="kpi-card">
                        <div class="value" style="color:#ef4444">${stats.lowStockItems}</div>
                        <div class="label">Low Stock Alerts</div>
                    </div>
                </div>

                <h2>🏆 Top Selling Products</h2>
                <table>
                    <thead><tr><th>#</th><th>Product Name</th><th>Units Sold</th></tr></thead>
                    <tbody>${topProductsRows || '<tr><td colspan="3" style="text-align:center">No sales data</td></tr>'}</tbody>
                </table>

                <h2>📅 Daily Sales (Last 30 Days)</h2>
                <table>
                    <thead><tr><th>Date</th><th>Revenue</th></tr></thead>
                    <tbody>${dailySalesRows || '<tr><td colspan="2" style="text-align:center">No data</td></tr>'}</tbody>
                </table>

                <h2>📈 Monthly Revenue Trend</h2>
                <table>
                    <thead><tr><th>Month</th><th>Revenue</th></tr></thead>
                    <tbody>${monthlyRows || '<tr><td colspan="2" style="text-align:center">No data</td></tr>'}</tbody>
                </table>

                <div class="footer">Dreams POS Inventory System &nbsp;·&nbsp; Confidential Business Report &nbsp;·&nbsp; ${new Date().toLocaleDateString()}</div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
        }, 500);
    };

    // Chart Data Configurations
    const trendData = {
        labels: dailySales.map(d => d.day),
        datasets: [{
            label: 'Daily Revenue ($)',
            data: dailySales.map(d => d.revenue),
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            fill: true,
            tension: 0.4
        }]
    };

    const topProductsData = {
        labels: topProducts.map(p => p.name),
        datasets: [{
            label: 'Units Sold',
            data: topProducts.map(p => p.total_sold),
            backgroundColor: [
                '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'
            ],
            borderRadius: 6
        }]
    };

    const doughnutData = {
        labels: ['Healthy Stock', 'Low Stock'],
        datasets: [{
            data: [stats.totalProducts - stats.lowStockItems, stats.lowStockItems],
            backgroundColor: ['#10b981', '#ef4444'],
            hoverOffset: 4
        }]
    };

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Business Insights...</div>;

    return (
        <div className="reports-page">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Business Analytics</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Real-time revenue monitoring and stock intelligence.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <Button variant="outline" icon={Calendar} onClick={fetchAnalytics}>Refresh Data</Button>
                    <Button icon={Download} onClick={handleExportPDF}>Export PDF</Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <KPICard title="Total Revenue" value={`$${stats.totalRevenue.toLocaleString()}`} icon={DollarSign} color="#10b981" />
                <KPICard title="Inventory Value" value={`$${stats.inventoryValue.toLocaleString()}`} icon={Package} color="#4f46e5" />
                <KPICard title="Total Products" value={stats.totalProducts} icon={TrendingUp} color="#8b5cf6" />
                <KPICard title="Low Stock Alerts" value={stats.lowStockItems} icon={AlertTriangle} color="#ef4444" />
            </div>

            <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem' }}>
                <Card title="Sales Performance (Last 30 Days)">
                    <div style={{ height: '300px' }}>
                        <Line data={trendData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                    </div>
                </Card>

                <Card title="Top Selling Products">
                    <div style={{ height: '300px' }}>
                        <Bar data={topProductsData} options={{ maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } } }} />
                    </div>
                </Card>

                <Card title="Stock Health Overview">
                    <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                        <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
                    </div>
                </Card>

                <Card title="Monthly Revenue Trends">
                    <div style={{ height: '300px' }}>
                        <Line
                            data={{
                                labels: salesTrend.map(t => t.month),
                                datasets: [{
                                    label: 'Monthly Revenue',
                                    data: salesTrend.map(t => t.revenue),
                                    borderColor: '#10b981',
                                    borderDash: [5, 5],
                                    tension: 0.1
                                }]
                            }}
                            options={{ maintainAspectRatio: false }}
                        />
                    </div>
                </Card>
            </div>

            <Card className="glass" title="Recent Selling History" style={{ marginTop: '2rem' }}>
                <RecentSalesTable />
            </Card>

            <style>{`
                @media (max-width: 600px) {
                    .charts-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );
};

const RecentSalesTable = () => {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSales = async () => {
            try {
                const res = await api.get('/sales');
                setSales(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchSales();
    }, []);

    if (loading) return <div>Loading sales ledger...</div>;

    return (
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                    <tr style={{ background: 'var(--bg-main)', borderBottom: '2px solid var(--border-color)' }}>
                        <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '800' }}>INVOICE ID</th>
                        <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '800' }}>CUSTOMER</th>
                        <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '800' }}>DATE</th>
                        <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '800' }}>METHOD</th>
                        <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '800', textAlign: 'right' }}>REVENUE</th>
                    </tr>
                </thead>
                <tbody>
                    {sales.length === 0 ? (
                        <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No sales recorded yet.</td></tr>
                    ) : sales.map(sale => (
                        <tr key={sale.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                            <td style={{ padding: '1rem', fontWeight: '700', fontFamily: 'monospace' }}>#INV-{sale.id}</td>
                            <td style={{ padding: '1rem', fontWeight: '600' }}>{sale.customer_name}</td>
                            <td style={{ padding: '1rem', fontSize: '0.85rem' }}>{new Date(sale.sale_date).toLocaleString()}</td>
                            <td style={{ padding: '1rem' }}>
                                <span style={{
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                    fontSize: '0.7rem',
                                    fontWeight: '800',
                                    background: sale.payment_method === 'Cash' ? '#ecfdf5' : '#eff6ff',
                                    color: sale.payment_method === 'Cash' ? '#059669' : '#2563eb'
                                }}>
                                    {sale.payment_method.toUpperCase()}
                                </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '900', fontSize: '1.1rem' }}>${sale.net_amount}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const KPICard = ({ title, value, icon: Icon, color }) => (
    <Card className="glass" style={{ borderLeft: `4px solid ${color}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: `${color}15`, color: color, padding: '0.75rem', borderRadius: '12px' }}>
                <Icon size={24} />
            </div>
            <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '0.2rem' }}>{value}</h3>
            </div>
        </div>
    </Card>
);

export default Reports;
