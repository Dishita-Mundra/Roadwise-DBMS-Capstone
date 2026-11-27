import React, { useState } from 'react';
import {
  Shield,
  Search,
  ArrowRight,
  Camera,
  Scale,
  CreditCard,
  BarChart3,
  Sparkles,
  Database,
  Wallet,
} from 'lucide-react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface LandingPageProps {
  onNavigate: (page: string) => void;
  onOpenCheckChallanWithQuery?: (query: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onOpenCheckChallanWithQuery,
}) => {
  const { publicStats } = useRoadWise();
  const { isAuthenticated, user } = useAuth();

  const [searchVal, setSearchVal] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchVal.trim()) return;
    if (onOpenCheckChallanWithQuery) {
      onOpenCheckChallanWithQuery(searchVal.trim());
    }
  };

  const handlePortalAccess = (targetRole: UserRole) => {
    if (isAuthenticated && user?.role === targetRole) {
      onNavigate(
        targetRole === 'admin'
          ? 'admin-dashboard'
          : targetRole === 'officer'
          ? 'officer-dashboard'
          : 'owner-dashboard'
      );
      return;
    }
    onNavigate(
      targetRole === 'admin'
        ? 'login-admin'
        : targetRole === 'officer'
        ? 'login-officer'
        : 'login-owner'
    );
  };

  const sampleSearchQueries = [
    { label: 'Car (Delhi)', query: 'DL-01-AB-1234' },
    { label: 'SUV (Mumbai)', query: 'MH-02-CD-5678' },
    { label: 'Two-Wheeler (Noida)', query: 'UP-16-AB-3344' },
    { label: 'Challan Ref', query: 'RW-2026-CH-8491' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#252642]">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200/60 bg-gradient-to-b from-white via-white to-[#F8F7FC]">
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-to-tr from-[#E8E4FA]/60 via-[#A99AE8]/20 to-transparent blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8E4FA] text-[#252642] text-xs font-bold border border-[#A99AE8]/40 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#252642]" />
              <span>DBMS Major Capstone Presentation • Full-Stack Architecture</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#252642] leading-[1.12]">
              Smarter Traffic Management Starts Here.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              One intelligent platform to manage traffic violations, digital challans, vehicle
              records and transparent dispute resolution with complete cryptographic accountability.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() =>
                  isAuthenticated && user
                    ? handlePortalAccess(user.role)
                    : onNavigate('login')
                }
                className="px-6 py-3.5 text-sm font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2"
              >
                <span>{isAuthenticated ? 'Open Your Portal' : 'Sign In to Portal'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById('quick-search-section');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 text-sm font-bold text-[#252642] bg-white hover:bg-[#F8F7FC] border border-slate-200 rounded-xl shadow-xs transition-colors flex items-center gap-2"
              >
                <Search className="w-4 h-4 text-[#A99AE8]" />
                <span>Check Your Challan</span>
              </button>

              <button
                onClick={() => onNavigate('register')}
                className="px-5 py-3.5 text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <span>Register Account</span>
              </button>
            </div>
          </div>

          {/* 2. Interactive Quick Challan Search Card */}
          <div id="quick-search-section" className="mt-14 max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/90 relative">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#E8E4FA] flex items-center justify-center text-[#252642]">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#252642]">Instant e-Challan Inquiry</h3>
                    <p className="text-[11px] text-slate-500">
                      Search by Vehicle Registration or Notice Reference Number
                    </p>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                  LIVE SERVER API
                </span>
              </div>

              <form onSubmit={handleSearchSubmit} className="space-y-3">
                <div className="relative">
                  <input
                    type="text"
                    value={searchVal}
                    onChange={(e) => setSearchVal(e.target.value)}
                    placeholder="Enter Vehicle Plate (e.g., DL-01-AB-1234) or Challan No."
                    className="w-full pl-4 pr-32 py-3.5 text-sm sm:text-base font-mono uppercase bg-[#F8F7FC] border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#A99AE8] text-[#252642] placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-2 bottom-2 px-5 bg-[#252642] hover:bg-[#1a1b30] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Sample One-Click Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-slate-500">
                  <span className="text-[11px] font-semibold text-slate-400">Try Sample:</span>
                  {sampleSearchQueries.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSearchVal(item.query);
                        if (onOpenCheckChallanWithQuery) onOpenCheckChallanWithQuery(item.query);
                      }}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-[#E8E4FA] text-slate-700 hover:text-[#252642] rounded-lg font-mono text-[11px] font-medium transition-colors"
                    >
                      {item.label} ({item.query})
                    </button>
                  ))}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Live System Statistics Counter */}
      <section className="py-12 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              REAL-TIME SYSTEM METRICS
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 rounded-2xl bg-[#F8F7FC]">
              <div className="text-3xl font-extrabold text-[#252642] font-mono">
                {publicStats.vehiclesCount}
              </div>
              <p className="text-xs font-medium text-slate-500 mt-1">Registered Motor Vehicles</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F7FC]">
              <div className="text-3xl font-extrabold text-[#252642] font-mono">
                {publicStats.violationsCount}
              </div>
              <p className="text-xs font-medium text-slate-500 mt-1">Violations Recorded</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F7FC]">
              <div className="text-3xl font-extrabold text-[#252642] font-mono">
                {publicStats.challansCount}
              </div>
              <p className="text-xs font-medium text-slate-500 mt-1">Digital Challans Issued</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F7FC]">
              <div className="text-3xl font-extrabold text-emerald-600 font-mono">
                ₹{publicStats.totalFinesSettled.toLocaleString('en-IN')}
              </div>
              <p className="text-xs font-medium text-slate-500 mt-1">Fine Recoveries Logged</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Core Platform Modules / Features */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#A99AE8]">
            Complete Enforcement Suite
          </h2>
          <h3 className="text-3xl font-extrabold text-[#252642] tracking-tight">
            Designed for Speed, Integrity, and Transparency
          </h3>
          <p className="text-sm text-slate-600">
            RoadWise digitizes every node in the urban traffic lifecycle—from real-time ANPR sensor
            detection to instant UPI fine settlement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Camera,
              title: 'Digital Evidence Vault',
              desc: 'High-speed camera snapshots, ANPR optical character recognition and cryptographic image timestamps permanently linked to each notice.',
              tag: 'NoSQL Extensible',
            },
            {
              icon: Wallet,
              title: 'Smart Vehicle Wallet',
              desc: 'Every registered vehicle receives an encrypted digital dossier containing registration records, PUC, insurance validity and violation logs.',
              tag: 'Driver Portal',
            },
            {
              icon: Scale,
              title: 'Fair Appeal Center',
              desc: 'Vehicle owners can contest wrongful challans by submitting dashcam proof and hospital receipts for magistrate adjudication.',
              tag: 'Due Process',
            },
            {
              icon: CreditCard,
              title: 'Atomic Payment Settlement',
              desc: 'Instant penalty settlement using UPI QR, Net Banking, or Debit Cards with immediate cryptographic receipt generation.',
              tag: 'ACID Guaranteed',
            },
            {
              icon: BarChart3,
              title: 'Violation Hotspot Insights',
              desc: 'Heatmap intelligence identifying high-risk intersections, over-speed corridors, and seasonal accident recurrence patterns.',
              tag: 'GIS Analytics',
            },
            {
              icon: Database,
              title: '12-Entity 3NF DBMS Architecture',
              desc: 'Built on normalized relational schemas with foreign key integrity, triggers, stored procedures, and window functions.',
              tag: 'College Capstone',
            },
          ].map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-[#252642] text-white flex items-center justify-center shadow-xs">
                    <Icon className="w-6 h-6 text-[#A99AE8]" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8E4FA] text-[#252642]">
                    {feat.tag}
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#252642]">{feat.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. How It Works - 5 Step Lifecycle */}
      <section className="py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#A99AE8]">
              End-to-End Workflow
            </h2>
            <h3 className="text-3xl font-extrabold text-[#252642]">How RoadWise Works</h3>
            <p className="text-sm text-slate-600">
              The 5-step lifecycle of a modern digital traffic violation notice.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                step: '01',
                title: 'Violation Recorded',
                desc: 'Speed radar or patrolling officer detects an infraction on public roads.',
              },
              {
                step: '02',
                title: 'Evidence Captured',
                desc: 'ANPR optical cameras record license plate, GPS location and high-res photo.',
              },
              {
                step: '03',
                title: 'Challan Generated',
                desc: 'Penalty calculated according to the Motor Vehicles Act with 30-day window.',
              },
              {
                step: '04',
                title: 'Owner Notified',
                desc: 'Digital notice delivered to owner via SMS, Email, and RoadWise Portal.',
              },
              {
                step: '05',
                title: 'Settle or Appeal',
                desc: 'Owner pays via instant UPI or submits photographic appeal for review.',
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-2"
              >
                <span className="text-2xl font-black font-mono text-[#A99AE8]">{step.step}</span>
                <h4 className="text-sm font-bold text-[#252642]">{step.title}</h4>
                <p className="text-xs text-slate-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Role Access Portals */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#252642] text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A99AE8]">
              Role-Based Access Control
            </span>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Dedicated Portals for Every Stakeholder
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in with your verified Administrator, Traffic Officer, or Vehicle Owner account
              to access protected enforcement workflows.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <button
                onClick={() => handlePortalAccess('admin')}
                className="p-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all group"
              >
                <div className="font-bold text-sm text-white group-hover:text-[#A99AE8] flex items-center justify-between">
                  <span>Administrator</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Full oversight, 12 entities, analytics, DB hub
                </p>
              </button>

              <button
                onClick={() => handlePortalAccess('officer')}
                className="p-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all group"
              >
                <div className="font-bold text-sm text-white group-hover:text-[#A99AE8] flex items-center justify-between">
                  <span>Traffic Officer</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Register violations, camera ANPR, patrol duties
                </p>
              </button>

              <button
                onClick={() => handlePortalAccess('owner')}
                className="p-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all group"
              >
                <div className="font-bold text-sm text-white group-hover:text-[#A99AE8] flex items-center justify-between">
                  <span>Vehicle Owner</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Vehicle wallet, pay fines, dispute appeals
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#252642] flex items-center justify-center text-white">
                <Shield className="w-4 h-4 text-[#A99AE8]" />
              </div>
              <span className="font-bold text-[#252642] text-base">RoadWise</span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              Better Roads, Smarter Rules, Safer Journeys. A next-generation civic technology
              platform for intelligent traffic compliance.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-[#252642] uppercase text-[11px] tracking-wider mb-3">
              Platform
            </h5>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('landing')} className="hover:text-[#252642]">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('rules')} className="hover:text-[#252642]">
                  Motor Vehicles Rules
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('login')} className="hover:text-[#252642]">
                  Portal Sign In
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('register')} className="hover:text-[#252642]">
                  Create Account
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-[#252642] uppercase text-[11px] tracking-wider mb-3">
              Civic Services
            </h5>
            <ul className="space-y-2">
              <li>
                <span>e-Challan Inquiry</span>
              </li>
              <li>
                <span>Simulated UPI Payment</span>
              </li>
              <li>
                <span>Dispute Hearing System</span>
              </li>
              <li>
                <span>Digital Evidence Vault</span>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-[#252642] uppercase text-[11px] tracking-wider mb-3">
              Notice
            </h5>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Designed as a College DBMS Capstone Project demonstration. All records and payments
              shown are simulations. No real financial or government legal transactions occur on
              this site.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400">
          <p>© 2026 RoadWise Traffic Enforcement System. Built for DBMS Capstone.</p>
          <p>Motor Vehicles Act 1988 Compliance • Express REST API & Firebase Auth</p>
        </div>
      </footer>
    </div>
  );
};
