import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Search,
  Upload,
  Eye,
  CheckCircle2,
  Calendar,
  Phone,
  FileImage,
  ExternalLink
} from 'lucide-react';
import { ConfirmationType, WhatsAppConfirmation } from '../../types/crm';
import { dataService } from '../../services/dataService';
import { formatDate } from '../../services/financialUtils';
import { Modal } from '../ui/Modal';

export const WhatsAppConfirmationsModule: React.FC = () => {
  const [confirmations, setConfirmations] = useState<WhatsAppConfirmation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ConfirmationType>('all');
  const [selectedItem, setSelectedItem] = useState<WhatsAppConfirmation | null>(null);

  // Upload modal
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [clientId, setClientId] = useState('');
  const [confType, setConfType] = useState<ConfirmationType>('payment_confirmation');
  const [confDate, setConfDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [receiptNo, setReceiptNo] = useState('');

  const refreshList = () => {
    setConfirmations(dataService.getWhatsAppConfirmations());
  };

  useEffect(() => {
    refreshList();
  }, []);

  const clients = dataService.getClients();

  const filtered = confirmations.filter((item) => {
    const matchesSearch =
      item.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone.includes(searchTerm) ||
      item.remarks.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.receiptNo && item.receiptNo.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;
    if (typeFilter === 'all') return true;
    return item.confirmationType === typeFilter;
  });

  const handleUploadScreenshot = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedClient = clients.find((c) => c.id === clientId) || clients[0];

    dataService.addWhatsAppConfirmation({
      clientId: matchedClient.id,
      clientName: matchedClient.fullName,
      phone: matchedClient.phone,
      confirmationType: confType,
      date: confDate,
      receiptNo: receiptNo || undefined,
      remarks: remarks || 'Client confirmed commitment via WhatsApp message',
      screenshotUrl:
        screenshotUrl ||
        'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80'
    });

    setIsUploadOpen(false);
    setRemarks('');
    setReceiptNo('');
    setScreenshotUrl('');
    refreshList();
  };

  return (
    <div className="space-y-5">
      {/* Notice Banner: No Chat System */}
      <div className="p-4 bg-emerald-50/70 border border-emerald-200/90 rounded-xl flex items-center justify-between gap-3 text-xs text-emerald-900">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <span className="font-semibold">WhatsApp Confirmation Vault: </span>
            <span>Record screenshots and client message acknowledgments as auditable evidence. This is a secure verification archive, not a chat messaging tool.</span>
          </div>
        </div>
        <button
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Proof</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-slate-200/90 rounded-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search confirmations by client name, phone, remarks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs overflow-x-auto max-w-full">
          <button
            onClick={() => setTypeFilter('all')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              typeFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Types
          </button>
          <button
            onClick={() => setTypeFilter('payment_confirmation')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              typeFilter === 'payment_confirmation' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Payment
          </button>
          <button
            onClick={() => setTypeFilter('reminder_ack')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              typeFilter === 'reminder_ack' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Reminder Ack
          </button>
          <button
            onClick={() => setTypeFilter('renewal_agreement')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              typeFilter === 'renewal_agreement' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Renewal Agree
          </button>
        </div>
      </div>

      {/* Grid of WhatsApp Proofs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-col justify-between hover:border-slate-300 transition-all text-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
                <div>
                  <div className="font-semibold text-slate-900">{item.clientName}</div>
                  <div className="font-mono text-[11px] text-slate-500">{item.phone}</div>
                </div>
                <span className="text-[11px] font-medium text-emerald-800 capitalize bg-emerald-50 px-2 py-0.5 rounded">
                  {item.confirmationType.replace('_', ' ')}
                </span>
              </div>

              {/* Thumbnail Container */}
              <div
                onClick={() => setSelectedItem(item)}
                className="my-3 h-36 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 cursor-pointer relative group flex items-center justify-center"
              >
                <img
                  src={item.screenshotUrl}
                  alt={`WhatsApp proof for ${item.clientName}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-medium text-xs gap-1.5">
                  <Eye className="w-4 h-4" />
                  <span>Inspect Screenshot</span>
                </div>
              </div>

              <p className="text-slate-600 line-clamp-2 italic mb-2">
                "{item.remarks}"
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-mono">{formatDate(item.date)}</span>
              <span>By: {item.uploaderName}</span>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL 1: Screenshot Lightbox */}
      {selectedItem && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedItem(null)}
          title={`Screenshot Proof: ${selectedItem.clientName}`}
          subtitle={`Type: ${selectedItem.confirmationType.replace('_', ' ')} · Recorded by ${selectedItem.uploaderName}`}
          maxWidth="lg"
        >
          <div className="space-y-3 text-xs">
            <div className="border border-slate-300 rounded-lg overflow-hidden bg-slate-950 flex items-center justify-center max-h-[460px]">
              <img
                src={selectedItem.screenshotUrl}
                alt="Confirmation proof"
                className="max-h-[460px] w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <div>
                <span className="font-semibold text-slate-700">Remarks: </span>
                <span className="text-slate-900">{selectedItem.remarks}</span>
              </div>
              <div className="flex gap-4 text-slate-500 font-mono text-[11px] pt-1">
                <span>Date: {formatDate(selectedItem.date)}</span>
                <span>Phone: {selectedItem.phone}</span>
                {selectedItem.receiptNo && <span>Receipt Ref: {selectedItem.receiptNo}</span>}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 2: Upload Screenshot Form */}
      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Upload WhatsApp Confirmation Screenshot"
        subtitle="Attach client communication evidence to financial records"
        maxWidth="md"
      >
        <form onSubmit={handleUploadScreenshot} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select Client <span className="text-rose-500">*</span>
            </label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Confirmation Type</label>
              <select
                value={confType}
                onChange={(e) => setConfType(e.target.value as ConfirmationType)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="payment_confirmation">Payment Screenshot</option>
                <option value="reminder_ack">Payment Reminder Acknowledgment</option>
                <option value="renewal_agreement">Renewal Term Agreement</option>
                <option value="address_verification">Address / Location Verification</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Confirmation Date</label>
              <input
                type="date"
                value={confDate}
                onChange={(e) => setConfDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Receipt Reference (Optional)</label>
            <input
              type="text"
              value={receiptNo}
              onChange={(e) => setReceiptNo(e.target.value)}
              placeholder="e.g. RCP-2024-1040"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Upload Screenshot File</label>
            <input
              type="file"
              accept="image/*"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Staff Remarks / Context <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Summarize client WhatsApp confirmation message..."
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsUploadOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Save Screenshot Evidence
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
