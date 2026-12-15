import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Loader2, Truck, Zap } from 'lucide-react';
import { assignPickup, getDirectory, getDonations, getErrorMessage } from '../services/api';

export default function Pickup() {
  const [pendingDonations, setPendingDonations] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [donationId, setDonationId] = useState('');
  const [volunteerId, setVolunteerId] = useState('');
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [donations, vols] = await Promise.all([getDonations(), getDirectory('volunteers')]);
      setPendingDonations(donations.filter((d) => d.status === 'Pending'));
      setVolunteers(vols);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getDonations(), getDirectory('volunteers')])
      .then(([donations, vols]) => {
        if (!active) return;
        setPendingDonations(donations.filter((d) => d.status === 'Pending'));
        setVolunteers(vols);
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!donationId || !volunteerId || busy) return;
    setBusy(true);
    setSuccess(false);
    try {
      await assignPickup({
        donation_id: Number(donationId),
        volunteer_id: Number(volunteerId),
      });
      setSuccess(true);
      setDonationId('');
      setVolunteerId('');
      toast.success('Pickup assigned! Donation is now Picked.');
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Assign Pickup</h1>
        <p className="text-sm admin-muted">
          Dispatch a registered volunteer to collect a Pending donation.
        </p>
      </div>

      {success && (
        <div role="status" className="flex items-center gap-3 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
          <span>Pickup assigned! Status automatically updated to Picked.</span>
        </div>
      )}

      <form onSubmit={handleAssign} className="admin-card space-y-5 p-6 sm:p-8">
        <div>
          <label htmlFor="pickup-donation" className="mb-1.5 block text-sm font-semibold">
            Select Pending Donation *
          </label>
          <select
            id="pickup-donation"
            required
            value={donationId}
            onChange={(e) => setDonationId(e.target.value)}
            className="admin-input"
          >
            <option value="">Choose a pending donation...</option>
            {pendingDonations.map((d) => (
              <option key={d.donation_id} value={d.donation_id}>
                #{d.donation_id} — {d.food_type} ({d.quantity} kg) by {d.donor}
              </option>
            ))}
          </select>
          {pendingDonations.length === 0 && (
            <p className="mt-1.5 text-xs text-[#F59E0B]">No pending donations available right now.</p>
          )}
        </div>

        <div>
          <label htmlFor="pickup-volunteer" className="mb-1.5 block text-sm font-semibold">
            Select Volunteer *
          </label>
          <select
            id="pickup-volunteer"
            required
            value={volunteerId}
            onChange={(e) => setVolunteerId(e.target.value)}
            className="admin-input"
          >
            <option value="">Choose a volunteer...</option>
            {volunteers.map((v) => (
              <option key={v.volunteer_id} value={v.volunteer_id}>
                {v.name} {v.contact_no ? `— ${v.contact_no}` : ''}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={busy || !donationId || !volunteerId}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#12674E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#123D34] disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Truck className="h-4 w-4" aria-hidden="true" />}
          <span>{busy ? 'Assigning...' : 'Assign Pickup'}</span>
        </button>
      </form>

      <div className="admin-card flex items-start gap-3 p-5 text-sm">
        <Zap className="mt-0.5 h-5 w-5 shrink-0 text-[#12674E]" aria-hidden="true" />
        <p className="admin-muted">
          Database trigger <code className="rounded admin-surface-alt px-1.5 py-0.5 font-mono text-xs">trg_after_pickup</code>{' '}
          automatically advances the donation status from <strong>Pending → Picked</strong> on insert.
        </p>
      </div>
    </div>
  );
}
