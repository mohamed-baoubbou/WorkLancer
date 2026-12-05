import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { 
  Send, 
  User, 
  Briefcase, 
  Clock, 
  Shield, 
  MessageSquare, 
  Info,
  ChevronRight,
  Loader2,
  DollarSign,
  Calendar,
  X,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  PackageCheck,
  CreditCard,
  Lock,
  Unlock,
  ArrowRight,
  Package
} from "lucide-react";
import Header from "../components/header";
import { socket } from "../socket";
import OfferDetails from "../components/OfferDetails";
import DeliverySection from "../components/DeliverySection";
import { useAuth } from "../contexts/AuthContext";

export default function ChatPage() {
  const { conv_id } = useParams();
  const { refreshUser } = useAuth();
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("chat");
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [contractPrice, setContractPrice] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [creatingContract, setCreatingContract] = useState(false);

  const messagesEndRef = useRef(null);
  const token = localStorage.getItem("auth_token");

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/me", {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setUser(data.user));

    fetchConversation();
  }, [conv_id]);

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages]);

  useEffect(() => {
    if (!conv_id) return;

    socket.emit("join_room", conv_id);

    socket.on("receive_message", (data) => {
      if (data.roomId === conv_id) {
        setConversation(prev => {
          if (!prev) return prev;
          if (prev.messages.some(m => m.id === data.message.id)) return prev;
          return {
            ...prev,
            messages: [...prev.messages, data.message]
          };
        });
      }
    });

    return () => {
      socket.off("receive_message");
    };
  }, [conv_id]);

  const fetchConversation = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/conversations/${conv_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setConversation(data.conversation);
      if (data.conversation?.proposal?.price_offer) {
          setContractPrice(data.conversation.proposal.price_offer);
      }

      // Refresh user data to update notification counts in header
      if (refreshUser) {
        refreshUser();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/messages/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          project_id: conversation.project_id,
          freelancer_id: conversation.freelancer_id,
          message: newMessage
        })
      });
      if (res.ok) {
        const data = await res.json();
        setNewMessage("");
        socket.emit("send_message", {
          roomId: conv_id,
          message: data.data
        });
        setConversation(prev => ({
          ...prev,
          messages: [...prev.messages, data.data]
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    setCreatingContract(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/contracts", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          project_id: conversation.project_id,
          freelancer_id: conversation.freelancer_id,
          agreed_price: contractPrice,
          start_date: startDate,
          end_date: endDate
        })
      });

      if (res.ok) {
        const data = await res.json();
        setIsContractModalOpen(false);
        // The API automatically creates a "contract" message
        // Let's refetch to get it or wait for socket (if implemented in backend controller)
        // For now, I'll fetch conversation again to sync
        fetchConversation();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingContract(false);
    }
  };

  const handleContractAction = async (id, action) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/contracts/${id}/${action}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        }
      });
      if (res.ok) {
        fetchConversation();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ── Payment Flow Functions ──────────────────────
  const [fundingContract, setFundingContract] = useState(false);
  const [submittingDeliverables, setSubmittingDeliverables] = useState(false);
  const [completingContract, setCompletingContract] = useState(false);

  const handleFundContract = async (contractId) => {
    setFundingContract(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/payments/checkout", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ contract_id: contractId })
      });
      const data = await res.json();
      if (res.ok && data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        alert(data.message || "Failed to initiate payment.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while initiating payment.");
    } finally {
      setFundingContract(false);
    }
  };

  const handleSubmitDeliverables = async (contractId) => {
    if (!confirm("Are you sure you want to submit your deliverables? The client will review your work.")) return;
    setSubmittingDeliverables(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/contracts/${contractId}/submit`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        }
      });
      if (res.ok) {
        fetchConversation();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to submit deliverables.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingDeliverables(false);
    }
  };

  const handleCompleteContract = async (contractId) => {
    if (!confirm("Are you sure you want to accept the deliverables and release payment to the freelancer? This action cannot be undone.")) return;
    setCompletingContract(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/contracts/${contractId}/complete`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        }
      });
      if (res.ok) {
        fetchConversation();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to complete contract.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCompletingContract(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <div className="flex-grow flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </div>
    );
  }

  if (!conversation) return null;

  const otherUser = user?.id === conversation.client_id ? conversation.freelancer : conversation.client;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />

      {/* Top Banner */}
      <div className="bg-white border-b border-gray-100 py-8">
        <div className="max-w-[1400px] mx-auto px-6">
          <nav className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
            <Link to="/" className="hover:text-gray-900 transition">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/messages" className="hover:text-gray-900 transition">Messages</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-900 truncate">Conversation about {conversation.project?.title}</span>
          </nav>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Conversation about: {conversation.project?.title}
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-[1400px] mx-auto px-6 flex gap-8">
          <button 
            onClick={() => setActiveTab("chat")}
            className={`flex-1 py-4 border-b-2 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === "chat" 
                ? "border-gray-900 text-gray-900" 
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Conversation
          </button>
          <button 
            onClick={() => setActiveTab("offer")}
            className={`flex-1 py-4 border-b-2 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === "offer" 
                ? "border-gray-900 text-gray-900" 
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            <Info className="w-4 h-4" />
            Offer Details
          </button>
          {/* Show Deliveries tab if user is assigned freelancer or project owner */}
          {(user?.id === conversation.freelancer_id || user?.id === conversation.client_id) && (
            <button 
              onClick={() => setActiveTab("delivery")}
              className={`flex-1 py-4 border-b-2 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === "delivery" 
                  ? "border-gray-900 text-gray-900" 
                  : "border-transparent text-gray-400 hover:text-gray-600"
              }`}
            >
              <Package className="w-4 h-4" />
              Deliveries
            </button>
          )}
        </div>
      </div>

      <main className="flex-grow max-w-[1400px] w-full mx-auto py-8">
        <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-320px)] px-6">
          
          {/* Sidebar */}
          <div className="lg:w-80 shrink-0 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
            
            {/* Offer Card (Mini) */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Offer Details</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500">Proposed Budget</span>
                  <span className="text-sm font-black text-emerald-600">${conversation?.proposal?.price_offer || "0.00"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500">Duration</span>
                  <span className="text-sm font-black text-gray-900">{conversation?.proposal?.duration_days || "0"} Days</span>
                </div>
              </div>
            </div>

            {/* User Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">
                {user?.id === conversation.client_id ? "Freelancer" : "Project Owner"}
              </h3>
              <div className="flex items-center gap-4 mb-6">
                <img 
                  src={otherUser?.profile || "/profileUser.webP"} 
                  className="w-12 h-12 rounded-xl object-cover border border-gray-100"
                  alt=""
                />
                <div>
                  <h4 className="text-sm font-bold text-gray-900 leading-tight">
                    {otherUser?.name} {otherUser?.last_name}
                  </h4>
                  <p className="text-[11px] text-gray-500 font-bold mt-0.5">
                    {otherUser?.specialization || "Member"}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-400 transition flex items-center justify-center border border-gray-100">
                  <User className="w-4 h-4" />
                </button>
                <button className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-400 transition flex items-center justify-center border border-gray-100">
                  <Briefcase className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Actions */}
            {user?.id === conversation.client_id && (
              <div className="space-y-3">
                <button 
                    onClick={() => setIsContractModalOpen(true)}
                    className="w-full py-4 bg-gray-900 text-white rounded-2xl text-xs font-bold hover:bg-black transition shadow-lg shadow-gray-200"
                >
                  Create Contract
                </button>
                <button className="w-full py-4 bg-white text-gray-900 border border-gray-100 rounded-2xl text-xs font-bold hover:bg-gray-50 transition">
                  Decline Offer
                </button>
              </div>
            )}
          </div>

          {/* Conditional Rendering: Chat or Offer Details */}
          {activeTab === "chat" ? (
            <div className="flex-grow bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col overflow-hidden relative">
              {/* Chat History */}
              <div className="flex-grow overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="flex flex-col items-center mb-8">
                  <div className="px-4 py-1.5 bg-gray-50 rounded-full border border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Today
                  </div>
                </div>

                {conversation.messages?.map((msg) => {
                  const isMe = msg.sender_id === user?.id;
                  
                  if (msg.type === 'contract') {
                      const { contract_id, status, payment_status, price, project_title, start_date, end_date } = msg.metadata || {};

                      // Status dot color mapping
                      const statusColors = {
                        pending: 'bg-amber-400 animate-pulse',
                        active: 'bg-blue-400',
                        funded: 'bg-emerald-400',
                        submitted: 'bg-purple-400 animate-pulse',
                        completed: 'bg-emerald-400',
                        cancelled: 'bg-red-400',
                      };

                      // Payment status badge
                      const paymentBadge = {
                        unpaid: { bg: 'bg-gray-800', text: 'text-gray-300', icon: CreditCard, label: 'Awaiting Payment' },
                        paid: { bg: 'bg-emerald-900/50', text: 'text-emerald-400', icon: Lock, label: 'Funds in Escrow' },
                        released: { bg: 'bg-emerald-900/50', text: 'text-emerald-300', icon: Unlock, label: 'Payment Released' },
                        refunded: { bg: 'bg-red-900/50', text: 'text-red-400', icon: XCircle, label: 'Refunded' },
                      };
                      const pBadge = paymentBadge[payment_status] || paymentBadge.unpaid;
                      const PBadgeIcon = pBadge.icon;

                      return (
                        <div key={msg.id} className="flex flex-col items-center my-8">
                          <div className="max-w-md w-full bg-white border border-gray-100 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-gray-200/50">
                            <div className="bg-gray-900 p-8 text-white">
                              <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                                    <FileText className="w-6 h-6 text-white" />
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-black uppercase tracking-wider">Service Contract</h4>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      <div className={`w-1.5 h-1.5 rounded-full ${statusColors[status] || 'bg-gray-400'}`} />
                                      <p className="text-[10px] font-bold opacity-60 uppercase tracking-tight">{status}</p>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-[10px] font-bold uppercase opacity-60 tracking-widest mb-1">Fixed Price</p>
                                  <p className="text-2xl font-black text-emerald-400">${price}</p>
                                </div>
                              </div>

                              {/* Payment Status Badge */}
                              {status !== 'pending' && status !== 'cancelled' && (
                                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl ${pBadge.bg} mb-6`}>
                                  <PBadgeIcon className={`w-3.5 h-3.5 ${pBadge.text}`} />
                                  <span className={`text-[10px] font-black uppercase tracking-widest ${pBadge.text}`}>{pBadge.label}</span>
                                </div>
                              )}

                              <div className="space-y-4 pt-6 border-t border-white/10">
                                <div>
                                  <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Project Title</p>
                                  <p className="text-sm font-bold text-white line-clamp-1">{project_title || conversation.project?.title}</p>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-6">
                                  <div>
                                    <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Start Date</p>
                                    <div className="flex items-center gap-2 text-xs font-bold">
                                      <Calendar className="w-3.5 h-3.5 text-white/40" />
                                      {start_date ? new Date(start_date).toLocaleDateString() : "Immediate"}
                                    </div>
                                  </div>
                                  <div>
                                    <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Deadline</p>
                                    <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                                      <Clock className="w-3.5 h-3.5" />
                                      {end_date ? new Date(end_date).toLocaleDateString() : "Flexible"}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="p-8 bg-white">
                              {/* ── PENDING: Freelancer can Accept/Reject ── */}
                              {!isMe && user?.id === conversation.freelancer_id && status === 'pending' ? (
                                <div className="flex gap-4">
                                  <button 
                                    onClick={() => handleContractAction(contract_id, 'accept')}
                                    className="flex-1 py-4 bg-gray-900 text-white rounded-2xl text-xs font-bold hover:bg-black transition shadow-lg shadow-gray-200 flex items-center justify-center gap-2 group"
                                  >
                                    <CheckCircle2 className="w-4 h-4 group-hover:scale-110 transition" />
                                    Accept Terms
                                  </button>
                                  <button 
                                    onClick={() => handleContractAction(contract_id, 'reject')}
                                    className="flex-1 py-4 bg-white text-red-600 border border-red-100 rounded-2xl text-xs font-bold hover:bg-red-50 transition flex items-center justify-center gap-2"
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Reject
                                  </button>
                                </div>

                              /* ── ACTIVE + UNPAID: Client can Fund ── */
                              ) : status === 'active' && (!payment_status || payment_status === 'unpaid') && user?.id === conversation.client_id ? (
                                <div className="space-y-3">
                                  <button 
                                    onClick={() => handleFundContract(contract_id)}
                                    disabled={fundingContract}
                                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl text-xs font-bold hover:from-indigo-700 hover:to-purple-700 transition shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 group"
                                  >
                                    {fundingContract ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4 group-hover:scale-110 transition" />}
                                    Fund Contract — Pay ${price}
                                  </button>
                                  <p className="text-[10px] text-center text-gray-400 font-bold">
                                    <Lock className="w-3 h-3 inline mr-1" />
                                    Secure payment via Stripe. Funds held in escrow until project completion.
                                  </p>
                                </div>

                              /* ── FUNDED: Freelancer can Submit Deliverables ── */
                              ) : status === 'funded' && user?.id === conversation.freelancer_id ? (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-emerald-50 text-emerald-600 text-xs font-black uppercase tracking-widest">
                                    <Lock className="w-4 h-4" />
                                    Funds Secured in Escrow
                                  </div>
                                  <button 
                                    onClick={() => handleSubmitDeliverables(contract_id)}
                                    disabled={submittingDeliverables}
                                    className="w-full py-4 bg-gray-900 text-white rounded-2xl text-xs font-bold hover:bg-black transition shadow-lg shadow-gray-200 flex items-center justify-center gap-2 group"
                                  >
                                    {submittingDeliverables ? <Loader2 className="w-4 h-4 animate-spin" /> : <PackageCheck className="w-4 h-4 group-hover:scale-110 transition" />}
                                    Submit Deliverables
                                  </button>
                                </div>

                              /* ── SUBMITTED: Client can Accept & Release Payment ── */
                              ) : status === 'submitted' && user?.id === conversation.client_id ? (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-purple-50 text-purple-600 text-xs font-black uppercase tracking-widest">
                                    <PackageCheck className="w-4 h-4" />
                                    Deliverables Ready for Review
                                  </div>
                                  <button 
                                    onClick={() => handleCompleteContract(contract_id)}
                                    disabled={completingContract}
                                    className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl text-xs font-bold hover:from-emerald-700 hover:to-teal-700 transition shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 group"
                                  >
                                    {completingContract ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlock className="w-4 h-4 group-hover:scale-110 transition" />}
                                    Accept & Release Payment
                                  </button>
                                  <p className="text-[10px] text-center text-gray-400 font-bold">
                                    This will transfer ${price} to the freelancer's wallet.
                                  </p>
                                </div>

                              /* ── COMPLETED: Show success ── */
                              ) : status === 'completed' ? (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-center gap-3 p-5 rounded-2xl bg-emerald-50 text-emerald-600 text-xs font-black uppercase tracking-widest">
                                    <CheckCircle2 className="w-5 h-5" />
                                    Contract Completed
                                  </div>
                                  <p className="text-[10px] text-center text-emerald-600 font-bold">
                                    ✅ Payment of ${price} has been released to the freelancer.
                                  </p>
                                </div>

                              /* ── DEFAULT STATUS DISPLAY ── */
                              ) : (
                                <div className={`flex items-center justify-center gap-3 p-5 rounded-2xl text-xs font-black uppercase tracking-widest ${
                                    status === 'active' ? "bg-blue-50 text-blue-600" 
                                    : status === 'funded' ? "bg-emerald-50 text-emerald-600" 
                                    : status === 'submitted' ? "bg-purple-50 text-purple-600" 
                                    : status === 'pending' ? "bg-gray-50 text-gray-400" 
                                    : "bg-red-50 text-red-600"
                                }`}>
                                    {status === 'active' ? <CheckCircle2 className="w-5 h-5" /> 
                                    : status === 'funded' ? <Lock className="w-5 h-5" /> 
                                    : status === 'submitted' ? <PackageCheck className="w-5 h-5" /> 
                                    : status === 'pending' ? <AlertCircle className="w-5 h-5" /> 
                                    : <XCircle className="w-5 h-5" />}
                                    Contract {status}
                                </div>
                              )}
                              
                              {status === 'active' && payment_status === 'paid' && (
                                <p className="text-[10px] text-center text-gray-400 font-bold mt-4 italic">
                                  Payment secured. Project is in progress.
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                  }

                  return (
                    <div key={msg.id} className={`flex items-start gap-4 ${isMe ? "flex-row-reverse" : ""}`}>
                      <img 
                        src={msg.sender?.profile || "/profileUser.webP"} 
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-gray-50"
                        alt=""
                      />
                      <div className={`max-w-[70%] ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                        <div className="flex items-center gap-3 mb-1.5 px-1">
                          <span className="text-xs font-bold text-gray-900">{msg.sender?.name} {msg.sender?.last_name}</span>
                          <span className="text-[10px] font-bold text-gray-400">
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                          isMe 
                            ? "bg-gray-900 text-white rounded-tr-none shadow-xl shadow-gray-100" 
                            : "bg-gray-50 text-gray-700 rounded-tl-none border border-gray-100"
                        }`}>
                          {msg.message}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-6 border-t border-gray-50 bg-white">
                <form onSubmit={handleSendMessage} className="flex gap-4">
                  <input 
                    type="text" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message here..."
                    className="flex-grow bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
                  />
                  <button 
                    type="submit"
                    disabled={!newMessage.trim() || sending}
                    className="w-14 h-14 bg-gray-900 text-white rounded-2xl flex items-center justify-center hover:bg-black transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-gray-200"
                  >
                    {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  </button>
                </form>
              </div>
            </div>
          ) : activeTab === "offer" ? (
              <div className="flex-grow">
                <OfferDetails conversation={conversation} otherUser={otherUser} user={user} />
              </div>
          ) : activeTab === "delivery" ? (
              <div className="flex-grow overflow-y-auto custom-scrollbar px-2">
                <DeliverySection 
                  projectId={conversation.project_id}
                  userId={user?.id}
                  clientId={conversation.client_id}
                  freelancerId={conversation.freelancer_id}
                  onProjectCompleted={fetchConversation}
                />
              </div>
          ) : null}

        </div>
      </main>

      {/* Contract Modal */}
      {isContractModalOpen && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
              <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
                  <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-900 text-white">
                      <div>
                        <h2 className="text-xl font-black tracking-tight">Create Service Contract</h2>
                        <p className="text-xs font-bold opacity-60 mt-1">Define the project terms</p>
                      </div>
                      <button onClick={() => setIsContractModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition">
                          <X className="w-6 h-6" />
                      </button>
                  </div>
                  <form onSubmit={handleCreateContract} className="p-8 space-y-6">
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Agreed Price ($)</label>
                          <div className="relative">
                            <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="number" 
                                required
                                value={contractPrice}
                                onChange={(e) => setContractPrice(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-12 pr-6 py-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-gray-900/5"
                                placeholder="0.00"
                            />
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Start Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input 
                                    type="date" 
                                    required
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-gray-900/5"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">End Date (Optional)</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input 
                                    type="date" 
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-gray-900/5"
                                />
                            </div>
                        </div>
                      </div>

                      <div className="pt-4 flex flex-col gap-3">
                          <button 
                            type="submit"
                            disabled={creatingContract}
                            className="w-full py-4 bg-gray-900 text-white rounded-2xl text-xs font-bold hover:bg-black transition shadow-xl shadow-gray-200 flex items-center justify-center gap-2"
                          >
                              {creatingContract ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                              Send Contract for Approval
                          </button>
                          <button 
                            type="button"
                            onClick={() => setIsContractModalOpen(false)}
                            className="w-full py-4 bg-white text-gray-400 rounded-2xl text-xs font-bold hover:bg-gray-50 transition"
                          >
                              Cancel
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
}
