import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Search } from 'lucide-react';
import {
  assignPickup,
  getDirectory,
  getDonations,
  getErrorMessage,
  recordDistribution,
} from '../services/api';
import StatusBadge from '../Components/StatusBadge';
import PickupModal from '../Components/PickupModal';
import DistributeModal from '../Components/DistributeModal';

const PAGE_SIZE = 10;

export default function ManageDonations() {
  const [donations, setDonations] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pickupTarget, setPickupTarget] = useState(null);
  const [distributeTarget, setDistributeTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [dList, vList, nList] = await Promise.all([
        getDonations(),
        getDirectory('volunteers'),
        getDirectory('ngos'),
      ]);
      setDonations(dList);
      setVolunteers(vList);
      setNgos(nList);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getDonations(), getDirectory('volunteers'), getDirectory('ngos')])
      .then(([dList, vList, nList]) => {
        if (!active) return;
        setDonations(dList);
        setVolunteers(vList);
        setNgos(nList);
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return donations.filter((d) => {
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (!q) return true;
      return [
        `#${d.donation_id}`,
        d.donor,
        d.donor_contact,
        d.pickup_address,
        d.food_type,
        d.ngo,
        d.volunteer,
        d.distributed_ngo,
        d.notes,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [donations, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const onAssignPickup = async (payload) => {
    setBusy(true);
    try {
      await assignPickup(payload);
      toast.success('Volunteer pickup assigned.');
      setPickupTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const onRecordDist = async (payload) => {
    setBusy(true);
    try {
      await recordDistribution(payload);
      toast.success('Food distribution recorded.');
      setDistributeTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Manage Donations</h1>
          <p className="text-sm admin-muted">
            Inspect donor contact info, pickup addresses, notes, and dispatch status.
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

      <div className="admin-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b admin-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 admin-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search donor, phone, address, food type..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="admin-input pl-9"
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
                className={`min-h-[38px] rounded-xl px-3 text-xs font-bold ${
                  statusFilter === status
                    ? 'bg-[#123D34] text-[#DEF68D]'
                    : 'admin-surface-alt admin-muted'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm admin-muted">Loading donations...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm admin-muted">No donations found.</div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block" tabIndex={0} role="region" aria-label="All donations">
              <table className="w-full text-left text-sm">
                <thead className="admin-surface-alt text-xs font-bold uppercase admin-muted">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Donor &amp; Pickup</th>
                    <th className="px-4 py-3">Food</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Expiry</th>
                    <th className="px-4 py-3">Lifecycle Info</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y admin-border">
                  {rows.map((d) => (
                    <tr key={d.donation_id}>
                      <td className="px-4 py-3.5 font-mono text-xs admin-muted">#{d.donation_id}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{d.donor}</p>
                        <p className="text-xs admin-muted">{d.donor_contact}</p>
                        {d.pickup_address && (
                          <p className="max-w-[220px] truncate text-xs admin-muted">
                            {d.pickup_address}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{d.food_type}</p>
                        <p className="text-xs admin-muted">{d.quantity} kg</p>
                        {d.notes && (
                          <p className="max-w-[180px] truncate text-xs italic admin-muted">
                            Note: {d.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs admin-muted">
                        {new Date(d.expiry_time).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-xs admin-muted">
                        {d.volunteer && <p>Volunteer: {d.volunteer}</p>}
                        {d.distributed_ngo ? (
                          <p>
                            NGO: {d.distributed_ngo} ({d.people_served ?? 0} served)
                          </p>
                        ) : (
                          d.ngo && <p>Pref NGO: {d.ngo}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {d.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => setPickupTarget(d)}
                            className="rounded-lg bg-[#12674E] px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Assign Pickup
                          </button>
                        )}
                        {d.status === 'Picked' && (
                          <button
                            type="button"
                            onClick={() => setDistributeTarget(d)}
                            className="rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Distribute
                          </button>
                        )}
                        {d.status === 'Distributed' && (
                          <span className="text-xs font-semibold text-[#16A34A]">Distributed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 p-4 lg:hidden">
              {rows.map((d) => (
                <article key={d.donation_id} className="rounded-xl border admin-border p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs admin-muted">#{d.donation_id}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="font-bold">
                    {d.food_type} · {d.quantity} kg
                  </p>
                  <p className="text-xs admin-muted">
                    {d.donor} ({d.donor_contact})
                  </p>
                  {d.pickup_address && <p className="text-xs admin-muted">{d.pickup_address}</p>}
                  {d.notes && <p className="text-xs italic admin-muted">Note: {d.notes}</p>}
                  <p className="text-xs admin-muted">
                    Expires: {new Date(d.expiry_time).toLocaleString()}
                  </p>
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

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t admin-border px-5 py-3 text-xs">
                <span className="admin-muted">
                  Page {currentPage} of {totalPages}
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
      </div>

      <PickupModal
        key={pickupTarget?.donation_id || 'none-p'}
        donation={pickupTarget}
        volunteers={volunteers}
        open={Boolean(pickupTarget)}
        busy={busy}
        onSubmit={onAssignPickup}
        onClose={() => setPickupTarget(null)}
      />

      <DistributeModal
        key={distributeTarget?.donation_id || 'none-d'}
        donation={distributeTarget}
        ngos={ngos}
        open={Boolean(distributeTarget)}
        busy={busy}
        onSubmit={onRecordDist}
        onClose={() => setDistributeTarget(null)}
      />
    </div>
  );
}
