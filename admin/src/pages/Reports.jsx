import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Award, Building2, PackageCheck, Scale, TrendingUp, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getAnalytics, getErrorMessage } from '../services/api';

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics()
      .then(setData)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-56 animate-pulse rounded-xl admin-surface-alt" />
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl admin-surface-alt" />
          ))}
        </div>
      </div>
    );
  }

  const s = data?.summary || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Reports &amp; Analytics</h1>
        <p className="text-sm admin-muted">
          Live metrics computed from MySQL tables and cursor-based stored procedures.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Food Donated', value: `${(s.total_food_kg ?? 0).toLocaleString()} kg`, icon: Scale },
          { label: 'Food Distributed', value: `${(s.distributed_food_kg ?? 0).toLocaleString()} kg`, icon: PackageCheck },
          { label: 'People Served', value: (s.people_served ?? 0).toLocaleString(), icon: Users },
          {
            label: 'Distribution Efficiency',
            value: `${s.kg_efficiency_percent ?? 0}% (kg) / ${s.count_efficiency_percent ?? 0}% (count)`,
            icon: TrendingUp,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="admin-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold admin-muted">{card.label}</span>
                <Icon className="h-4 w-4 text-[#12674E]" aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-xl font-extrabold">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="admin-card p-5">
          <h2 className="text-base font-bold">Food Type Breakdown (kg)</h2>
          <p className="mb-4 text-xs admin-muted">Total kilograms donated per food category</p>
          <div className="h-64 w-full">
            {data?.food_types?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.food_types} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="food_type" type="category" width={110} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="total_kg" name="Quantity (kg)" fill="#12674E" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm admin-muted">
                No food category data available.
              </div>
            )}
          </div>
        </div>

        <div className="admin-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Award className="h-5 w-5 text-[#12674E]" aria-hidden="true" />
            <h2 className="text-base font-bold">Top Donors Leaderboard</h2>
          </div>
          {data?.top_donors?.length ? (
            <div className="divide-y admin-border">
              {data.top_donors.map((d, idx) => (
                <div key={d.donor_id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-bold">
                      {idx + 1}. {d.name}
                    </p>
                    <p className="text-xs admin-muted">{d.donations} donation(s)</p>
                  </div>
                  <span className="rounded-full admin-surface-alt px-3 py-1 text-xs font-extrabold">
                    {d.total_kg.toLocaleString()} kg
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm admin-muted">No donor activity recorded yet.</p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="admin-card overflow-hidden">
          <div className="flex items-center gap-2 border-b admin-border p-5">
            <Building2 className="h-5 w-5 text-[#12674E]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold">NGO Distribution Report</h2>
              <p className="text-xs admin-muted">Generated via stored procedure get_ngo_distribution_report()</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="admin-surface-alt text-xs font-bold uppercase admin-muted">
                <tr>
                  <th className="px-4 py-3">NGO</th>
                  <th className="px-4 py-3">Events</th>
                  <th className="px-4 py-3">Food (kg)</th>
                  <th className="px-4 py-3">People Served</th>
                </tr>
              </thead>
              <tbody className="divide-y admin-border">
                {(data?.ngo_report || []).map((r) => (
                  <tr key={r.ngo_id}>
                    <td className="px-4 py-3 font-semibold">{r.ngo_name}</td>
                    <td className="px-4 py-3">{r.distribution_count}</td>
                    <td className="px-4 py-3">{r.food_received_kg.toLocaleString()} kg</td>
                    <td className="px-4 py-3 font-bold text-[#16A34A]">{r.people_served.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-card overflow-hidden">
          <div className="flex items-center gap-2 border-b admin-border p-5">
            <Users className="h-5 w-5 text-[#12674E]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold">Volunteer Pickup Report</h2>
              <p className="text-xs admin-muted">Generated via stored procedure get_volunteer_report()</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="admin-surface-alt text-xs font-bold uppercase admin-muted">
                <tr>
                  <th className="px-4 py-3">Volunteer</th>
                  <th className="px-4 py-3">Pickups</th>
                  <th className="px-4 py-3">Food Handled (kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y admin-border">
                {(data?.volunteer_report || []).map((v) => (
                  <tr key={v.volunteer_id}>
                    <td className="px-4 py-3 font-semibold">{v.volunteer_name}</td>
                    <td className="px-4 py-3">{v.pickup_count}</td>
                    <td className="px-4 py-3">{v.food_handled_kg.toLocaleString()} kg</td>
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
