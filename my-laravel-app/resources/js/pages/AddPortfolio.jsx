import React from "react";
import Header from "../components/header";
import Portfolio from "../components/portfolio";
import { Briefcase, Info, Lightbulb, TrendingUp } from "lucide-react";

export default function AddPortfolio() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />

      <main className="flex-grow pt-12 pb-20">
        <div className="max-w-[1400px] mx-auto px-4">
          
          {/* Header Section */}
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">
              Add Your Best Work
            </h1>
            <p className="text-gray-500 font-medium">
              Showcase your projects to attract more clients and build trust.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-10 items-start">
            
            {/* Left Column: Tips & Info */}
            <aside className="w-full lg:w-5/12 space-y-6 order-2 lg:order-1">
              
              {/* Tip Card 1 */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 mb-6">
                  <Lightbulb className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Why a Portfolio Matters?</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Your portfolio is your silent salesperson. Clients are 80% more likely to hire a freelancer who has a complete and high-quality portfolio.
                </p>
              </div>

              {/* Tip Card 2 */}
              <div className="bg-gray-900 rounded-3xl p-8 text-white shadow-xl">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white mb-6">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold mb-3">Boost Your Income</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  High-quality project descriptions and clear images help you stand out. Mention the tools you used and the problems you solved.
                </p>
              </div>

              {/* Quick Info */}
              <div className="bg-blue-50 rounded-3xl p-8 border border-blue-100">
                <div className="flex items-center gap-3 text-blue-700 mb-4">
                  <Info className="w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-widest">Quick Tips</span>
                </div>
                <ul className="space-y-3">
                  <li className="flex gap-3 text-sm text-blue-900/70 font-medium">
                    <span className="text-blue-500">•</span>
                    Use high-resolution images (PNG or JPG).
                  </li>
                  <li className="flex gap-3 text-sm text-blue-900/70 font-medium">
                    <span className="text-blue-500">•</span>
                    List at least 3-5 core skills per project.
                  </li>
                  <li className="flex gap-3 text-sm text-blue-900/70 font-medium">
                    <span className="text-blue-500">•</span>
                    Attach project files for more depth.
                  </li>
                </ul>
              </div>

            </aside>

            {/* Right Column: The Form */}
            <div className="w-full lg:w-7/12 order-1 lg:order-2">
              <div className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-2xl shadow-gray-200/50">
                <div className="bg-gray-50 px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-white">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-gray-900">New Project</span>
                   </div>
                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-white px-3 py-1.5 rounded-full border border-gray-200">
                      Step 1 of 1
                   </span>
                </div>
                <div className="p-2">
                  <Portfolio isStandalone={true} />
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
