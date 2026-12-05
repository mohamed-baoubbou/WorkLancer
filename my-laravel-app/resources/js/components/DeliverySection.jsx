import React, { useState, useEffect } from "react";
import { 
  Upload, 
  Download, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  Package, 
  FileArchive, 
  ExternalLink, 
  Clock,
  MessageCircle,
  AlertCircle,
  History
} from "lucide-react";

export default function DeliverySection({ projectId, userId, clientId, freelancerId, onProjectCompleted }) {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [requesting, setRequesting] = useState(false);
  
  // Form state
  const [zipFile, setZipFile] = useState(null);
  const [liveUrl, setLiveUrl] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [revisionNote, setRevisionNote] = useState("");
  
  const token = localStorage.getItem("auth_token");
  const isFreelancer = userId === freelancerId;
  const isClient = userId === clientId;

  useEffect(() => {
    fetchDeliveries();
  }, [projectId]);

  const fetchDeliveries = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/projects/${projectId}/deliveries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setDeliveries(data.deliveries || []);
    } catch (err) {
      console.error("Failed to fetch deliveries:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type !== "application/zip" && file.type !== "application/x-zip-compressed") {
      alert("Please upload a ZIP file only.");
      return;
    }
    if (file && file.size > 50 * 1024 * 1024) {
      alert("File size must be less than 50MB.");
      return;
    }
    setZipFile(file);
  };

  const handleSubmitDelivery = async (e) => {
    e.preventDefault();
    if (!zipFile) {
      alert("Please upload a ZIP file.");
      return;
    }

    console.log('=== Delivery Submission Debug ===');
    console.log('ZIP File object:', zipFile);
    console.log('File name:', zipFile.name);
    console.log('File size:', zipFile.size, 'bytes');
    console.log('File type:', zipFile.type);
    console.log('Project ID:', projectId);

    setSubmitting(true);
    const formData = new FormData();
    formData.append("file", zipFile, zipFile.name);
    formData.append("message", deliveryMessage);
    if (liveUrl) formData.append("live_url", liveUrl);

    // Log FormData contents
    console.log('FormData entries:');
    for (let pair of formData.entries()) {
      if (pair[1] instanceof File) {
        console.log(pair[0], ':', pair[1].name, pair[1].size, 'bytes');
      } else {
        console.log(pair[0], ':', pair[1]);
      }
    }

    try {
      console.log('Sending POST to:', `http://127.0.0.1:8000/api/projects/${projectId}/deliveries`);
      const res = await fetch(`http://127.0.0.1:8000/api/projects/${projectId}/deliveries`, {
        method: "POST",
        headers: { 
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type - let browser set it with boundary
        },
        body: formData
      });

      const data = await res.json();
      console.log('Response status:', res.status);
      console.log('Response data:', data);

      if (res.ok && data.success) {
        alert("Delivery submitted successfully!");
        setZipFile(null);
        setLiveUrl("");
        setDeliveryMessage("");
        document.getElementById("file-input").value = "";
        // Refresh deliveries list
        await fetchDeliveries();
      } else {
        const errorMsg = data.message || "Failed to submit delivery.";
        console.error('Submit failed:', errorMsg);
        alert(errorMsg);
      }
    } catch (err) {
      console.error('Submit error:', err);
      alert("An error occurred while submitting delivery: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async (deliveryId) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/deliveries/${deliveryId}/download`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const blob = await res.blob();
        const contentDisposition = res.headers.get('Content-Disposition');
        let filename = 'delivery.zip';
        if (contentDisposition) {
          const match = contentDisposition.match(/filename="?(.+)"?/);
          if (match) filename = match[1];
        }
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        const data = await res.json();
        alert(data.message || "Failed to download file.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while downloading.");
    }
  };

  const handleAcceptDelivery = async (deliveryId) => {
    if (!confirm("Are you sure you want to accept this delivery? This will automatically mark the project as completed and cannot be undone.")) {
      return;
    }

    setAccepting(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/deliveries/${deliveryId}/accept`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (res.ok) {
        alert("Delivery accepted! Project marked as completed.");
        fetchDeliveries();
        window.dispatchEvent(new Event("dashboard:refresh"));
        if (onProjectCompleted) onProjectCompleted();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to accept delivery.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while accepting delivery.");
    } finally {
      setAccepting(false);
    }
  };

  const handleRequestRevision = async (deliveryId) => {
    if (!revisionNote.trim()) {
      alert("Please provide a revision note.");
      return;
    }

    setRequesting(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/deliveries/${deliveryId}/request-revision`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ revision_note: revisionNote })
      });

      if (res.ok) {
        alert("Revision requested successfully.");
        setRevisionNote("");
        fetchDeliveries();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to request revision.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while requesting revision.");
    } finally {
      setRequesting(false);
    }
  };

  const latestDelivery = deliveries.length > 0 ? deliveries[0] : null;
  const previousDeliveries = deliveries.slice(1);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Submit Delivery Form (Freelancer Only) */}
      {isFreelancer && (!latestDelivery || latestDelivery.status === "revision_requested") && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center">
              <Upload className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-900">
                {latestDelivery?.status === "revision_requested" ? "Submit Revised Delivery" : "Submit Delivery"}
              </h3>
              <p className="text-xs text-gray-500 font-bold">Upload your completed work</p>
            </div>
          </div>

          {latestDelivery?.status === "revision_requested" && latestDelivery.revision_note && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-amber-900 mb-1">Revision Requested</p>
                  <p className="text-sm text-amber-700">{latestDelivery.revision_note}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmitDelivery} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-3 uppercase tracking-widest">
                Project Files (ZIP) *
              </label>
              <input
                id="file-input"
                type="file"
                accept=".zip"
                onChange={handleFileChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent transition"
                required
              />
              {zipFile && (
                <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                  <FileArchive className="w-4 h-4" />
                  <span className="font-bold">{zipFile.name}</span>
                  <span className="text-xs text-gray-400">({(zipFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-3 uppercase tracking-widest">
                Live Website URL (Optional)
              </label>
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-3 uppercase tracking-widest">
                Delivery Message
              </label>
              <textarea
                value={deliveryMessage}
                onChange={(e) => setDeliveryMessage(e.target.value)}
                placeholder="Describe what you've delivered and any important notes..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent transition resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl text-sm font-bold hover:bg-black transition shadow-lg shadow-gray-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Submit Delivery
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Latest Delivery Card */}
      {latestDelivery && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-gray-900 p-8 text-white">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider">
                    Delivery v{latestDelivery.version}
                  </h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      latestDelivery.status === 'approved' ? 'bg-emerald-400' :
                      latestDelivery.status === 'revision_requested' ? 'bg-amber-400 animate-pulse' :
                      'bg-blue-400 animate-pulse'
                    }`} />
                    <p className="text-[10px] font-bold opacity-60 uppercase tracking-tight">
                      {latestDelivery.status.replace('_', ' ')}
                    </p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase opacity-60 tracking-widest mb-1">Submitted</p>
                <p className="text-xs font-bold">
                  {new Date(latestDelivery.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {latestDelivery.message && (
              <div className="mb-6 p-4 bg-white/5 rounded-2xl border border-white/10">
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
                  <p className="text-sm leading-relaxed opacity-90">{latestDelivery.message}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                <FileArchive className="w-5 h-5 text-white/60" />
                <div className="flex-1">
                  <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">ZIP File</p>
                  <p className="text-sm font-bold">{latestDelivery.file_name}</p>
                </div>
                {(isClient || isFreelancer) && (
                  <button
                    onClick={() => handleDownload(latestDelivery.id)}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                )}
              </div>

              {latestDelivery.live_url && (
                <a
                  href={latestDelivery.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition group"
                >
                  <ExternalLink className="w-5 h-5 text-white/60 group-hover:text-white transition" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Live Website</p>
                    <p className="text-sm font-bold truncate">{latestDelivery.live_url}</p>
                  </div>
                </a>
              )}
            </div>
          </div>

          {/* Client Actions */}
          {isClient && latestDelivery.status === "pending" && (
            <div className="p-8 bg-white space-y-4">
              <button
                onClick={() => handleAcceptDelivery(latestDelivery.id)}
                disabled={accepting}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl text-sm font-bold hover:from-emerald-700 hover:to-teal-700 transition shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {accepting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Accept Delivery & Complete Project
                  </>
                )}
              </button>

              <div className="space-y-3">
                <textarea
                  value={revisionNote}
                  onChange={(e) => setRevisionNote(e.target.value)}
                  placeholder="Explain what needs to be changed..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent transition resize-none"
                />
                <button
                  onClick={() => handleRequestRevision(latestDelivery.id)}
                  disabled={requesting || !revisionNote.trim()}
                  className="w-full py-4 bg-white text-amber-600 border border-amber-200 rounded-2xl text-sm font-bold hover:bg-amber-50 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {requesting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <XCircle className="w-5 h-5" />
                      Request Revision
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Approved Status */}
          {latestDelivery.status === "approved" && (
            <div className="p-8 bg-emerald-50">
              <div className="flex items-center justify-center gap-3 p-5 rounded-2xl bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-sm font-black uppercase tracking-widest">Delivery Approved ✓</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Previous Deliveries */}
      {previousDeliveries.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <History className="w-5 h-5 text-gray-400" />
            <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Previous Versions</h4>
          </div>
          
          {previousDeliveries.map((delivery) => (
            <div key={delivery.id} className="bg-gray-50 rounded-2xl border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                    <Package className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Version {delivery.version}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(delivery.created_at).toLocaleDateString()} • {delivery.status.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDownload(delivery.id)}
                  className="px-3 py-2 bg-white hover:bg-gray-100 rounded-xl text-xs font-bold transition flex items-center gap-2 border border-gray-200"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
              
              {delivery.message && (
                <p className="text-sm text-gray-600 mt-3 p-3 bg-white rounded-xl border border-gray-100">
                  {delivery.message}
                </p>
              )}

              {delivery.revision_note && (
                <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <p className="text-xs font-bold text-amber-900 mb-1">Revision Note:</p>
                  <p className="text-sm text-amber-700">{delivery.revision_note}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!latestDelivery && !isFreelancer && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-gray-400" />
          </div>
          <h4 className="text-lg font-black text-gray-900 mb-2">No Deliveries Yet</h4>
          <p className="text-sm text-gray-500">The freelancer hasn't submitted any deliveries yet.</p>
        </div>
      )}
    </div>
  );
}
