import React, { useState, useEffect } from 'react';
import {
  History,
  Search,
  Filter,
  ShieldCheck,
  Calendar,
  User,
  ArrowRight
} from 'lucide-react';
import { AuditLog } from '../../types/crm';
import { dataService } from '../../services/dataService';

export const AuditHistoryModule: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [entityFilter, setEntityFilter] = useState<string>('all');

  useEffect(() => {
    setLogs(dataService.getAuditLogs());
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.entityReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.field.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.performedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.remarks.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (entityFilter === 'all') return true;
    return log.entityType === entityFilter;
  });

  return (
    <div className="space-y-5">
      {/* Notice Banner */}
      <div className="p-4 bg-white border border-slate-200/90 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
          <div>
            <span className="font-semibold text-slate-900">Immutable Audit Trail: </span>
            <span className="text-slate-500">
              Captures field-level changes, old vs new values, statutory justifications, and staff timestamps. Designed to fulfill Section 138 & RBI NBFC compliance guidelines.
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-slate-200/90 rounded-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit trail by entity, staff name, field or reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs overflow-x-auto max-w-full">
          {['all', 'client', 'loan', 'payment', 'investor', 'document'].map((ent) => (
            <button
              key={ent}
              onClick={() => setEntityFilter(ent)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer capitalize whitespace-nowrap ${
                entityFilter === ent ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {ent === 'all' ? `All Logs (${logs.length})` : ent}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800">
            System Event Log ({filteredLogs.length} records)
          </span>
          <span className="text-[11px] text-slate-400 font-mono">Timestamp DD/MM/YYYY HH:MM:SS</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Entity Reference</th>
                <th className="py-2.5 px-3">Field Modified</th>
                <th className="py-2.5 px-3">Old Value → New Value</th>
                <th className="py-2.5 px-3">Reason & Justification</th>
                <th className="py-2.5 px-3">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                    No audit records matching criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{log.entityReference}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-mono">{log.entityType}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-indigo-700 font-medium">
                      {log.field}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-rose-600 line-through max-w-[120px] truncate">{log.oldValue}</span>
                        <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="text-emerald-700 font-semibold max-w-[180px] truncate">{log.newValue}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-slate-800 font-medium">{log.reason}</div>
                      {log.remarks && (
                        <div className="text-[11px] text-slate-500 italic mt-0.5">{log.remarks}</div>
                      )}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {log.performedBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
