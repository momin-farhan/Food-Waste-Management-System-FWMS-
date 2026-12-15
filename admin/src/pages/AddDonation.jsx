import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Loader2, PlusCircle } from 'lucide-react';
import { addDonation, getDirectory, getErrorMessage } from '../services/api';

const FOOD_TYPES = [
  'Rice & Dal',
  'Chapati & Sabzi',
  'Biryani',
  'Khichdi',
  'Poha',
  'Bread',
  'Fruits',
  'Sweets',
  'Other',
];

export default function AddDonation() {
  const navigate = useNavigate();
  const [donors, setDonors] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    donor_id: '',
    ngo_id: '',
    food_type: '',
    quantity: '',
    expiry_time: '',
    pickup_address: '',
    notes: '',
  });

  useEffect(() => {
    Promise.all([getDirectory('donors'), getDirectory('ngos')])
      .then(([dList, nList]) => {
        setDonors(dList);
        setNgos(nList);
      })
      .catch((err) => toast.error(getErrorMessage(err)));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setDone(false);
    try {
      await addDonation({
        donor_id: Number(form.donor_id),
        ngo_id: form.ngo_id ? Number(form.ngo_id) : null,
        food_type: form.food_type,
        quantity: Number(form.quantity),
        expiry_time: form.expiry_time,
        pickup_address: form.pickup_address.trim() || null,
        notes: form.notes.trim() || null,
      });
      setDone(true);
      setForm({
        donor_id: '',
        ngo_id: '',
        food_type: '',
        quantity: '',
        expiry_time: '',
        pickup_address: '',
        notes: '',
      });
      toast.success('Donation added successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Add Food Donation</h1>
        <p className="text-sm admin-muted">
          Register a donation for an existing directory donor.
        </p>
      </div>

      {done && (
        <div role="status" className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
          <span>Donation added with Pending status!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
        <div className="sm:col-span-2">
          <label htmlFor="add-donor" className="mb-1.5 block text-sm font-semibold">
            Donor *
          </label>
          <select
            id="add-donor"
            required
            value={form.donor_id}
            onChange={(e) => setForm({ ...form, donor_id: e.target.value })}
            className="admin-input"
          >
            <option value="">Select donor...</option>
            {donors.map((d) => (
              <option key={d.donor_id} value={d.donor_id}>
                {d.name} {d.address ? `— ${d.address}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="add-ngo" className="mb-1.5 block text-sm font-semibold">
            Preferred NGO (Optional)
          </label>
          <select
            id="add-ngo"
            value={form.ngo_id}
            onChange={(e) => setForm({ ...form, ngo_id: e.target.value })}
            className="admin-input"
          >
            <option value="">No NGO assigned yet</option>
            {ngos.map((n) => (
              <option key={n.ngo_id} value={n.ngo_id}>
                {n.ngo_name} — {n.location}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="add-food-type" className="mb-1.5 block text-sm font-semibold">
            Food Type *
          </label>
          <select
            id="add-food-type"
            required
            value={form.food_type}
            onChange={(e) => setForm({ ...form, food_type: e.target.value })}
            className="admin-input"
          >
            <option value="">Select food type...</option>
            {FOOD_TYPES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="add-qty" className="mb-1.5 block text-sm font-semibold">
            Quantity (kg) *
          </label>
          <input
            id="add-qty"
            type="number"
            min={1}
            step={1}
            required
            placeholder="e.g., 25"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className="admin-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="add-expiry" className="mb-1.5 block text-sm font-semibold">
            Expiry Time *
          </label>
          <input
            id="add-expiry"
            type="datetime-local"
            required
            value={form.expiry_time}
            onChange={(e) => setForm({ ...form, expiry_time: e.target.value })}
            className="admin-input"
          />
          <p className="mt-1 text-xs admin-muted">
            Must be in the future — expired food is blocked by MySQL trigger trg_check_expiry.
          </p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="add-address" className="mb-1.5 block text-sm font-semibold">
            Override Pickup Address (Optional)
          </label>
          <input
            id="add-address"
            type="text"
            maxLength={150}
            placeholder="Leave blank to use donor directory address"
            value={form.pickup_address}
            onChange={(e) => setForm({ ...form, pickup_address: e.target.value })}
            className="admin-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="add-notes" className="mb-1.5 block text-sm font-semibold">
            Notes (Optional)
          </label>
          <textarea
            id="add-notes"
            rows={2}
            maxLength={500}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="admin-input"
          />
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:col-span-2 sm:flex-row">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#12674E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#123D34] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{loading ? 'Adding...' : 'Add Donation'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/donations')}
            className="min-h-[48px] rounded-xl border admin-border px-5 py-2.5 text-sm font-semibold"
          >
            View Donations
          </button>
        </div>
      </form>
    </div>
  );
}
