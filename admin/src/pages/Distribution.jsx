import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Loader2, PackageCheck, Zap } from 'lucide-react';
import { getDirectory, getDonations, getErrorMessage, recordDistribution } from '../services/api';

export default function Distribution() {
  const [pickedDonations, setPickedDonations] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [donationId, setDonationId] = useState('');
  const [ngoId, setNgoId] = useState('');
  const [peopleServed, setPeopleServed] = useState('');
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [donations, ngoList] = await Promise.all([getDonations(), getDirectory('ngos')]);
      setPickedDonations(donations.filter((d) => d.status === 'Picked'));
      setNgos(ngoList);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getDonations(), getDirectory('ngos')])
      .then(([donations, ngoList]) => {
        if (!active) return;
        setPickedDonations(donations.filter((d) => d.status === 'Picked'));
        setNgos(ngoList);
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const servedCount = Number(peopleServed);
    if (!donationId || !ngoId || !Number.isInteger(servedCount) || servedCount < 0 || busy) return;
    setBusy(true);
    setSuccess(false);
    try {
      await recordDistribution({
        donation_id: Number(donationId),
        ngo_id: Number(ngoId),
        people_served: servedCount,
      });
      setSuccess(true);
      setDonationId('');
      setNgoId('');
      setPeopleServed('');
      toast.success('Distribution recorded! Donation is now Distributed.');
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
        <h1 className="text-2xl font-extrabold sm:text-3xl">Food Distribution</h1>
        <p className="text-sm admin-muted">
          Record delivery to a partner NGO and log the actual number of people served.
        </p>
      </div>

      {success && (
        <div role="status" className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
          <span>Distribution saved! Status automatically updated to Distributed.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-card space-y-5 p-6 sm:p-8">
        <div>
          <label htmlFor="dist-donation" className="mb-1.5 block text-sm font-semibold">
            Select Picked Donation *
          </label>
          <select
            id="dist-donation"
            required
            value={donationId}
            onChange={(e) => setDonationId(e.target.value)}
            className="admin-input"
          >
            <option value="">Choose a picked donation...</option>
            {pickedDonations.map((d) => (
              <option key={d.donation_id} value={d.donation_id}>
                #{d.donation_id} — {d.food_type} ({d.quantity} kg) by {d.donor}
              </option>
            ))}
          </select>
          {pickedDonations.length === 0 && (
            <p className="mt-1.5 text-xs text-[#F59E0B]">
              No picked donations available. Assign a pickup first.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="dist-ngo" className="mb-1.5 block text-sm font-semibold">
            Receiving NGO *
          </label>
          <select
            id="dist-ngo"
            required
            value={ngoId}
            onChange={(e) => setNgoId(e.target.value)}
            className="admin-input"
          >
            <option value="">Choose an NGO...</option>
            {ngos.map((n) => (
              <option key={n.ngo_id} value={n.ngo_id}>
                {n.ngo_name} — {n.location}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="dist-people" className="mb-1.5 block text-sm font-semibold">
            Actual People Served *
          </label>
          <input
            id="dist-people"
            type="number"
            min={1}
            step={1}
            required
            inputMode="numeric"
            placeholder="Enter exact headcount served"
            value={peopleServed}
            onChange={(e) => setPeopleServed(e.target.value)}
            className="admin-input"
          />
        </div>

        <button
          type="submit"
          disabled={busy || !donationId || !ngoId || !peopleServed}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <PackageCheck className="h-4 w-4" aria-hidden="true" />}
          <span>{busy ? 'Recording...' : 'Record Distribution'}</span>
        </button>
      </form>

      <div className="admin-card flex items-start gap-3 p-5 text-sm">
        <Zap className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
        <p className="admin-muted">
          Database trigger <code className="rounded admin-surface-alt px-1.5 py-0.5 font-mono text-xs">trg_after_distribution</code>{' '}
          updates status to <strong>Distributed</strong>, and <code className="rounded admin-surface-alt px-1.5 py-0.5 font-mono text-xs">trg_prevent_status_downgrade</code> protects against reverting it.
        </p>
      </div>
    </div>
  );
}
