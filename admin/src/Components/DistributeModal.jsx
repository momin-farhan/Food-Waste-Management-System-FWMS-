import { useEffect, useId, useRef, useState } from 'react';
import { Building2, Loader2, X } from 'lucide-react';

export default function DistributeModal({ donation, ngos, open, busy, onSubmit, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [ngoId, setNgoId] = useState(donation?.ngo_id ? String(donation.ngo_id) : '');
  const [peopleServed, setPeopleServed] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const count = Number(peopleServed);
    if (!ngoId || !donation || !Number.isInteger(count) || count < 0) return;
    onSubmit({
      donation_id: donation.donation_id,
      ngo_id: Number(ngoId),
      people_served: count,
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        if (busy) e.preventDefault();
        else onClose();
      }}
    >
      <form onSubmit={handleSubmit} className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#16A34A]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 id={titleId} className="text-lg font-bold">
                Record Food Distribution
              </h1>
              {donation && (
                <p className="mt-1 text-sm admin-muted">
                  Donation #{donation.donation_id} · {donation.food_type} ({donation.quantity} kg)
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 admin-muted hover:bg-black/5"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="modal-ngo-select" className="mb-1.5 block text-sm font-semibold">
              Receiving NGO *
            </label>
            <select
              id="modal-ngo-select"
              required
              autoFocus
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
            <label htmlFor="modal-people-served" className="mb-1.5 block text-sm font-semibold">
              Actual People Served *
            </label>
            <input
              id="modal-people-served"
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
            <p className="mt-1 text-xs admin-muted">
              Recording distribution triggers MySQL status update from Picked → Distributed.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-[42px] rounded-xl border admin-border px-4 py-2 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || !ngoId || !peopleServed}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>Confirm Distribution</span>
          </button>
        </div>
      </form>
    </dialog>
  );
}
