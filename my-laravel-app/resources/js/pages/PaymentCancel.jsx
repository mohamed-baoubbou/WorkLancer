import React from "react";
import { useSearchParams, Link } from "react-router-dom";
import { XCircle, ArrowLeft, RefreshCw } from "lucide-react";
import Header from "../components/header";

export default function PaymentCancel() {
  const [searchParams] = useSearchParams();
  const contractId = searchParams.get("contract_id");
  const token = localStorage.getItem("auth_token");

  // Clean up pending escrow on cancel
  React.useEffect(() => {
    if (contractId) {
      fetch(`http://127.0.0.1:8000/api/payments/cancel?contract_id=${contractId}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {});
    }
  }, [contractId]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />

      <div className="flex-grow flex items-center justify-center p-6">
        <div className="max-w-lg w-full">
          <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl shadow-gray-200/50 border border-gray-100">
            {/* Cancel Header */}
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-10 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-5">
                <div className="absolute top-4 left-8 w-24 h-24 border-2 border-white rounded-full" />
                <div className="absolute bottom-6 right-12 w-16 h-16 border-2 border-white rounded-full" />
              </div>

              <div className="relative">
                <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                  <XCircle className="w-10 h-10 text-red-400" />
                </div>
                <h1 className="text-2xl font-black text-white tracking-tight mb-2">
                  Payment Cancelled
                </h1>
                <p className="text-sm font-bold text-white/60">
                  No charges have been made to your account
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6">
              <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                <p className="text-sm text-gray-600 font-medium leading-relaxed">
                  Your payment was cancelled. The contract is still active and you can try funding it again at any time from the chat.
                </p>
              </div>

              <div className="space-y-3">
                <Link
                  to="/messages"
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl text-xs font-bold hover:bg-black transition shadow-lg shadow-gray-200 flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Messages
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
