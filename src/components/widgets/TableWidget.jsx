import React, { useState, useMemo } from 'react';
import { MotifCard, MotifInput, MotifBadge } from '@ey-xd/motif-wc-react';
import { IconoirSort, IconoirSearch, IconoirBox } from '@ey-xd/motif-icon';

/**
 * Get status badge variant
 */
const getStatusVariant = (status) => {
  if (!status || typeof status !== 'string') return 'secondary';
  if (status.includes('Out')) return 'error';
  if (status.includes('Low')) return 'warning';
  return 'success';
};

/**
 * Normalize table data
 */
const normalizeTableData = (data) => {
  if (!data) return null;

  if (data.headers && Array.isArray(data.rows) && data.rows.length > 0 && Array.isArray(data.rows[0])) {
    return data;
  }

  if (data.columns && Array.isArray(data.columns) && Array.isArray(data.rows)) {
    const headers = data.columns.map(col => col.label || col.key);
    const columnKeys = data.columns.map(col => col.key);

    const rows = data.rows.map(row => {
      if (Array.isArray(row)) return row;
      return columnKeys.map(key => {
        const value = row[key];
        if (key === 'price' && typeof value === 'number') {
          return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
        if (typeof value === 'number') return value.toString();
        return value || '';
      });
    });

    const summary = data.summary || {
      totalProducts: rows.length,
      totalValue: data.rows.reduce((sum, row) => sum + (parseFloat(row.price) || 0) * (parseInt(row.stock) || 1), 0),
      lowStockCount: data.rows.filter(row => row.status === 'Low Stock').length,
      outOfStockCount: data.rows.filter(row => row.status === 'Out of Stock').length,
    };

    return { headers, rows, summary };
  }

  if (data.rows && Array.isArray(data.rows) && data.rows.length > 0) {
    return data;
  }

  return null;
};

/**
 * Table Widget Component
 */
const TableWidget = ({ data }) => {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');

  const normalizedData = useMemo(() => normalizeTableData(data), [data]);

  const hasValidData = normalizedData && normalizedData.rows && Array.isArray(normalizedData.rows) && normalizedData.rows.length > 0;

  if (!hasValidData) {
    return (
      <MotifCard>
        <div slot="body" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
            <span dangerouslySetInnerHTML={{ __html: IconoirBox({ size: "32" }) }} style={{ color: 'var(--motif-color-text-secondary, #666)', display: 'inline-flex' }} />
          </div>
          <p style={{ color: 'var(--motif-color-text-secondary, #666)', fontSize: '0.875rem' }}>
            No table data available
          </p>
        </div>
      </MotifCard>
    );
  }

  const processedRows = useMemo(() => {
    if (!normalizedData?.rows || !Array.isArray(normalizedData.rows)) {
      return [];
    }

    let rows = [...normalizedData.rows];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      rows = rows.filter(row =>
        Array.isArray(row) && row.some(cell =>
          cell && typeof cell === 'string' && cell.toLowerCase().includes(term)
        )
      );
    }

    if (sortColumn !== null) {
      rows.sort((a, b) => {
        if (!Array.isArray(a) || !Array.isArray(b)) return 0;
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        if (!aVal || !bVal) return 0;

        const aNum = parseFloat(aVal.replace(/[$,]/g, ''));
        const bNum = parseFloat(bVal.replace(/[$,]/g, ''));

        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
        }

        return sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      });
    }

    return rows;
  }, [normalizedData?.rows, searchTerm, sortColumn, sortDirection]);

  const handleSort = (columnIndex) => {
    if (sortColumn === columnIndex) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnIndex);
      setSortDirection('asc');
    }
  };

  if (!normalizedData) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header with search */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--motif-color-primary, #2e2e38)' }}>
          <span dangerouslySetInnerHTML={{ __html: IconoirBox({ size: "18" }) }} style={{ display: 'inline-flex' }} />
          <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Inventory Data</span>
        </div>

        <div style={{ position: 'relative', width: '200px' }}>
          <MotifInput
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onInput={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <MotifCard>
        <div slot="body" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--motif-color-border, #e0e0e0)' }}>
                {normalizedData.headers.map((header, index) => (
                  <th
                    key={index}
                    onClick={() => handleSort(index)}
                    style={{ 
                      padding: '0.75rem 1rem', 
                      textAlign: 'left', 
                      fontSize: '0.75rem', 
                      fontWeight: 600, 
                      color: 'var(--motif-color-primary, #2e2e38)', 
                      textTransform: 'uppercase', 
                      letterSpacing: '0.05em', 
                      cursor: 'pointer',
                      backgroundColor: 'var(--motif-color-surface-subtle, #f9f9f9)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {header}
                      <span 
                        dangerouslySetInnerHTML={{ __html: IconoirSort({ size: "12" }) }} 
                        style={{ 
                          color: sortColumn === index ? 'var(--motif-color-primary, #2e2e38)' : 'var(--motif-color-border, #ccc)',
                          display: 'inline-flex'
                        }} 
                      />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {processedRows && processedRows.length > 0 ? processedRows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  style={{ 
                    borderBottom: '1px solid var(--motif-color-border, #e0e0e0)',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--motif-color-surface-subtle, #f9f9f9)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {Array.isArray(row) && row.map((cell, cellIndex) => (
                    <td key={cellIndex} style={{ padding: '1rem', fontSize: '0.875rem' }}>
                      {cellIndex === row.length - 1 ? (
                        <MotifBadge variant={getStatusVariant(cell)}>
                          {cell}
                        </MotifBadge>
                      ) : (
                        <span>{cell}</span>
                      )}
                    </td>
                  ))}
                </tr>
              )) : (
                <tr>
                  <td colSpan={normalizedData.headers?.length || 1} style={{ padding: '2rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--motif-color-text-secondary, #666)' }}>
                    {searchTerm ? `No items found matching "${searchTerm}"` : 'No data available'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </MotifCard>

      {/* Summary */}
      {normalizedData.summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
          <MotifCard>
            <div slot="body" style={{ textAlign: 'center', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)' }}>Products</div>
              <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{normalizedData.summary.totalProducts}</div>
            </div>
          </MotifCard>
          <MotifCard>
            <div slot="body" style={{ textAlign: 'center', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)' }}>Total Value</div>
              <div style={{ fontWeight: 600, marginTop: '0.25rem', color: 'var(--motif-color-primary, #2e2e38)' }}>
                ${(normalizedData.summary.totalValue / 1000).toFixed(0)}K
              </div>
            </div>
          </MotifCard>
          <MotifCard>
            <div slot="body" style={{ textAlign: 'center', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)' }}>Low Stock</div>
              <div style={{ fontWeight: 600, marginTop: '0.25rem', color: 'var(--motif-color-warning, #ff9800)' }}>{normalizedData.summary.lowStockCount}</div>
            </div>
          </MotifCard>
          <MotifCard>
            <div slot="body" style={{ textAlign: 'center', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)' }}>Out of Stock</div>
              <div style={{ fontWeight: 600, marginTop: '0.25rem', color: 'var(--motif-color-error, #f44336)' }}>{normalizedData.summary.outOfStockCount}</div>
            </div>
          </MotifCard>
        </div>
      )}
    </div>
  );
};

export default TableWidget;
