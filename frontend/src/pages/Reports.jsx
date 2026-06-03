import { useEffect, useState } from 'react';
import { Download, FileText, BarChart3, Shield, Wrench, Calendar, Flame, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import api from '../api/client';

const TABS = [
  { id: 'inventory', label: 'Inventory', icon: Flame },
  { id: 'inspections', label: 'Inspections', icon: Calendar },
  { id: 'compliance', label: 'Compliance', icon: Shield },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
];

const SIZE_LABELS = { LB_2_5: '2.5 lb', LB_1_5: '2.5 lb', LB_5: '5 lb', LB_9: '9 lb', LB_12: '12 lb' };

function StatPill({ label, value, color }) {
  const colors = {
    red: 'bg-red-50 text-red-700 border-red-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    slate: 'bg-slate-50 text-slate-700 border-slate-100',
  };
  return (
    <div className={`flex flex-col items-center rounded-xl border p-4 text-center ${colors[color]}`}>
      <span className="text-3xl font-bold">{value}</span>
      <span className="mt-1 text-xs font-medium uppercase tracking-wide">{label}</span>
    </div>
  );
}

function BarRow({ label, value, total, color }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center gap-4">
      <span className="w-32 shrink-0 text-sm text-slate-600 capitalize">{label.toLowerCase()}</span>
      <div className="flex-1">
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
      <span className="w-16 text-right text-sm font-semibold text-slate-900">{value} <span className="font-normal text-slate-400">({pct}%)</span></span>
    </div>
  );
}

function InventoryReport({ data }) {
  const statusColors = { ACTIVE: 'bg-emerald-500', EXPIRED: 'bg-red-500', MAINTENANCE: 'bg-amber-500', DECOMMISSIONED: 'bg-slate-400' };
  const typeColors = { WATER: 'bg-blue-500', CO2: 'bg-purple-500', FOAM: 'bg-orange-500', DRY_CHEMICAL: 'bg-red-500' };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatPill label="Total Units" value={data.total} color="slate" />
        <StatPill label="Added Today" value={data.daily} color="blue" />
        <StatPill label="This Month" value={data.monthly} color="blue" />
        <StatPill label="This Year" value={data.yearly} color="blue" />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-700 uppercase tracking-wide">By Status</h4>
          <div className="space-y-2.5">
            {data.byStatus?.map((s) => (
              <BarRow key={s.status} label={s.status} value={s._count.status} total={data.total} color={statusColors[s.status] || 'bg-slate-400'} />
            ))}
          </div>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-700 uppercase tracking-wide">By Type</h4>
          <div className="space-y-2.5">
            {data.byType?.map((t) => (
              <BarRow key={t.type} label={t.type.replace('_', ' ')} value={t._count.type} total={data.total} color={typeColors[t.type] || 'bg-slate-400'} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function InspectionReport({ data }) {
  const total = (data.scheduled || 0) + (data.completed || 0) + (data.overdue || 0) + (data.cancelled || 0);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatPill label="Scheduled" value={data.scheduled || 0} color="blue" />
        <StatPill label="Completed" value={data.completed || 0} color="green" />
        <StatPill label="Overdue" value={data.overdue || 0} color="red" />
        <StatPill label="Cancelled" value={data.cancelled || 0} color="slate" />
      </div>
      {data.upcoming?.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-700 uppercase tracking-wide">Upcoming Inspections</h4>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-700">Extinguisher</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Location</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Date &amp; Time</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Inspector</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.upcoming.map((i) => (
                  <tr key={i.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{i.extinguisher?.serialNumber}</td>
                    <td className="px-4 py-3 text-slate-600">{i.extinguisher?.location}</td>
                    <td className="px-4 py-3 text-slate-600">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {new Date(i.inspectionDate).toLocaleDateString()} {i.inspectionTime}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {i.inspector ? `${i.inspector.firstName} ${i.inspector.lastName}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function ComplianceReport({ data }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatPill label="Total Units" value={data.total} color="slate" />
        <StatPill label="Compliant" value={data.compliantCount} color="green" />
        <StatPill label="Expired" value={data.expired?.length || 0} color="red" />
        <StatPill label="Expiring Soon" value={data.expiringSoon?.length || 0} color="amber" />
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-end gap-4">
          <span className={`text-5xl font-bold ${data.complianceRate >= 80 ? 'text-emerald-600' : 'text-red-600'}`}>{data.complianceRate}%</span>
          <span className="pb-2 text-slate-500">overall compliance rate</span>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${data.complianceRate >= 80 ? 'bg-emerald-500' : 'bg-red-500'}`}
            style={{ width: `${data.complianceRate}%` }}
          />
        </div>
      </div>
      {data.expired?.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-red-700 uppercase tracking-wide flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4" /> Expired Units ({data.expired.length})
          </h4>
          <div className="space-y-2">
            {data.expired.map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50 px-4 py-3">
                <div>
                  <p className="font-medium text-slate-900">{e.serialNumber}</p>
                  <p className="text-sm text-slate-500">{e.location}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-red-600">Expired</p>
                  <p className="text-xs text-slate-400">{new Date(e.expiryDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {data.expiringSoon?.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-amber-700 uppercase tracking-wide">Expiring Within 90 Days ({data.expiringSoon.length})</h4>
          <div className="space-y-2">
            {data.expiringSoon.map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50 px-4 py-3">
                <div>
                  <p className="font-medium text-slate-900">{e.serialNumber}</p>
                  <p className="text-sm text-slate-500">{e.location}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-amber-600">Expires</p>
                  <p className="text-xs text-slate-500">{new Date(e.expiryDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MaintenanceReport({ data }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatPill label="Total Records" value={data.history?.length || 0} color="slate" />
        <StatPill label="Recent (10)" value={Math.min(data.recent?.length || 0, 10)} color="blue" />
        <StatPill label="Unique Units" value={data.frequency?.length || 0} color="green" />
      </div>
      {data.recent?.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-700 uppercase tracking-wide">Recent Maintenance Activities</h4>
          <div className="space-y-3">
            {data.recent.map((m) => (
              <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{m.extinguisher?.serialNumber}</p>
                    <p className="text-sm text-red-600 font-medium mt-0.5">{m.actionTaken}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm text-slate-500">{new Date(m.maintenanceDate).toLocaleDateString()}</p>
                    <p className="text-xs text-slate-400">{m.inspector?.firstName} {m.inspector?.lastName}</p>
                  </div>
                </div>
                {m.issuesIdentified && (
                  <p className="mt-2 text-sm text-amber-700 bg-amber-50 rounded px-2 py-1">Issues: {m.issuesIdentified}</p>
                )}
                {m.notesAndRecommendations && (
                  <p className="mt-1 text-xs text-slate-500">{m.notesAndRecommendations}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const ENDPOINTS = {
  inventory: '/reports/inventory',
  inspections: '/reports/inspections',
  compliance: '/reports/compliance',
  maintenance: '/reports/maintenance',
};

export default function Reports() {
  const [active, setActive] = useState('inventory');
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (data[active]) return;
    setLoading(true);
    api.get(ENDPOINTS[active])
      .then((res) => setData((prev) => ({ ...prev, [active]: res.data.data })))
      .finally(() => setLoading(false));
  }, [active]);

  const exportFile = async (format) => {
    const token = localStorage.getItem('fems_token');
    const url = `/api/v1/reports/export/${format}/${active}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${active}-report.${format}`;
    a.click();
  };

  const current = data[active];
  const ActiveTab = TABS.find((t) => t.id === active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports &amp; Analytics</h1>
          <p className="text-slate-500">Real-time reports with PDF and CSV export</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => exportFile('csv')}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors">
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button type="button" onClick={() => exportFile('pdf')}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors">
            <FileText className="h-4 w-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => setActive(id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              active === id ? 'bg-white text-red-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}>
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Report content */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          {ActiveTab && <ActiveTab.icon className="h-5 w-5 text-red-600" />}
          <h3 className="text-lg font-semibold text-slate-900">{ActiveTab?.label} Report</h3>
          {current?.generatedAt && (
            <span className="ml-auto text-xs text-slate-400">Updated {new Date(current.generatedAt).toLocaleString()}</span>
          )}
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-red-600 border-t-transparent" />
          </div>
        ) : !current ? (
          <div className="flex h-48 items-center justify-center text-slate-400">No data available</div>
        ) : (
          <>
            {active === 'inventory' && <InventoryReport data={current} />}
            {active === 'inspections' && <InspectionReport data={current} />}
            {active === 'compliance' && <ComplianceReport data={current} />}
            {active === 'maintenance' && <MaintenanceReport data={current} />}
          </>
        )}
      </div>
    </div>
  );
}
