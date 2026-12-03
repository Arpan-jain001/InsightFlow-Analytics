// frontend/src/organizer/components/PredictionsPanel.jsx  (NEW)
// Usage inside OrgAnalytics.jsx:  {activeTab === "predictions" && <PredictionsPanel projectId={selectedProj._id} />}
import { useEffect, useState, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { AlertTriangle, RefreshCw, BrainCircuit } from "lucide-react";
import RefreshButton from "../../components/ui/RefreshButton";

const BASE = import.meta.env.VITE_BACKEND_API_URL;
const hdr = () => ({ Authorization: `Bearer ${localStorage.getItem("accessToken")}` });
const BUCKET_COLORS = { low: "#e5484d", medium: "#e8912d", high: "#f67963" };

const PredictionsPanel = ({ projectId }) => {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (!projectId) return;
    setLoading(true); setErr("");
    try {
      const res = await fetch(`${BASE}/api/ml/predictions?projectId=${projectId}${refresh ? "&refresh=1" : ""}`, { headers: hdr() });
      const json = await res.json();
      if (json.success) setData(json.data); else setErr(json.message || "Predictions unavailable");
    } catch { setErr("Failed to reach prediction service"); }
    finally { setLoading(false); }
  }, [projectId]);

  useEffect(() => { load(); }, [load]);

  if (err) return <div className="p-4 text-sm text-[#e5484d]">{err}</div>;
  if (!data) return <div className="p-4 text-sm text-[#8aa4c0]">{loading ? "Scoring visitors..." : "No data"}</div>;

  const buckets = data.buckets ? Object.entries(data.buckets).map(([k, v]) => ({ name: k, visitors: v })) : [];
  const drivers = (data.top_drivers || []).map((d) => ({ name: d.feature, value: Math.max(0, d.importance) }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-extrabold text-[#16132e] flex items-center gap-2"><BrainCircuit size={18} /> Retention Prediction</h2>
        <RefreshButton onClick={() => load(true)} loading={loading} label="Refresh" />
      </div>

      {data.model.is_synthetic && (
        <div className="flex gap-2 p-3 rounded border border-[#e8912d]/40 text-xs text-[#e8912d]">
          <AlertTriangle size={14} /> Model was trained on synthetic data. Predictions are illustrative only.
        </div>
      )}
      {!data.model.beats_baseline && (
        <div className="p-3 rounded border border-[#e8912d]/40 text-xs text-[#e8912d]">
          This model does not beat a simple "more page views = more likely to return" rule. Treat as low confidence.
        </div>
      )}

      {data.status !== "ok" ? (
        <p className="text-sm text-[#524f65]" role="status">
          {data.status === "no_data"
            ? "No usable events for this project. Open the tracked site and check Verify SDK."
            : data.status === "no_recent_visitors"
              ? "All observed visitors have completed their seven-day window. A new visitor’s first session can receive a score."
              : "Visitor predictions are currently unavailable."}
        </p>
      ) : (
        <>
          {data.counts.pending_scored < 30 && (
            <p className="text-xs text-[#e8912d]">Only {data.counts.pending_scored} recent visitors scored. Averages on so few visitors are not reliable; more traffic gives a meaningful result.</p>
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[#16132e]">
            <Stat label="Recent visitors scored" value={data.counts.pending_scored} />
            <Stat label="Avg. chance of returning (7d)" value={`${Math.round(data.avg_return_probability * 100)}%`} />
            <Stat label="Observed return rate (older)" value={data.observed_return_rate_7d == null ? "n/a" : `${Math.round(data.observed_return_rate_7d * 100)}%`} />
            <Stat label="Model test AUC" value={data.model.test_roc_auc.toFixed(2)} />
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <Card title="Return likelihood">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={buckets}><XAxis dataKey="name" stroke="#8aa4c0" /><YAxis stroke="#8aa4c0" /><Tooltip contentStyle={{ background:"#ffffff", border:"1px solid #ececf3", borderRadius:6, color:"#16132e", fontSize:12 }} labelStyle={{ color:"#16132e" }} itemStyle={{ color:"#16132e" }} cursor={{ fill:"rgba(255,255,255,0.05)" }} formatter={(v) => (typeof v === "number" ? Number(v.toFixed(4)) : v)} />
                  <Bar dataKey="visitors">{buckets.map((b) => <Cell key={b.name} fill={BUCKET_COLORS[b.name]} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card title="What drives retention (permutation importance)">
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={drivers} layout="vertical" margin={{ left: 10, right: 10 }}><XAxis type="number" stroke="#8aa4c0" /><YAxis type="category" dataKey="name" width={150} interval={0} tick={{ fontSize: 11 }} stroke="#8aa4c0" /><Tooltip contentStyle={{ background:"#ffffff", border:"1px solid #ececf3", borderRadius:6, color:"#16132e", fontSize:12 }} labelStyle={{ color:"#16132e" }} itemStyle={{ color:"#16132e" }} cursor={{ fill:"rgba(255,255,255,0.05)" }} formatter={(v) => (typeof v === "number" ? Number(v.toFixed(4)) : v)} />
                  <Bar dataKey="value" fill="#7b72d4" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <Card title="Segments (recent visitors)">
            {!(data.segments?.referrer_type || []).length && (
              <p className="text-xs text-[#8aa4c0]">Needs at least 5 recent visitors per traffic source to show segments.</p>
            )}
            {(data.segments?.referrer_type || []).map((s) => (
              <div key={s.segment} className="flex justify-between text-xs py-1 text-[#16132e]">
                <span>{s.segment} ({s.visitors})</span><span>{Math.round(s.avg_return_probability * 100)}%</span>
              </div>
            ))}
          </Card>
        </>
      )}
      <p className="text-[12.5px] text-[#8aa4c0]">
        {data.model.name} trained on {data.model.trained_on}. Label: {data.model.label}.
      </p>
    </div>
  );
};

const Stat = ({ label, value }) => (
  <div className="p-3 rounded border border-white/10"><p className="text-[12.5px] text-[#8aa4c0]">{label}</p><p className="text-xl font-extrabold">{value}</p></div>
);
const Card = ({ title, children }) => (
  <div className="p-4 rounded border border-white/10"><p className="text-xs text-[#8aa4c0] mb-2">{title}</p>{children}</div>
);

export default PredictionsPanel;