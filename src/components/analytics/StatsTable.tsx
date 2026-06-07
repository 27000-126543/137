import React, { useMemo, useState } from 'react';
import {
  Table,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RankingData } from '../../../shared/types';

interface StatsTableProps {
  data: RankingData[];
  title?: string;
  className?: string;
}

interface TableRow {
  regionCode: string;
  regionName: string;
  totalCalls: number;
  avgResponseTime: number;
  dispatchRate: number;
  successRate: number;
  transferRate: number;
  idleRate: number;
}

type SortField = keyof TableRow;
type SortDirection = 'asc' | 'desc';

const StatsTable: React.FC<StatsTableProps> = ({ data, title = '统计数据表', className }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState<SortField>('avgResponseTime');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [searchQuery, setSearchQuery] = useState('');

  const tableData: TableRow[] = useMemo(() => {
    return data.map((item, index) => ({
      regionCode: item.regionCode,
      regionName: item.regionName,
      totalCalls: 100 + index * 23 + Math.floor(Math.random() * 50),
      avgResponseTime: item.avgResponseTime,
      dispatchRate: Number((0.85 + Math.random() * 0.15).toFixed(3)),
      successRate: Number((0.78 + Math.random() * 0.22).toFixed(3)),
      transferRate: Number((0.85 + Math.random() * 0.15).toFixed(3)),
      idleRate: Number((0.05 + Math.random() * 0.2).toFixed(3)),
    }));
  }, [data]);

  const filteredAndSortedData = useMemo(() => {
    let result = [...tableData];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.regionName.toLowerCase().includes(query) ||
          item.regionCode.includes(query)
      );
    }

    result.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }

      const aStr = String(aVal);
      const bStr = String(bVal);
      return sortDirection === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });

    return result;
  }, [tableData, searchQuery, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredAndSortedData.length / pageSize);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSortedData.slice(start, start + pageSize);
  }, [filteredAndSortedData, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleExport = () => {
    const headers = ['区域代码', '区域名称', '呼叫总量', '平均响应时间(秒)', '出车率(%)', '急救成功率(%)', '转院通畅率(%)', '空闲率(%)'];
    const rows = filteredAndSortedData.map((row) => [
      row.regionCode,
      row.regionName,
      row.totalCalls,
      Math.round(row.avgResponseTime),
      (row.dispatchRate * 100).toFixed(1),
      (row.successRate * 100).toFixed(1),
      (row.transferRate * 100).toFixed(1),
      (row.idleRate * 100).toFixed(1),
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `急救统计数据_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-white/30" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-primary-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-primary-400" />
    );
  };

  const columns: { key: SortField; label: string; width?: string }[] = [
    { key: 'regionCode', label: '区域代码', width: '100px' },
    { key: 'regionName', label: '区域名称' },
    { key: 'totalCalls', label: '呼叫总量', width: '100px' },
    { key: 'avgResponseTime', label: '平均响应时间', width: '120px' },
    { key: 'dispatchRate', label: '出车率', width: '90px' },
    { key: 'successRate', label: '急救成功率', width: '100px' },
    { key: 'transferRate', label: '转院通畅率', width: '110px' },
    { key: 'idleRate', label: '空闲率', width: '90px' },
  ];

  const formatValue = (key: SortField, value: number | string) => {
    if (key === 'avgResponseTime' && typeof value === 'number') {
      return `${Math.round(value)}秒`;
    }
    if (
      ['dispatchRate', 'successRate', 'transferRate', 'idleRate'].includes(key) &&
      typeof value === 'number'
    ) {
      return `${(value * 100).toFixed(1)}%`;
    }
    return value;
  };

  const getStatusColor = (key: SortField, value: number) => {
    if (key === 'avgResponseTime') {
      if (value < 300) return 'text-success-400';
      if (value < 600) return 'text-warning-500';
      return 'text-danger-400';
    }
    if (key === 'dispatchRate' || key === 'successRate' || key === 'transferRate') {
      if (value > 0.9) return 'text-success-400';
      if (value > 0.75) return 'text-warning-500';
      return 'text-danger-400';
    }
    if (key === 'idleRate') {
      if (value < 0.1) return 'text-warning-500';
      if (value < 0.2) return 'text-success-400';
      return 'text-danger-400';
    }
    return 'text-white/80';
  };

  return (
    <div className={cn('glass-card p-5 h-full flex flex-col', className)}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-warning flex items-center justify-center shadow-glow-warning">
            <Table className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white/90">{title}</h3>
            <p className="text-xs text-white/50 mt-0.5">
              共 {filteredAndSortedData.length} 条记录
            </p>
          </div>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/8 border border-white/12 text-white/80 hover:text-white hover:bg-white/12 hover:border-white/20 transition-all duration-200"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm font-medium">导出CSV</span>
        </button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="搜索区域名称或代码..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className={cn(
              'w-full pl-10 pr-4 py-2 rounded-lg',
              'bg-white/5 border border-white/10',
              'text-sm text-white placeholder-white/40',
              'focus:outline-none focus:border-primary-400/50',
              'transition-colors duration-200'
            )}
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto min-h-[300px]">
        <table className="w-full">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[rgba(16,42,67,0.95)] backdrop-blur">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-semibold text-white/60 uppercase tracking-wider',
                    'border-b border-white/10',
                    'cursor-pointer hover:text-white/80 transition-colors',
                    'select-none'
                  )}
                  style={{ width: col.width }}
                  onClick={() => handleSort(col.key)}
                >
                  <div className="flex items-center gap-2">
                    {col.label}
                    <SortIcon field={col.key} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {paginatedData.length > 0 ? (
              paginatedData.map((row, index) => (
                <tr
                  key={row.regionCode}
                  className={cn(
                    'transition-colors duration-150',
                    'hover:bg-white/5',
                    index % 2 === 0 ? 'bg-transparent' : 'bg-white/[0.02]'
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-3 text-sm',
                        col.key === 'regionCode' && 'font-mono-numeric text-white/60',
                        col.key === 'regionName' && 'text-white/90 font-medium',
                        typeof row[col.key] === 'number' &&
                          col.key !== 'regionCode' &&
                          getStatusColor(col.key, row[col.key] as number),
                        col.key !== 'regionCode' &&
                          col.key !== 'regionName' &&
                          'font-mono-numeric'
                      )}
                    >
                      {formatValue(col.key, row[col.key])}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-white/40"
                >
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">未找到匹配的数据</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-white/10 mt-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/50">每页显示:</span>
          <div className="flex items-center gap-1">
            {[10, 20, 50].map((size) => (
              <button
                key={size}
                onClick={() => {
                  setPageSize(size);
                  setCurrentPage(1);
                }}
                className={cn(
                  'px-2 py-0.5 rounded text-xs font-medium transition-all duration-200',
                  pageSize === size
                    ? 'bg-gradient-primary text-white'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/8'
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-white/50">
            第 {currentPage} / {Math.max(1, totalPages)} 页
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={cn(
                'p-1.5 rounded-lg transition-all duration-200',
                currentPage === 1
                  ? 'text-white/20 cursor-not-allowed'
                  : 'text-white/60 hover:text-white hover:bg-white/8'
              )}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={cn(
                    'w-8 h-8 rounded-lg text-xs font-medium transition-all duration-200',
                    currentPage === pageNum
                      ? 'bg-gradient-primary text-white shadow-glow'
                      : 'text-white/60 hover:text-white hover:bg-white/8'
                  )}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className={cn(
                'p-1.5 rounded-lg transition-all duration-200',
                (currentPage === totalPages || totalPages === 0)
                  ? 'text-white/20 cursor-not-allowed'
                  : 'text-white/60 hover:text-white hover:bg-white/8'
              )}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsTable;
