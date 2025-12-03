import React, { useState, useMemo } from 'react';
import { ArrowUpDown, Search, Package } from 'lucide-react';

/**
 * Get status badge color classes
 */
const getStatusStyles = (status) => {
  if (!status || typeof status !== 'string') return 'text-slate-400 bg-slate-500/15 border-slate-500/30';
  if (status.includes('Out')) {
    return 'text-red-400 bg-red-500/15 border-red-500/30';
  }
  if (status.includes('Low')) {
    return 'text-amber-400 bg-amber-500/15 border-amber-500/30';
  }
  return 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30';
};

/**
 * Normalize table data from different sources
 * Handles both array-based rows (local mock) and object-based rows (Python orchestrator)
 */
const normalizeTableData = (data) => {
  if (!data) return null;

  // If data already has headers and array-based rows, return as-is
  if (data.headers && Array.isArray(data.rows) && data.rows.length > 0 && Array.isArray(data.rows[0])) {
    return data;
  }

  // Handle object-based rows from Python orchestrator
  // Format: { columns: [{key, label, sortable}], rows: [{id, name, ...}] }
  if (data.columns && Array.isArray(data.columns) && Array.isArray(data.rows)) {
    // Extract headers from columns
    const headers = data.columns.map(col => col.label || col.key);
    const columnKeys = data.columns.map(col => col.key);

    // Transform object rows to array rows
    const rows = data.rows.map(row => {
      if (Array.isArray(row)) return row; // Already an array
      return columnKeys.map(key => {
        const value = row[key];
        // Format price values
        if (key === 'price' && typeof value === 'number') {
          return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
        // Convert numbers to strings
        if (typeof value === 'number') return value.toString();
        return value || '';
      });
    });

    // Generate summary from data
    const summary = data.summary || {
      totalProducts: rows.length,
      totalValue: data.rows.reduce((sum, row) => sum + (parseFloat(row.price) || 0) * (parseInt(row.stock) || 1), 0),
      lowStockCount: data.rows.filter(row => row.status === 'Low Stock').length,
      outOfStockCount: data.rows.filter(row => row.status === 'Out of Stock').length,
    };

    return { headers, rows, summary };
  }

  // Return original data if format is unrecognized but has rows
  if (data.rows && Array.isArray(data.rows) && data.rows.length > 0) {
    return data;
  }

  return null;
};

/**
 * Table Widget Component
 * Displays sortable data table with search functionality
 * Supports both array-based rows (local mock) and object-based rows (Python orchestrator)
 */
const TableWidget = ({ data }) => {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');

  // Normalize data to expected format
  const normalizedData = useMemo(() => normalizeTableData(data), [data]);

  // Validate data early
  const hasValidData = normalizedData && normalizedData.rows && Array.isArray(normalizedData.rows) && normalizedData.rows.length > 0;

  if (!hasValidData) {
    console.error('[TableWidget] Invalid data structure:', data);
    return (
      <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Package size={20} className="text-slate-500" />
          <h3 className="text-slate-400 font-medium">Table Widget</h3>
        </div>
        <p className="text-slate-500 text-sm">No table data available</p>
        {data && (
          <pre className="mt-2 text-xs text-slate-600 bg-slate-900/50 p-2 rounded overflow-auto max-h-32">
            {JSON.stringify(data, null, 2)}
          </pre>
        )}
      </div>
    );
  }

  // Filter and sort rows
  const processedRows = useMemo(() => {
    // Extra safety check
    if (!normalizedData?.rows || !Array.isArray(normalizedData.rows)) {
      return [];
    }

    let rows = [...normalizedData.rows];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      rows = rows.filter(row =>
        Array.isArray(row) && row.some(cell =>
          cell && typeof cell === 'string' && cell.toLowerCase().includes(term)
        )
      );
    }

    // Sort by column
    if (sortColumn !== null) {
      rows.sort((a, b) => {
        if (!Array.isArray(a) || !Array.isArray(b)) return 0;
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        if (!aVal || !bVal) return 0;

        // Handle numeric values (remove $ and commas)
        const aNum = parseFloat(aVal.replace(/[$,]/g, ''));
        const bNum = parseFloat(bVal.replace(/[$,]/g, ''));

        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
        }

        // String comparison
        return sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      });
    }

    return rows;
  }, [normalizedData?.rows, searchTerm, sortColumn, sortDirection]);

  // Handle column sort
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
    <div className="space-y-4">
      {/* Header with search */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-indigo-400">
          <Package size={18} />
          <span className="font-semibold text-sm">Inventory Data</span>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-800/60 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 w-48"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900/60 rounded-xl border border-indigo-500/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-indigo-500/20">
                {normalizedData.headers.map((header, index) => (
                  <th
                    key={index}
                    onClick={() => handleSort(index)}
                    className="px-4 py-3 text-left text-xs font-semibold text-indigo-400 uppercase tracking-wider cursor-pointer hover:text-indigo-300 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      {header}
                      <ArrowUpDown
                        size={12}
                        className={sortColumn === index ? 'text-indigo-400' : 'text-slate-600'}
                      />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {processedRows && processedRows.length > 0 ? processedRows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className="hover:bg-slate-800/30 transition-colors"
                >
                  {Array.isArray(row) && row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-4 text-sm">
                      {cellIndex === row.length - 1 ? (
                        <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${getStatusStyles(cell)}`}>
                          {cell}
                        </span>
                      ) : (
                        <span className="text-slate-300">{cell}</span>
                      )}
                    </td>
                  ))}
                </tr>
              )) : (
                <tr>
                  <td colSpan={normalizedData.headers?.length || 1} className="px-4 py-8 text-center text-slate-500 text-sm">
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Empty state */}
        {processedRows.length === 0 && (
          <div className="py-12 text-center text-slate-500">
            <Package size={32} className="mx-auto mb-3 opacity-50" />
            <p>No items found matching "{searchTerm}"</p>
          </div>
        )}
      </div>

      {/* Summary */}
      {normalizedData.summary && (
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-slate-900/40 rounded-lg p-3 text-center">
            <div className="text-slate-500 text-xs uppercase">Products</div>
            <div className="text-white font-semibold">{normalizedData.summary.totalProducts}</div>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-3 text-center">
            <div className="text-slate-500 text-xs uppercase">Total Value</div>
            <div className="text-indigo-400 font-semibold">
              ${(normalizedData.summary.totalValue / 1000).toFixed(0)}K
            </div>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-3 text-center">
            <div className="text-slate-500 text-xs uppercase">Low Stock</div>
            <div className="text-amber-400 font-semibold">{normalizedData.summary.lowStockCount}</div>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-3 text-center">
            <div className="text-slate-500 text-xs uppercase">Out of Stock</div>
            <div className="text-red-400 font-semibold">{normalizedData.summary.outOfStockCount}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableWidget;
