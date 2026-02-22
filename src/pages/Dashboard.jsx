import React, { useState, useEffect } from 'react';
import {
    Users,
    Package,
    TrendingUp,
    AlertTriangle,
    ArrowUpRight,
    ArrowDownRight,
    CheckCircle
} from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useStock } from '../hooks/useStock';
import api from '../api/axios';
import Card from '../components/common/Card';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const Dashboard = () => {
    const [statsData, setStatsData] = useState({
        totalProducts: 0,
        lowStockItems: 0,
        inventoryValue: 0,
        todayRevenue: 0,
        totalRevenue: 0
    });
    const [lowStockList, setLowStockList] = useState([]);
    const [dailySales, setDailySales] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                const [statsRes, lowStockRes, dailyRes] = await Promise.all([
                    api.get('/analytics/dashboard-stats'),
                    api.get('/analytics/low-stock'),
                    api.get('/analytics/daily-sales')
                ]);
                setStatsData(statsRes.data);
                setLowStockList(lowStockRes.data);
                setDailySales(dailyRes.data);
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const stats = [
        {
            title: 'Total Products',
            value: statsData.totalProducts.toLocaleString(),
            icon: Package,
            color: '#4F46E5',
            trend: 'Live'
        },
        {
            title: 'Today Revenue',
            value: '$' + (statsData.todayRevenue || 0).toLocaleString(),
            icon: TrendingUp,
            color: '#22C55E',
            trend: 'Today'
        },
        {
            title: 'Critical Stock',
            value: statsData.lowStockItems.toString(),
            icon: AlertTriangle,
            color: statsData.lowStockItems > 0 ? '#EF4444' : '#22C55E',
            trend: statsData.lowStockItems > 0 ? 'Action Reqd' : 'Healthy'
        },
        {
            title: 'Inventory Value',
            value: '$' + (statsData.inventoryValue || 0).toLocaleString(),
            icon: Users,
            color: '#F59E0B',
            trend: 'Cost Basis'
        },
    ];

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
        },
        scales: {
            y: { beginAtZero: true }
        }
    };

    const salesChartData = {
        labels: dailySales.map(d => d.day),
        datasets: [
            {
                label: 'Sales ($)',
                data: dailySales.map(d => d.revenue),
                backgroundColor: 'rgba(79, 70, 229, 0.8)',
                borderRadius: 4
            }
        ]
    };

    const [searchTerm, setSearchTerm] = useState('');

    const filteredLowStock = lowStockList.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ paddingBottom: '2rem' }}>
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Dashboard Overview</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Professional inventory insights and real-time sales metrics.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <input
                            type="text"
                            placeholder="Quick find medicine..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.5rem', borderRadius: '10px', border: '1px solid var(--border-color)', outline: 'none' }}
                        />
                        <Package size={16} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--bg-main)', padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid var(--border-color)', whiteSpace: 'nowrap' }}>
                        Latest Sync: {new Date().toLocaleTimeString()}
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                {stats.map((stat, idx) => (
                    <Card key={idx} className="glass">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>{stat.title}</p>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: '0.25rem 0' }}>{stat.value}</h2>
                                <span style={{
                                    fontSize: '0.75rem',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '20px',
                                    background: stat.title === 'Critical Stock' && statsData.lowStockItems > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                                    color: stat.title === 'Critical Stock' && statsData.lowStockItems > 0 ? 'var(--danger)' : 'var(--success)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.25rem'
                                }}>
                                    {stat.trend}
                                </span>
                            </div>
                            <div style={{
                                background: stat.color,
                                color: '#fff',
                                padding: '0.75rem',
                                borderRadius: '12px',
                                boxShadow: `0 8px 16px -4px ${stat.color}44`
                            }}>
                                <stat.icon size={24} />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                {/* Sales Chart */}
                <Card title="30-Day Sales Trend">
                    <Bar options={chartOptions} data={salesChartData} height={100} />
                </Card>

                {/* Low Stock Panel */}
                <Card title="Critical Stock Alerts" style={{ background: lowStockList.length > 0 ? 'rgba(239, 68, 68, 0.02)' : 'var(--bg-card)' }}>
                    {lowStockList.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--success)' }}>
                            <CheckCircle size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                            <p style={{ fontWeight: '600' }}>Inventory Healthy</p>
                            <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>All items are above their thresholds.</p>
                        </div>
                    ) : (
                        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-card)', zIndex: 1 }}>
                                    <tr style={{ textAlign: 'left', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>
                                        <th style={{ padding: '0.75rem 0' }}>Medicine</th>
                                        <th style={{ padding: '0.75rem 0' }}>Available</th>
                                        <th style={{ padding: '0.75rem 0' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLowStock.map((item) => (
                                        <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '0.75rem 0', fontWeight: '700' }}>{item.name}</td>
                                            <td style={{ padding: '0.75rem 0' }}>
                                                {item.packs} Pk + {item.loose_units} {item.base_unit}s
                                            </td>
                                            <td style={{ padding: '0.75rem 0' }}>
                                                <span style={{
                                                    background: 'rgba(239, 68, 68, 0.1)',
                                                    color: 'var(--danger)',
                                                    padding: '2px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: '800'
                                                }}>
                                                    LOW
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
