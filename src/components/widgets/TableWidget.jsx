import React, { useState, useMemo } from 'react';
import { ArrowUpDown, Search, Package } from 'lucide-react';

/**
 * Get status badge color classes
 */
const getStatusStyles = (status) => {
  if (status.includes('Out')) {
    return 'text-red-400 bg-red-500/15 border-red-500/30';
  }
  if (status.includes('Low')) {
    return 'text-amber-400 bg-amber-500/15 border-amber-500/30';
  }
  return 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30';
};

/**
 * Table Widget Component
 * Displays sortable data table with search functionality
 */
const TableWidget = ({ data }) => {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter and sort rows
  const processedRows = useMemo(() => {
    let rows = [...data.rows];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      rows = rows.filter(row => 
        row.some(cell => cell.toLowerCase().includes(term))
      );
    }

    // Sort by column
    if (sortColumn !== null) {
      rows.sort((a, b) => {
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        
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
  }, [data.rows, searchTerm, sortColumn, sortDirection]);

  // Handle column sort
  const handleSort = (columnIndex) => {
    if (sortColumn === columnIndex) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnIndex);
      setSortDirection('asc');
    }
  };

  if (!data) return null;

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
                {data.headers.map((header, index) => (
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
              {processedRows.map((row, rowIndex) => (
                <tr 
                  key={rowIndex}
                  className="hover:bg-slate-800/30 transition-colors"
                >
                  {row.map((cell, cellIndex) => (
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
              ))}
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
      {data.summary && (
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-slate-900/40 rounded-lg p-3 text-center">
            <div className="text-slate-500 text-xs uppercase">Products</div>
            <div className="text-white font-semibold">{data.summary.totalProducts}</div>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-3 text-center">
            <div className="text-slate-500 text-xs uppercase">Total Value</div>
            <div className="text-indigo-400 font-semibold">
              ${(data.summary.totalValue / 1000).toFixed(0)}K
            </div>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-3 text-center">
            <div className="text-slate-500 text-xs uppercase">Low Stock</div>
            <div className="text-amber-400 font-semibold">{data.summary.lowStockCount}</div>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-3 text-center">
            <div className="text-slate-500 text-xs uppercase">Out of Stock</div>
            <div className="text-red-400 font-semibold">{data.summary.outOfStockCount}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableWidget;
