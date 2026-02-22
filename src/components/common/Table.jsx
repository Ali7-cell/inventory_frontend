import React from 'react';

/**
 * Modern Data Table component with hover effects and clean typography.
 */
const Table = ({ headers, data, renderRow, loading }) => {
    return (
        <div className="table-responsive">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#fff' }}>
                <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', background: '#F9FAFB' }}>
                        {headers.map((header, idx) => (
                            <th key={idx} style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase' }}>
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={headers.length} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                Loading data...
                            </td>
                        </tr>
                    ) : data.length === 0 ? (
                        <tr>
                            <td colSpan={headers.length} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                No records found.
                            </td>
                        </tr>
                    ) : (
                        data.map((item, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}
                                onMouseOver={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                                onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                            >
                                {renderRow(item)}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
