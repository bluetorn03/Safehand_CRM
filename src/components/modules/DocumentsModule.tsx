import React, { useState, useEffect } from 'react';
import {
  FolderLock,
  Search,
  Upload,
  FileText,
  FileCheck2,
  Download,
  Eye,
  ShieldCheck,
  Building,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { DocumentCategory, DocumentItem } from '../../types/crm';
import { dataService } from '../../services/dataService';
import { formatDate } from '../../services/financialUtils';
import { Modal } from '../ui/Modal';

export const DocumentsModule: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | DocumentCategory>('all');

  // Preview modal
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  // Upload modal
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('kyc');
  const [docEntityId, setDocEntityId] = useState('');
  const [docDescription, setDocDescription] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const refreshDocs = () => {
    setDocuments(dataService.getDocuments());
  };

  useEffect(() => {
    refreshDocs();
  }, []);

  const clients = dataService.getClients();

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (categoryFilter === 'all') return true;
    return doc.category === categoryFilter;
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle) return;

    const matchedClient = clients.find((c) => c.id === docEntityId);

    dataService.uploadDocument({
      entityType: 'client',
      entityId: docEntityId || (clients.length > 0 ? clients[0].id : 'cli-gen'),
      entityName: matchedClient ? matchedClient.fullName : 'General Client Records',
      title: docTitle,
      category: docCategory,
      fileType: 'pdf',
      fileSize: uploadedFile ? `${(uploadedFile.size / (1024 * 1024)).toFixed(1)} MB` : '1.2 MB',
      description: docDescription
    });

    setIsUploadOpen(false);
    setDocTitle('');
    setDocDescription('');
    setUploadedFile(null);
    refreshDocs();
  };

  const handleSimulatedDownload = (doc: DocumentItem) => {
    const element = document.createElement('a');
    const file = new Blob([`[FinVeda CRM Document Vault]\nDocument: ${doc.title}\nEntity: ${doc.entityName}\nCategory: ${doc.category}\nUploaded: ${doc.uploadDate}\nVerified: Yes`], {
      type: 'text/plain'
    });
    element.href = URL.createObjectURL(file);
    element.download = `${doc.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-slate-200/90 rounded-xl">
        <div className="flex flex-wrap items-center gap-2 flex-1 max-w-2xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search documents by title, client name, category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs overflow-x-auto max-w-full">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Vault ({documents.length})
            </button>
            <button
              onClick={() => setCategoryFilter('kyc')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === 'kyc' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              KYC Files
            </button>
            <button
              onClick={() => setCategoryFilter('business')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === 'business' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Business Proofs
            </button>
            <button
              onClick={() => setCategoryFilter('agreement')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === 'agreement' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Agreements
            </button>
            <button
              onClick={() => setCategoryFilter('payment_proof')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === 'payment_proof' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Payment Receipts
            </button>
          </div>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Document Grid / Table */}
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800">
            Encrypted Document Records ({filteredDocs.length})
          </span>
          <span className="text-[11px] text-slate-400">Statutory preservation vault</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                <th className="py-2.5 px-3">Document Title</th>
                <th className="py-2.5 px-3">Entity Link</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Type & Size</th>
                <th className="py-2.5 px-3">Upload Date</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                    No documents matching current filters.
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>{doc.title}</span>
                      </div>
                      {doc.description && (
                        <div className="text-[11px] text-slate-400 pl-5">{doc.description}</div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-900">{doc.entityName}</div>
                      <div className="text-[10px] text-slate-400 uppercase">{doc.entityType}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-[11px] font-medium text-slate-700 capitalize">
                        {doc.category.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                      {doc.fileType.toUpperCase()} · {doc.fileSize}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                      {formatDate(doc.uploadDate)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="p-1 text-slate-600 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                          title="Preview Document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleSimulatedDownload(doc)}
                          className="p-1 text-slate-600 hover:text-slate-900 rounded transition-colors cursor-pointer"
                          title="Download Document"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Document Preview */}
      {previewDoc && (
        <Modal
          isOpen={true}
          onClose={() => setPreviewDoc(null)}
          title={`Document: ${previewDoc.title}`}
          subtitle={`Linked to ${previewDoc.entityName}`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            {/* Mock document viewer frame */}
            <div className="border border-slate-300 rounded-lg p-6 bg-slate-50 flex flex-col items-center justify-center min-h-[220px] text-center">
              <FileCheck2 className="w-12 h-12 text-indigo-600 mb-2" />
              <div className="font-bold text-slate-900 text-sm">{previewDoc.title}</div>
              <div className="text-slate-500 text-xs mt-1">
                Format: {previewDoc.fileType.toUpperCase()} · File Size: {previewDoc.fileSize}
              </div>
              <div className="mt-3 flex items-center gap-2 text-emerald-700 font-semibold text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Authenticity & UIDAI / MCA Match</span>
              </div>
            </div>

            <div className="p-3 bg-white border border-slate-200 rounded-lg grid grid-cols-2 gap-2 text-slate-600">
              <div>
                <span className="font-semibold text-slate-700">Uploaded On: </span>
                <span className="font-mono">{formatDate(previewDoc.uploadDate)}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-700">Uploaded By: </span>
                <span>{previewDoc.uploadedBy}</span>
              </div>
              <div className="col-span-2">
                <span className="font-semibold text-slate-700">Category Tag: </span>
                <span className="capitalize">{previewDoc.category.replace('_', ' ')}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={() => handleSimulatedDownload(previewDoc)}
                className="flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 2: Upload New Document */}
      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Upload Document to Vault"
        subtitle="Attach statutory, financial or contractual records"
        maxWidth="md"
      >
        <form onSubmit={handleUpload} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Document Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g. GST 3B Filing Confirmation Q2"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="kyc">KYC (Aadhaar / PAN)</option>
                <option value="business">Business Proof / GST</option>
                <option value="financial">Financial Statements</option>
                <option value="agreement">Loan Contract / Deed</option>
                <option value="payment_proof">Payment Proof Voucher</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Linked Client</label>
              <select
                value={docEntityId}
                onChange={(e) => setDocEntityId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Choose File</label>
            <input
              type="file"
              onChange={(e) => setUploadedFile(e.target.files?.[0] || null)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Vault Description / Notes</label>
            <input
              type="text"
              value={docDescription}
              onChange={(e) => setDocDescription(e.target.value)}
              placeholder="e.g. Verified against MCA portal"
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
              Upload to Vault
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
