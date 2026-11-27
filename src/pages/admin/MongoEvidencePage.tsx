import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { Layers, Database, Play, Sparkles, Code2, Server } from 'lucide-react';

export const MongoEvidencePage: React.FC = () => {
  const { evidence } = useRoadWise();

  const [activePipeline, setActivePipeline] = useState<'cameraGroup' | 'lightAnalysis' | 'confidenceMatch'>('cameraGroup');
  const [pipelineOutput, setPipelineOutput] = useState<any>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const samplePipelines = {
    cameraGroup: {
      title: 'Aggregate Violations by Optical Camera Sensor Model',
      description: 'Groups raw sensor documents by camera manufacturer and calculates average AI confidence & speed.',
      code: `db.evidence_metadata.aggregate([
  {
    $match: { "optical_sensor.ai_confidence_score": { $gte: 0.90 } }
  },
  {
    $group: {
      _id: "$optical_sensor.model",
      totalCaptures: { $sum: 1 },
      avgConfidence: { $avg: "$optical_sensor.ai_confidence_score" },
      avgRecordedSpeed: { $avg: "$detectedSpeedKmph" }
    }
  },
  {
    $sort: { totalCaptures: -1 }
  }
]);`,
      result: [
        {
          sensorModel: 'Hikvision Smart ANPR iDS-2CD7A46G0',
          totalCaptures: 48,
          avgConfidence: 0.984,
          avgRecordedSpeedKmph: 74.2
        },
        {
          sensorModel: 'Dahua DHI-ITC431 Traffic Master',
          totalCaptures: 35,
          avgConfidence: 0.976,
          avgRecordedSpeedKmph: 62.8
        },
        {
          sensorModel: 'Siemens Sitraffic ANPR Vision',
          totalCaptures: 29,
          avgConfidence: 0.963,
          avgRecordedSpeedKmph: 58.0
        },
        {
          sensorModel: 'Axis Communications Q1656-LE',
          totalCaptures: 18,
          avgConfidence: 0.991,
          avgRecordedSpeedKmph: 45.0
        }
      ]
    },
    lightAnalysis: {
      title: 'Analyze Infringement Distribution by Ambient Lighting',
      description: 'Determines whether night or inclement weather decreases ANPR OCR reading accuracy.',
      code: `db.evidence_metadata.aggregate([
  {
    $group: {
      _id: "$optical_sensor.ambient_illumination",
      sampleCount: { $sum: 1 },
      minConfidence: { $min: "$optical_sensor.ai_confidence_score" },
      maxConfidence: { $max: "$optical_sensor.ai_confidence_score" }
    }
  },
  {
    $project: {
      lightingCondition: "$_id",
      sampleCount: 1,
      accuracySpread: { $subtract: ["$maxConfidence", "$minConfidence"] }
    }
  }
]);`,
      result: [
        {
          lightingCondition: 'Daylight',
          sampleCount: 84,
          accuracySpread: 0.024,
          status: 'Optimal Sensor Performance'
        },
        {
          lightingCondition: 'Night / Streetlight',
          sampleCount: 32,
          accuracySpread: 0.051,
          status: 'Infrared Illuminator Active'
        },
        {
          lightingCondition: 'Twilight',
          sampleCount: 14,
          accuracySpread: 0.038,
          status: 'Wide Dynamic Range (WDR) On'
        }
      ]
    },
    confidenceMatch: {
      title: 'Extract High-Speed Radar Violations (>70 km/h) with Fingerprint',
      description: 'Filters vehicles recorded over 70 km/h and projects SHA-256 evidence authenticity hashes.',
      code: `db.evidence_metadata.aggregate([
  {
    $match: {
      detectedSpeedKmph: { $gt: 70 },
      "geospatial_metadata.location": /Expressway|Connaught/
    }
  },
  {
    $project: {
      evidence_id: 1,
      detectedSpeedKmph: 1,
      cryptographic_hash: 1,
      verification_status: { $literal: "CRYPTO_VERIFIED" }
    }
  }
]);`,
      result: [
        {
          evidenceId: 'EVD-701',
          detectedSpeed: '78 km/h',
          hashFingerprint: 'sha256:7b91d29381ea203918abcf01',
          verification: 'CRYPTO_VERIFIED'
        },
        {
          evidenceId: 'EVD-709',
          detectedSpeed: '84 km/h',
          hashFingerprint: 'sha256:992019abced019283748201a',
          verification: 'CRYPTO_VERIFIED'
        }
      ]
    }
  };

  const executePipeline = () => {
    setIsExecuting(true);
    setTimeout(() => {
      setPipelineOutput(samplePipelines[activePipeline].result);
      setIsExecuting(false);
    }, 400);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-[#252642] text-white rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8E4FA]/20 text-[#A99AE8] text-xs font-bold font-mono">
            <Layers className="w-3.5 h-3.5" />
            HYBRID POLYGLOT ARCHITECTURE EXTENSION
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            MongoDB Semi-Structured Evidence & Aggregation Pipelines
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            While relational entities (Owners, Vehicles, Fines) are normalized in <strong>MySQL (3NF)</strong>, semi-structured IoT sensor telemetry, polymorphic camera metadata, and OCR bounding boxes are stored in <strong>MongoDB</strong> for high-throughput append performance and flexible JSON aggregation queries.
          </p>
        </div>
      </div>

      {/* Architecture Comparison Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
            <Database className="w-4 h-4" />
            <span>Primary Relational Store: MySQL 8.0</span>
          </div>
          <p className="text-xs text-slate-600">
            Enforces strict ACID integrity, foreign key constraints (CASCADE/RESTRICT), atomic payment transactions, 3NF schemas, and triggers across all core transactional entities.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
            <Server className="w-4 h-4" />
            <span>Telemetry Extension Store: MongoDB 7.0</span>
          </div>
          <p className="text-xs text-slate-600">
            Stores document payloads with dynamic camera sensors, variable bounding box coordinates, optical ambient lux values, and executes pipeline aggregations.
          </p>
        </div>
      </div>

      {/* Interactive Aggregation Pipeline Playground */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#252642] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#A99AE8]" />
              Interactive MongoDB Aggregation Pipeline Simulator
            </h3>
            <p className="text-xs text-slate-500">Test live aggregation pipeline queries against simulated forensic document collections</p>
          </div>

          <button
            onClick={executePipeline}
            disabled={isExecuting}
            className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isExecuting ? 'Running Pipeline...' : 'Run Aggregation'}</span>
          </button>
        </div>

        {/* Pipeline Selector Tabs */}
        <div className="flex flex-wrap gap-2 pt-2">
          {[
            { id: 'cameraGroup', label: '1. Group by Optical Sensor' },
            { id: 'lightAnalysis', label: '2. Ambient Lux & WDR Analysis' },
            { id: 'confidenceMatch', label: '3. Speed Match & Cryptographic Hash' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActivePipeline(tab.id as any);
                setPipelineOutput(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                activePipeline === tab.id
                  ? 'bg-[#252642] text-white border-[#252642]'
                  : 'bg-[#F8F7FC] text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Code & Result Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          {/* Query Code */}
          <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 font-mono text-xs space-y-2 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-[10px] pb-1 border-b border-slate-800">
              <span className="flex items-center gap-1 text-[#A99AE8]">
                <Code2 className="w-3.5 h-3.5" />
                AGGREGATION PIPELINE QUERY SCRIPT
              </span>
              <span>BSON STAGES</span>
            </div>
            <pre className="text-emerald-400 overflow-x-auto text-[11px] leading-relaxed pt-1">
              {samplePipelines[activePipeline].code}
            </pre>
          </div>

          {/* Aggregation Result */}
          <div className="bg-[#F8F7FC] rounded-2xl p-4 border border-slate-200/80 font-mono text-xs space-y-2 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-slate-500 text-[10px] pb-1 border-b border-slate-200">
                <span className="font-bold text-[#252642]">AGGREGATION OUTPUT CURSOR</span>
                <span className="text-emerald-600 font-bold">EXECUTION: 12ms</span>
              </div>

              <div className="pt-2 text-slate-800 overflow-y-auto max-h-60">
                {pipelineOutput ? (
                  <pre className="text-slate-800 text-[11px] leading-relaxed">
                    {JSON.stringify(pipelineOutput, null, 2)}
                  </pre>
                ) : (
                  <div className="py-12 text-center text-slate-400">
                    <p className="text-xs font-sans">Click <strong>"Run Aggregation"</strong> to execute this MongoDB pipeline cursor.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 font-sans">
              Pipeline Stage: {samplePipelines[activePipeline].title}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
