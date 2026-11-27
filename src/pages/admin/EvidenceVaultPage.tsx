import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { Evidence } from '../../types';
import { Camera, Search, Filter, Eye, CheckCircle2, MapPin, Tag } from 'lucide-react';
import { Modal } from '../../components/common/Modal';

export const EvidenceVaultPage: React.FC = () => {
  const { evidence, violations } = useRoadWise();

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [activeModalEvidence, setActiveModalEvidence] = useState<Evidence | null>(null);

  const filtered = evidence.filter(e => {
    if (selectedType !== 'ALL' && e.evidenceType !== selectedType) return false;
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      e.evidenceId.toLowerCase().includes(term) ||
      e.cameraId.toLowerCase().includes(term) ||
      e.location.toLowerCase().includes(term) ||
      e.tags.some(t => t.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#A99AE8] font-mono">
            FORENSIC DIGITAL VAULT (EVIDENCE Entity)
          </span>
          <h2 className="text-2xl font-extrabold text-[#252642] tracking-tight mt-0.5">
            Digital Evidence & ANPR Optical Repository
          </h2>
          <p className="text-xs text-slate-500">
            Immutable repository of optical camera snapshots, radar speed measurements, and license plate OCR tags.
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-[#E8E4FA] text-[#252642] font-mono text-xs font-bold">
          {evidence.length} Forensic Records Archived
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by Camera ID, tag, location..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#F8F7FC] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#A99AE8]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-medium"
          >
            <option value="ALL">All Sensor Devices</option>
            <option value="High-Speed Camera">High-Speed Camera</option>
            <option value="ANPR Snapshot">ANPR Snapshot</option>
            <option value="Handheld Officer Photo">Handheld Officer Photo</option>
            <option value="CCTV Footage">CCTV Footage</option>
          </select>
        </div>
      </div>

      {/* Forensic Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(ev => {
          const matchedVio = violations.find(v => v.evidenceId === ev.evidenceId);
          return (
            <div
              key={ev.evidenceId}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                {/* Photo with Overlay */}
                <div className="relative h-48 bg-slate-900 overflow-hidden cursor-pointer" onClick={() => setActiveModalEvidence(ev)}>
                  <img
                    src={ev.fileUrl}
                    alt={ev.fileName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 brightness-95"
                  />
                  <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-xs text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded font-bold">
                    {ev.cameraId}
                  </div>
                  {ev.detectedSpeedKmph && (
                    <div className="absolute top-2 right-2 bg-rose-600/90 text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded shadow-xs">
                      {ev.detectedSpeedKmph} km/h
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] text-white bg-black/60 backdrop-blur-xs px-2 py-1 rounded">
                    <span className="font-mono">{ev.captureDateTime}</span>
                    <span className="text-emerald-300 font-bold">OCR: {ev.anprAccuracyPercent || 98.4}%</span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-slate-800">{ev.evidenceId}</span>
                    <span className="text-[10px] bg-slate-100 font-semibold text-slate-700 px-2 py-0.5 rounded">
                      {ev.evidenceType}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium line-clamp-2">
                    {ev.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{ev.location}</span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {ev.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-[#E8E4FA]/60 text-[#252642] font-semibold px-2 py-0.5 rounded-md"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="p-4 pt-0 border-t border-slate-100 flex items-center justify-between mt-2">
                <span className="text-[11px] font-mono text-slate-400 truncate">
                  {matchedVio ? `Notice: ${matchedVio.vehicleRegistration}` : ev.fileName}
                </span>
                <button
                  onClick={() => setActiveModalEvidence(ev)}
                  className="px-3 py-1.5 text-xs font-bold text-[#252642] hover:bg-[#E8E4FA] rounded-lg transition-colors flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect Metadata</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Forensic Inspection Modal */}
      <Modal
        isOpen={!!activeModalEvidence}
        onClose={() => setActiveModalEvidence(null)}
        title="Forensic Optical Sensor Dossier"
        subtitle={`Sensor Proof Ref: ${activeModalEvidence?.evidenceId}`}
        maxWidth="lg"
      >
        {activeModalEvidence && (
          <div className="space-y-4 text-xs">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 max-h-72">
              <img
                src={activeModalEvidence.fileUrl}
                alt="Optical capture"
                className="w-full h-64 object-cover"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8F7FC] p-4 rounded-xl border border-slate-200 font-mono">
              <div>
                <span className="text-slate-400 text-[10px] block">CAMERA SENSOR</span>
                <span className="font-bold text-[#252642]">{activeModalEvidence.cameraId}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">SENSOR CLASS</span>
                <span className="font-semibold text-slate-800">{activeModalEvidence.evidenceType}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">OCR ACCURACY</span>
                <span className="font-bold text-emerald-600">{activeModalEvidence.anprAccuracyPercent || 99}% MATCH</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">SPEED RECORDED</span>
                <span className="font-bold text-rose-600">{activeModalEvidence.detectedSpeedKmph ? `${activeModalEvidence.detectedSpeedKmph} km/h` : 'N/A'}</span>
              </div>
            </div>

            {/* MongoDB Semi-Structured Metadata View */}
            {activeModalEvidence.mongoMetadata && (
              <div className="bg-slate-900 text-white rounded-xl p-4 font-mono text-[11px] space-y-2">
                <div className="flex items-center justify-between text-slate-400 text-[10px]">
                  <span>MONGODB BSON DOCUMENT PAYLOAD</span>
                  <span className="text-emerald-400">COLLECTION: evidence_metadata</span>
                </div>
                <pre className="text-emerald-400 overflow-x-auto text-[10px] leading-relaxed">
{JSON.stringify({
  evidence_id: activeModalEvidence.evidenceId,
  violation_id: activeModalEvidence.violationId,
  optical_sensor: {
    model: activeModalEvidence.mongoMetadata.sensorMake,
    focal_length_mm: activeModalEvidence.mongoMetadata.focalLengthMm,
    ambient_illumination: activeModalEvidence.mongoMetadata.lightCondition,
    ai_confidence_score: activeModalEvidence.mongoMetadata.aiConfidenceScore
  },
  cryptographic_hash: activeModalEvidence.mongoMetadata.hashFingerprint,
  geospatial_metadata: {
    location: activeModalEvidence.location,
    timestamp: activeModalEvidence.captureDateTime
  }
}, null, 2)}
                </pre>
              </div>
            )}

            <div className="pt-2 text-right">
              <button
                onClick={() => setActiveModalEvidence(null)}
                className="px-4 py-2 text-xs font-bold text-white bg-[#252642] rounded-xl hover:bg-[#1a1b30]"
              >
                Close Dossier
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
