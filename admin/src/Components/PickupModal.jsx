import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, Truck, X } from 'lucide-react';

export default function PickupModal({ donation, volunteers, open, busy, onSubmit, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [volunteerId, setVolunteerId] = useState('');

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
    if (!volunteerId || !donation) return;
    onSubmit({ donation_id: donation.donation_id, volunteer_id: Number(volunteerId) });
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
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-[#F59E0B]">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 id={titleId} className="text-lg font-bold">
                Assign Pickup Volunteer
              </h1>
              {donation && (
                <p className="mt-1 text-sm admin-muted">
                  Donation #{donation.donation_id} · {donation.food_type} ({donation.quantity} kg) from{' '}
                  {donation.donor}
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

        <div className="mt-5 space-y-2">
          <label htmlFor="modal-volunteer-select" className="block text-sm font-semibold">
            Select Volunteer *
          </label>
          <select
            id="modal-volunteer-select"
            required
            autoFocus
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
          <p className="text-xs admin-muted">
            Assigning a volunteer triggers MySQL status update from Pending → Picked.
          </p>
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
            disabled={busy || !volunteerId}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#12674E] px-4 py-2 text-sm font-bold text-white hover:bg-[#123D34] disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>Assign Pickup</span>
          </button>
        </div>
      </form>
    </dialog>
  );
}
