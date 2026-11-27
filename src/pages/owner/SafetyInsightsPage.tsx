import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, ShieldCheck, AlertTriangle, Award, CheckCircle2, Info } from 'lucide-react';

export const SafetyInsightsPage: React.FC = () => {
  const { user } = useAuth();
  const { challans, vehicles, owners } = useRoadWise();

  const myOwner =
    owners.find(
      o => o.ownerId === user?.ownerId || o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || owners[0];
  const myVehicles = myOwner
    ? vehicles.filter(v => v.ownerId === myOwner.ownerId || v.ownerName === myOwner.ownerName)
    : vehicles;
  const myChallans = challans.filter(c =>
    myVehicles.some(v => v.registrationNumber === c.vehicleRegistration) ||
    (myOwner && c.ownerName === myOwner.ownerName)
  );

  const totalViolations = myChallans.length;
  // Calculate educational score (base 100 minus penalty points)
  const safetyScore = Math.max(30, 100 - totalViolations * 6);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#252642] to-[#1a1b30] text-white rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10 max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8E4FA]/20 text-[#A99AE8] text-xs font-bold font-mono">
            <Sparkles className="w-3.5 h-3.5 text-[#A99AE8]" />
            CIVIC ROAD SAFETY INTELLIGENCE
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            RoadWise Driver Safety Insights
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Personalized behavioral driving insights, safety score trends, and preventative recommendations derived from your historical trip notices.
          </p>
        </div>

        {/* Big Score Dial Card */}
        <div className="relative z-10 p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center shrink-0 min-w-44">
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-300 block">CIVIC SAFETY SCORE</span>
          <div className="text-4xl font-black font-mono text-emerald-400 mt-1">
            {safetyScore} <span className="text-sm text-slate-400 font-sans font-normal">/ 100</span>
          </div>
          <span className="text-[11px] font-bold text-emerald-300 mt-0.5 block">Good Driver Tier</span>
        </div>
      </div>

      {/* Non-official Disclaimer */}
      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <span>
          <strong>Informational Advisory:</strong> RoadWise Safety Insights are non-official, educational simulations designed to foster safer road habits. They do not constitute official government demerit points, RTO driving assessments, or insurance rating scores.
        </span>
      </div>

      {/* Score Factors & Suggestions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-[#252642] text-sm">Violation Frequency</h4>
          <div className="text-2xl font-bold font-mono text-[#252642]">{totalViolations} Notices</div>
          <p className="text-xs text-slate-500 leading-relaxed">
            You have received {totalViolations} infraction notices across your registered vehicles. Maintaining 90 days without infractions awards a +5 bonus.
          </p>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-[#252642] text-sm">Top Risk Category</h4>
          <div className="text-xl font-bold text-[#252642]">Over-Speeding</div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Speed radar cameras recorded vehicle UP-16-JK-7890 at 116 km/h on Expressway Km 14. Keep speed under 100 km/h to avoid Section 183 charges.
          </p>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-[#252642] text-sm">Compliance Milestones</h4>
          <div className="text-xl font-bold text-emerald-600">PUC & Insured</div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Both your Creta and Jupiter two-wheeler hold up-to-date Pollution Under Control (PUC) certificates, protecting you from Section 190 penalties.
          </p>
        </div>
      </div>

      {/* Personalized Educational Recommendations */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-[#252642]">Personalized Road Safety Suggestions</h3>

        <div className="space-y-3">
          {[
            {
              title: 'Expressway Ramp Deceleration Awareness',
              desc: 'Highway interchange ramps often transition from 100 km/h to 50 km/h abruptly. Begin downshifting 300 meters prior to toll ramps to avoid automated radar camera triggers.'
            },
            {
              title: 'BIS Helmet Chinstrap Tightening',
              desc: 'Even when wearing a certified helmet, an unclipped or loose strap is penalized identically under Section 129 MV Act as it dislodges upon impact.'
            },
            {
              title: 'Seatbelt Contrast with Light Apparel',
              desc: 'When wearing beige or white linen shirts, ensure your diagonal seatbelt harness lies visibly across the chest to avoid optical sensor glare ambiguity during night drives.'
            }
          ].map((rec, i) => (
            <div key={i} className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/70 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h5 className="font-bold text-[#252642] text-xs">{rec.title}</h5>
                <p className="text-xs text-slate-600 leading-relaxed">{rec.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
