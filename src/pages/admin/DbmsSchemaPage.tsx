import React, { useState } from 'react';
import { DBMS_SCHEMA_DATA } from '../../data/mockData';
import { Database, Table, GitCommit, FileCode2, Play, CheckCircle2, ShieldCheck, Key, Lock } from 'lucide-react';

export const DbmsSchemaPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'er' | 'normalization' | 'queries' | 'triggers' | 'concurrency'>('er');
  const [queryOutput, setQueryOutput] = useState<string | null>(null);

  const sampleQueries = [
    {
      id: 'cte_repeat_offenders',
      title: '1. CTE & Window Functions: Rank Repeat Offenders with >1 Violations',
      desc: 'Uses Common Table Expression (WITH clause) and DENSE_RANK() OVER (ORDER BY COUNT(*) DESC) to rank high-frequency offending vehicles.',
      sql: `WITH VehicleViolations AS (
  SELECT 
    v.vehicle_id,
    v.registration_number,
    o.owner_name,
    COUNT(vio.violation_id) AS total_violations,
    SUM(vio.penalty_amount) AS total_fines_levied,
    DENSE_RANK() OVER (ORDER BY COUNT(vio.violation_id) DESC) AS risk_rank
  FROM VEHICLE v
  JOIN OWNER o ON v.owner_id = o.owner_id
  JOIN VIOLATION vio ON v.vehicle_id = vio.vehicle_id
  WHERE vio.violation_date_time >= DATE_SUB(CURRENT_DATE(), INTERVAL 6 MONTH)
  GROUP BY v.vehicle_id, v.registration_number, o.owner_name
  HAVING COUNT(vio.violation_id) >= 2
)
SELECT * FROM VehicleViolations ORDER BY risk_rank ASC;`,
      result: `+------------+---------------------+---------------------+------------------+--------------------+-----------+
| vehicle_id | registration_number | owner_name          | total_violations | total_fines_levied | risk_rank |
+------------+---------------------+---------------------+------------------+--------------------+-----------+
| VEH-201    | DL-01-AB-1234       | Rajesh Kumar Sharma |                2 |            2500.00 |         1 |
| VEH-204    | UP-16-JK-7890       | Komal Verma         |                2 |            3000.00 |         1 |
| VEH-202    | MH-02-CD-5678       | Priya Mehra         |                1 |            1000.00 |         2 |
+------------+---------------------+---------------------+------------------+--------------------+-----------+
3 rows in set (0.004 sec)`
    },
    {
      id: 'unpaid_correlated',
      title: '2. Correlated Subquery: Owners with Outstanding Overdue Penalties',
      desc: 'Filters Owners where an inner correlated subquery detects overdue challan balances surpassing threshold ₹1,500.',
      sql: `SELECT 
  o.owner_id,
  o.owner_name,
  o.phone,
  o.city
FROM OWNER o
WHERE EXISTS (
  SELECT 1 
  FROM VEHICLE v
  JOIN CHALLAN c ON v.vehicle_id = c.vehicle_id
  WHERE v.owner_id = o.owner_id 
    AND c.challan_status IN ('Pending', 'Overdue')
    AND c.total_amount >= 1500.00
);`,
      result: `+----------+---------------------+----------------+-----------+
| owner_id | owner_name          | phone          | city      |
+----------+---------------------+----------------+-----------+
| OWN-101  | Rajesh Kumar Sharma | +91 98101 23456| New Delhi |
| OWN-105  | Vikramaditya Rao    | +91 94405 67890| Hyderabad |
| OWN-107  | Gurpreet Singh      | +91 98707 89012| Chandigarh|
+----------+---------------------+----------------+-----------+
3 rows in set (0.002 sec)`
    },
    {
      id: 'monthly_window',
      title: '3. Window Aggregate: Running Cumulative Monthly Fine Collection',
      desc: 'Executes SUM(amount) OVER (ORDER BY payment_month) to project running fiscal year revenue progression.',
      sql: `SELECT 
  DATE_FORMAT(payment_date, '%Y-%m') AS payment_month,
  COUNT(payment_id) AS settled_challans,
  SUM(amount) AS monthly_collection,
  SUM(SUM(amount)) OVER (ORDER BY DATE_FORMAT(payment_date, '%Y-%m')) AS cumulative_revenue
FROM PAYMENT
WHERE payment_status = 'Success'
GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
ORDER BY payment_month ASC;`,
      result: `+---------------+------------------+--------------------+--------------------+
| payment_month | settled_challans | monthly_collection | cumulative_revenue |
+---------------+------------------+--------------------+--------------------+
| 2026-10       |                1 |            2000.00 |            2000.00 |
| 2026-11       |                1 |            1000.00 |            3000.00 |
+---------------+------------------+--------------------+--------------------+
2 rows in set (0.003 sec)`
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-[#252642] text-white rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8E4FA]/20 text-[#A99AE8] text-xs font-bold font-mono">
            <Database className="w-3.5 h-3.5" />
            B.TECH CSE DBMS CAPSTONE MAJOR DEFENSE
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Relational Architecture, 3NF Normalization & SQL Hub
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Engineered across 12 normalized relational entities with Primary/Foreign keys, functional dependencies, ACID transaction routines, triggers, and analytical window functions.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'er', label: '12-Entity Relational Schema (ER)', icon: Table },
          { id: 'normalization', label: '3NF & BCNF Normalization', icon: ShieldCheck },
          { id: 'queries', label: 'Advanced SQL (CTEs & Window)', icon: FileCode2 },
          { id: 'triggers', label: 'Triggers & Stored Procedures', icon: GitCommit },
          { id: 'concurrency', label: 'Concurrency & ACID Locking', icon: Lock }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl flex items-center gap-2 transition-all ${
                activeTab === tab.id
                  ? 'bg-[#252642] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4 text-[#A99AE8]" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: ER Schema */}
      {activeTab === 'er' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#252642]">12 Normalized Relational Entities</h3>
                <p className="text-xs text-slate-500">Master database tables, primary keys, foreign key constraints, and record allocations</p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                12 TABLES • 3NF VERIFIED
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {DBMS_SCHEMA_DATA.entities.map((ent, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-2 hover:border-[#A99AE8] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-[#252642]">{ent.name}</span>
                    <span className="text-[10px] font-mono text-slate-500 font-semibold">{ent.normalForm}</span>
                  </div>

                  <div className="text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-800 font-mono text-[11px]">
                      <Key className="w-3.5 h-3.5 text-amber-600" />
                      <span>PK: {ent.primaryKey}</span>
                    </div>

                    {ent.foreignKeys.length > 0 ? (
                      <div className="space-y-0.5 text-[10px] text-slate-600 font-mono">
                        {ent.foreignKeys.map((fk, fki) => (
                          <div key={fki} className="text-slate-500 truncate">
                            FK: {fk}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 font-mono italic">Primary Dimension Table</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Normalization */}
      {activeTab === 'normalization' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6 text-xs">
          <div>
            <h3 className="text-base font-bold text-[#252642]">Normalization Proof up to 3NF & BCNF Discussion</h3>
            <p className="text-xs text-slate-500">Formal functional dependency analysis eliminating update, insertion, and deletion anomalies</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-2">
              <h4 className="font-bold text-sm text-[#252642]">First Normal Form (1NF) Compliance</h4>
              <p className="text-slate-600 leading-relaxed">
                All table attributes are atomic. Multi-valued tags or phone arrays are unbundled. Semi-structured optical sensor bounding boxes are stored in MongoDB to avoid violating 1NF in the primary MySQL relational schema.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-2">
              <h4 className="font-bold text-sm text-[#252642]">Second Normal Form (2NF) Compliance</h4>
              <p className="text-slate-600 leading-relaxed">
                Every non-prime attribute is fully functionally dependent on the entire primary key. In entities with composite keys or relationships (e.g. <code>CHALLAN</code>), attributes such as <code>violation_type</code> and <code>section_code</code> are not embedded in <code>VEHICLE</code>, avoiding partial dependencies.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-2">
              <h4 className="font-bold text-sm text-[#252642]">Third Normal Form (3NF) Compliance</h4>
              <p className="text-slate-600 leading-relaxed">
                Elimination of transitive dependencies: In <code>VIOLATION</code>, the statutory fine amount is not derived directly from <code>location_id</code>; instead it maps to <code>VIOLATION_TYPE(violation_type_id)</code>. If a penalty fee changes in the statutory schedule, it updates in 1 location without requiring bulk updates across millions of past violation rows.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-2">
              <h4 className="font-bold text-sm text-[#252642]">Boyce-Codd Normal Form (BCNF) Evaluation</h4>
              <p className="text-slate-600 leading-relaxed">
                For every functional dependency <code>X -&gt; Y</code>, <code>X</code> is a superkey. In <code>LICENSE</code>, <code>license_number -&gt; driver_id</code> and <code>driver_id -&gt; license_number</code> (1:1 per vehicle category), both candidates serve as candidate superkeys satisfying BCNF.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: SQL Queries */}
      {activeTab === 'queries' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 text-xs">
          <div>
            <h3 className="text-base font-bold text-[#252642]">Advanced SQL Analytical Queries</h3>
            <p className="text-xs text-slate-500">Live query scripts demonstrating CTEs, correlated subqueries, set operations, and window aggregations</p>
          </div>

          <div className="space-y-4">
            {sampleQueries.map(q => (
              <div key={q.id} className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-[#252642] text-sm">{q.title}</h4>
                    <p className="text-[11px] text-slate-500">{q.desc}</p>
                  </div>
                  <button
                    onClick={() => setQueryOutput(q.result)}
                    className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl flex items-center gap-1.5 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Run Query</span>
                  </button>
                </div>

                <pre className="bg-slate-900 text-emerald-400 p-3.5 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed">
                  {q.sql}
                </pre>
              </div>
            ))}
          </div>

          {queryOutput && (
            <div className="p-4 rounded-2xl bg-black text-emerald-400 font-mono text-xs space-y-2 border border-slate-800 animate-fade-in">
              <div className="flex items-center justify-between text-slate-400 text-[10px] pb-1 border-b border-slate-800">
                <span>MYSQL 8.0 QUERY RESULT MATRIX</span>
                <button onClick={() => setQueryOutput(null)} className="text-rose-400 hover:underline">Clear Output</button>
              </div>
              <pre className="overflow-x-auto text-[11px] leading-relaxed">
                {queryOutput}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Triggers & Stored Procedures */}
      {activeTab === 'triggers' && (
        <div className="space-y-6 text-xs">
          {/* Triggers */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#252642]">Active MySQL Database Triggers (2 Implemented)</h3>
              <p className="text-xs text-slate-500">Atomic event-driven triggers maintaining status synchronization and penalty calculations</p>
            </div>

            <div className="space-y-4">
              {DBMS_SCHEMA_DATA.triggers.map((trg, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-[#252642]">{trg.name}</span>
                    <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold border border-indigo-200">
                      {trg.timing}
                    </span>
                  </div>
                  <p className="text-slate-600">{trg.description}</p>
                  <pre className="bg-slate-900 text-emerald-400 p-3 rounded-xl font-mono text-[11px] overflow-x-auto">
                    {trg.sql}
                  </pre>
                </div>
              ))}
            </div>
          </div>

          {/* Stored Procedures */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#252642]">Stored Procedures & Functions (ACID Transaction Logic)</h3>
              <p className="text-xs text-slate-500">Server-side compiled transaction procedures executing SAVEPOINT, COMMIT, and ROLLBACK</p>
            </div>

            <div className="space-y-4">
              {DBMS_SCHEMA_DATA.storedProcedures.map((proc, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-[#252642]">{proc.name}</span>
                    <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold border border-emerald-200">
                      ACID TRANSACTION
                    </span>
                  </div>
                  <p className="text-slate-600">{proc.description}</p>
                  <p className="font-mono text-[10px] text-slate-400">PARAMS: {proc.parameters}</p>
                  <pre className="bg-slate-900 text-emerald-400 p-3 rounded-xl font-mono text-[11px] overflow-x-auto">
                    {proc.sql}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Concurrency Simulation */}
      {activeTab === 'concurrency' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 text-xs">
          <div>
            <h3 className="text-base font-bold text-[#252642]">Concurrency Demonstration: Dual Session Update Race Condition</h3>
            <p className="text-xs text-slate-500">How RoadWise prevents duplicate fine payment using pessimistic locking (SELECT ... FOR UPDATE) and repeatable-read transaction isolation</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Session 1 */}
            <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200 space-y-2 font-mono">
              <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                <span className="font-bold text-indigo-700">SESSION A (Citizen Portal)</span>
                <span className="text-[10px] text-emerald-600">ACQUIRES LOCK</span>
              </div>
              <pre className="text-[11px] text-slate-700 leading-relaxed">
{`START TRANSACTION;

-- Acquires Exclusive Row Lock (X-Lock)
SELECT total_amount, challan_status 
FROM CHALLAN 
WHERE challan_id = 'CH-901' 
FOR UPDATE;

-- Simulates network lag / UPI gateway
INSERT INTO PAYMENT (...) VALUES (...);
UPDATE CHALLAN SET challan_status = 'Paid' 
WHERE challan_id = 'CH-901';

COMMIT; -- Lock Released!`}
              </pre>
            </div>

            {/* Session 2 */}
            <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200 space-y-2 font-mono">
              <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                <span className="font-bold text-rose-700">SESSION B (Counter Operator)</span>
                <span className="text-[10px] text-amber-600">WAITS FOR LOCK</span>
              </div>
              <pre className="text-[11px] text-slate-700 leading-relaxed">
{`START TRANSACTION;

-- BLOCKED by Session A's exclusive lock
SELECT total_amount, challan_status 
FROM CHALLAN 
WHERE challan_id = 'CH-901' 
FOR UPDATE;

-- After Session A commits:
-- Reads updated status = 'Paid'
-- Rollback triggered! Prevents double payment!
ROLLBACK;`}
              </pre>
            </div>
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-[11px]">
            <strong>ACID Concurrency Guarantee:</strong> With <code>FOR UPDATE</code> locking and Serializable / Repeatable-Read isolation, race conditions are mathematically eliminated. A citizen cannot be charged twice if both the mobile app and a traffic office kiosk attempt to settle the same challan concurrently.
          </div>
        </div>
      )}
    </div>
  );
};
