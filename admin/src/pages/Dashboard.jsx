import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  PackageCheck,
  Plus,
  Scale,
  Search,
  Truck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  assignPickup,
  getAnalytics,
  getDirectory,
  getDonations,
  getErrorMessage,
  recordDistribution,
} from '../services/api';
import StatusBadge from '../Components/StatusBadge';
import PickupModal from '../Components/PickupModal';
import DistributeModal from '../Components/DistributeModal';

const PAGE_SIZE = 6;

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [donations, setDonations] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [pickupTarget, setPickupTarget] = useState(null);
  const [distributeTarget, setDistributeTarget] = useState(null);
  const [modalBusy, setModalBusy] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [analyticsRes, donationsRes, volunteersRes, ngosRes] = await Promise.all([
        getAnalytics(),
        getDonations(),
        getDirectory('volunteers'),
        getDirectory('ngos'),
      ]);
      setAnalytics(analyticsRes);
      setDonations(donationsRes);
      setVolunteers(volunteersRes);
      setNgos(ngosRes);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getAnalytics(),
      getDonations(),
      getDirectory('volunteers'),
      getDirectory('ngos'),
    ])
      .then(([analyticsRes, donationsRes, volunteersRes, ngosRes]) => {
        if (!active) return;
        setAnalytics(analyticsRes);
        setDonations(donationsRes);
        setVolunteers(volunteersRes);
        setNgos(ngosRes);
        setError('');
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const s = analytics?.summary;

  const statCards = [
    { label: 'Total Donations', value: s?.total_donations ?? 0, icon: HeartHandshake },
    { label: 'Pending Donations', value: s?.pending_donations ?? 0, icon: Clock },
    { label: 'Picked Donations', value: s?.picked_donations ?? 0, icon: Truck },
    { label: 'Distributed Donations', value: s?.distributed_donations ?? 0, icon: CheckCircle2 },
    { label: 'Total Food Donated', value: `${(s?.total_food_kg ?? 0).toLocaleString()} kg`, icon: Scale },
    { label: 'Total Food Distributed', value: `${(s?.distributed_food_kg ?? 0).toLocaleString()} kg`, icon: PackageCheck },
    { label: 'People Served', value: (s?.people_served ?? 0).toLocaleString(), icon: Users },
    { label: 'Total Donors', value: s?.total_donors ?? 0, icon: Users },
    { label: 'Total NGOs', value: s?.total_ngos ?? 0, icon: Building2 },
    { label: 'Total Volunteers', value: s?.total_volunteers ?? 0, icon: Truck },
  ];

  const statusChartData = [
    { name: 'Pending', count: s?.pending_donations ?? 0, color: '#F59E0B' },
    { name: 'Picked', count: s?.picked_donations ?? 0, color: '#0284C7' },
    { name: 'Distributed', count: s?.distributed_donations ?? 0, color: '#16A34A' },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return donations.filter((d) => {
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (!q) return true;
      return [d.donor, d.food_type, d.ngo, d.pickup_address, `#${d.donation_id}`]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [donations, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleAssignPickup = async (payload) => {
    setModalBusy(true);
    try {
      await assignPickup(payload);
      toast.success('Pickup assigned! Status updated to Picked.');
      setPickupTarget(null);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setModalBusy(false);
    }
  };

  const handleRecordDistribution = async (payload) => {
    setModalBusy(true);
    try {
      await recordDistribution(payload);
      toast.success('Distribution recorded! Status updated to Distributed.');
      setDistributeTarget(null);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setModalBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Operations Dashboard</h1>
          <p className="text-sm admin-muted">
            Live MySQL metrics, donation lifecycle tracking, and quick dispatch actions.
          </p>
        </div>
        <Link
          to="/add"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#12674E] px-4 py-2 text-sm font-bold text-white hover:bg-[#123D34]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Donation</span>
        </Link>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-red-500/15 p-4 text-sm text-[#EF4444]">
          {error}
        </div>
      )}

      {/* 10 Dynamic Statistics Cards */}
      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">
          Key operational statistics
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="admin-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold admin-muted">{card.label}</span>
                  <Icon className="h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-extrabold">
                  {loading ? (
                    <span className="inline-block h-7 w-16 animate-pulse rounded admin-surface-alt" />
                  ) : (
                    card.value
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="admin-card p-5">
          <h2 className="text-base font-bold">Donation Status Breakdown</h2>
          <p className="mb-4 text-xs admin-muted">Live distribution across workflow stages</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {statusChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="admin-card p-5">
          <h2 className="text-base font-bold">Monthly Donation Trends (kg)</h2>
          <p className="mb-4 text-xs admin-muted">Total vs. distributed kilograms by month</p>
          <div className="h-64 w-full">
            {analytics?.monthly_trends?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthly_trends}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="total_kg" name="Donated (kg)" fill="#12674E" radius={[6, 6, 0, 0]} />
                  <Bar
                    dataKey="distributed_kg"
                    name="Distributed (kg)"
                    fill="#16A34A"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm admin-muted">
                No monthly trend data yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Donations Table + Mobile Cards */}
      <section className="admin-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b admin-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold">Recent Donations</h2>
            <p className="text-xs admin-muted">
              Includes public submissions and admin-logged donations
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 admin-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search donations"
                placeholder="Search donor, food, ID..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="admin-input min-w-[200px] pl-9"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', 'Pending', 'Picked', 'Distributed'].map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={statusFilter === status}
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                  className={`min-h-[38px] rounded-xl px-3 text-xs font-bold transition ${
                    statusFilter === status
                      ? 'bg-[#123D34] text-[#DEF68D]'
                      : 'admin-surface-alt admin-muted hover:opacity-80'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-xl admin-surface-alt" />
            ))}
          </div>
        ) : pageRows.length === 0 ? (
          <div className="p-10 text-center text-sm admin-muted">
            No donations match the selected filter.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block" tabIndex={0} role="region" aria-label="Recent donations table">
              <table className="w-full text-left text-sm">
                <thead className="admin-surface-alt text-xs font-bold uppercase admin-muted">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Donor</th>
                    <th className="px-4 py-3">Food &amp; Qty</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Expiry</th>
                    <th className="px-4 py-3">NGO / Volunteer</th>
                    <th className="px-4 py-3 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y admin-border">
                  {pageRows.map((d) => (
                    <tr key={d.donation_id} className="hover:bg-black/[0.02]">
                      <td className="px-4 py-3.5 font-mono text-xs admin-muted">#{d.donation_id}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{d.donor}</p>
                        {d.pickup_address && (
                          <p className="max-w-[200px] truncate text-xs admin-muted">
                            {d.pickup_address}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{d.food_type}</p>
                        <p className="text-xs admin-muted">{d.quantity} kg</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs admin-muted">
                        {new Date(d.expiry_time).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-xs admin-muted">
                        {d.distributed_ngo
                          ? `${d.distributed_ngo} (${d.people_served ?? 0} served)`
                          : d.volunteer
                            ? `Vol: ${d.volunteer}`
                            : d.ngo || 'Unassigned'}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {d.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => setPickupTarget(d)}
                            className="rounded-lg bg-[#12674E] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#123D34]"
                          >
                            Assign Pickup
                          </button>
                        )}
                        {d.status === 'Picked' && (
                          <button
                            type="button"
                            onClick={() => setDistributeTarget(d)}
                            className="rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700"
                          >
                            Distribute
                          </button>
                        )}
                        {d.status === 'Distributed' && (
                          <span className="text-xs font-semibold text-[#16A34A]">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="grid gap-3 p-4 md:hidden">
              {pageRows.map((d) => (
                <article key={d.donation_id} className="rounded-xl border admin-border p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs admin-muted">#{d.donation_id}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <div>
                    <p className="font-bold">
                      {d.food_type} · {d.quantity} kg
                    </p>
                    <p className="text-xs admin-muted">Donor: {d.donor}</p>
                    {d.pickup_address && (
                      <p className="text-xs admin-muted">Address: {d.pickup_address}</p>
                    )}
                    <p className="text-xs admin-muted">
                      Expires: {new Date(d.expiry_time).toLocaleString()}
                    </p>
                  </div>
                  {d.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => setPickupTarget(d)}
                      className="min-h-[42px] w-full rounded-xl bg-[#12674E] text-xs font-bold text-white"
                    >
                      Assign Pickup
                    </button>
                  )}
                  {d.status === 'Picked' && (
                    <button
                      type="button"
                      onClick={() => setDistributeTarget(d)}
                      className="min-h-[42px] w-full rounded-xl bg-[#16A34A] text-xs font-bold text-white"
                    >
                      Record Distribution
                    </button>
                  )}
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t admin-border px-5 py-3 text-xs">
                <span className="admin-muted">
                  Page {currentPage} of {totalPages} ({filtered.length} total)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="min-h-[36px] rounded-lg border admin-border px-3 font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="min-h-[36px] rounded-lg border admin-border px-3 font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <PickupModal
        key={pickupTarget?.donation_id || 'none-pickup'}
        donation={pickupTarget}
        volunteers={volunteers}
        open={Boolean(pickupTarget)}
        busy={modalBusy}
        onSubmit={handleAssignPickup}
        onClose={() => setPickupTarget(null)}
      />

      <DistributeModal
        key={distributeTarget?.donation_id || 'none-dist'}
        donation={distributeTarget}
        ngos={ngos}
        open={Boolean(distributeTarget)}
        busy={modalBusy}
        onSubmit={handleRecordDistribution}
        onClose={() => setDistributeTarget(null)}
      />
    </div>
  );
}
