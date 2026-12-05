import React, { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Shield, ArrowRight, Loader2, Lock, FileText } from "lucide-react";
import Header from "../components/header";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get("session_id");
  const contractId = searchParams.get("contract_id");
  const token = localStorage.getItem("auth_token");

  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(8);

  useEffect(() => {
    if (sessionId && contractId) {
      fetch(`http://127.0.0.1:8000/api/payments/success?session_id=${sessionId}&contract_id=${contractId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          setPaymentData(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [sessionId, contractId]);

  // Auto-redirect countdown
  useEffect(() => {
    if (!loading && paymentData) {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            navigate("/messages");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [loading, paymentData]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />

      <div className="flex-grow flex items-center justify-center p-6">
        <div className="max-w-lg w-full">
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-gray-400" />
              <p className="text-sm text-gray-500 font-bold">Verifying payment...</p>
            </div>
          ) : (
            <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl shadow-gray-200/50 border border-gray-100">
              {/* Success Header */}
              <div className="bg-gradient-to-br from-emerald-600 to-teal-600 p-10 text-center relative overflow-hidden">
                {/* Background pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-4 left-8 w-24 h-24 border-2 border-white rounded-full" />
                  <div className="absolute bottom-6 right-12 w-16 h-16 border-2 border-white rounded-full" />
                  <div className="absolute top-12 right-8 w-8 h-8 border-2 border-white rounded-full" />
                </div>

                <div className="relative">
                  <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                    <CheckCircle2 className="w-10 h-10 text-white" />
                  </div>
                  <h1 className="text-2xl font-black text-white tracking-tight mb-2">
                    Payment Successful!
                  </h1>
                  <p className="text-sm font-bold text-white/70">
                    Your funds have been secured in escrow
                  </p>
                </div>
              </div>

              {/* Details */}
              <div className="p-8 space-y-6">
                {paymentData?.contract && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-5 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center shrink-0">
                        <FileText className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Contract</p>
                        <p className="text-sm font-bold text-gray-900">#{paymentData.contract.id}</p>
                      </div>
                      <div className="ml-auto text-right">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</p>
                        <p className="text-lg font-black text-emerald-600">${paymentData.contract.agreed_price}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-2xl">
                      <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                      <p className="text-xs font-bold text-emerald-700">
                        Funds are held securely in escrow and will be released to the freelancer once you accept the deliverables.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <Shield className="w-4 h-4 text-gray-400 shrink-0" />
                      <p className="text-xs font-bold text-gray-500">
                        Protected by WorkLancer Escrow — your money is safe
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-4 space-y-3">
                  <Link
                    to="/messages"
                    className="w-full py-4 bg-gray-900 text-white rounded-2xl text-xs font-bold hover:bg-black transition shadow-lg shadow-gray-200 flex items-center justify-center gap-2"
                  >
                    Back to Messages
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <p className="text-[10px] text-center text-gray-400 font-bold">
                    Redirecting in {countdown} seconds...
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
