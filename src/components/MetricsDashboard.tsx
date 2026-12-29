import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ModalityId } from '../types';
import { REFERENCE_METRICS } from '../data/explainMedData';
import { CtScanSliceIcon, MriBrainIcon, XrayLungsIcon } from './MedicalIcons';

interface MetricsDashboardProps {
  modality: ModalityId;
  onChangeModality: (m: ModalityId) => void;
}

export function MetricsDashboard({ modality, onChangeModality }: MetricsDashboardProps) {
  const m = REFERENCE_METRICS[modality];
  const maxCell = Math.max(...m.confusionMatrix.flat());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1E293B] dark:text-slate-100">
            Evaluation Metrics Dashboard
          </h2>
          <p className="text-base text-[#64748B] dark:text-slate-400 mt-0.5">
<<<<<<< HEAD
            {m.dataset} · Replace with measured validation results before interpreting model performance.
=======
            {m.dataset} · Reference validation benchmarks from transfer-learning pipeline (train.py)
>>>>>>> c102804503d55645fded5cbb8525901c716bfad5
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#CCFBF1] dark:bg-slate-800 border border-[#99F6E4] dark:border-slate-700">
          {(['xray', 'mri', 'ct_scan'] as ModalityId[]).map((id) => {
            const Icon = id === 'xray' ? XrayLungsIcon : id === 'mri' ? MriBrainIcon : CtScanSliceIcon;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeModality(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  modality === id
                    ? 'bg-[#115E59] text-white shadow-sm'
                    : 'text-[#1E293B] dark:text-slate-300 hover:bg-white/75 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {id === 'xray' ? 'X-ray' : id === 'mri' ? 'MRI' : 'CT Scan'}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Accuracy', value: `${(m.accuracy * 100).toFixed(1)}%` },
          { label: 'Precision', value: `${(m.precision * 100).toFixed(1)}%` },
          { label: 'Recall', value: `${(m.recall * 100).toFixed(1)}%` },
          { label: 'F1 Score', value: `${(m.f1 * 100).toFixed(1)}%` },
          { label: 'AUC-ROC', value: m.aucRoc.toFixed(3) },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs"
          >
            <div className="text-sm font-medium text-[#64748B] dark:text-slate-400">{kpi.label}</div>
            <div className="mt-1 text-3xl font-semibold font-mono tabular-nums text-[#115E59] dark:text-teal-400">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* ROC Curve + Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              ROC Curve Comparison (AUC-ROC)
            </h3>
            <span className="text-sm font-mono tabular-nums px-2.5 py-0.5 rounded bg-[#CCFBF1] dark:bg-teal-950/50 text-[#115E59] dark:text-teal-400 font-semibold">
              Best AUC {m.aucRoc.toFixed(3)}
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={m.rocCurve} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
                <XAxis
                  dataKey="fpr"
                  type="number"
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(1)}
                  stroke="#64748B"
                  fontSize={12}
                  label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -4, fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(1)}
                  stroke="#64748B"
                  fontSize={12}
                  label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', fontSize: 11 }}
                />
                <Tooltip
                  formatter={(val: any) => Number(val).toFixed(3)}
                  contentStyle={{
                    backgroundColor: '#115E59',
                    borderColor: '#0D9488',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="resnet" name="ResNet50" stroke="#64748B" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="densenet" name="DenseNet121" stroke="#115E59" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="efficientnet" name="EfficientNet-B0" stroke="#0D9488" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              Confusion Matrix
            </h3>
            <span className="text-sm text-[#64748B] dark:text-slate-400">
              Rows: Actual · Columns: Predicted
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-left text-[#64748B] dark:text-slate-400 font-medium">Actual \ Pred</th>
                  {m.classes.map((cls) => (
                    <th key={cls} className="p-2 text-center font-semibold text-[#1E293B] dark:text-slate-200">
                      {cls}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {m.confusionMatrix.map((row, rIdx) => (
                  <tr key={m.classes[rIdx]}>
                    <td className="p-2 font-semibold text-[#1E293B] dark:text-slate-200 whitespace-nowrap">
                      {m.classes[rIdx]}
                    </td>
                    {row.map((val, cIdx) => {
                      const intensity = maxCell > 0 ? val / maxCell : 0;
                      const isDiag = rIdx === cIdx;
                      return (
                        <td key={cIdx} className="p-1">
                          <div
                            className={`rounded py-3 px-2 text-center font-mono tabular-nums font-semibold ${
                              isDiag
                                ? 'text-white'
                                : 'text-[#1E293B] dark:text-slate-100 border border-[#E2E8F0] dark:border-slate-700'
                            }`}
                            style={{
                              backgroundColor: isDiag
                                ? `rgba(17, 94, 89, ${0.48 + intensity * 0.52})`
                                : `rgba(204, 251, 241, ${0.35 + intensity * 0.55})`,
                            }}
                          >
                            {val}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

