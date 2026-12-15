import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Edit3, Loader2, Plus, Search, Trash2, X } from 'lucide-react';
import {
  createDirectoryItem,
  deleteDirectoryItem,
  getDirectory,
  getErrorMessage,
  updateDirectoryItem,
} from '../services/api';
import ConfirmDialog from './ConfirmDialog';

const ENTITY_CONFIG = {
  donors: {
    singular: 'Donor',
    plural: 'Donors',
    idField: 'donor_id',
    nameField: 'name',
    placeField: 'address',
    placeLabel: 'Address',
    placeRequired: false,
    contactRequired: true,
    extras: [],
  },
  ngos: {
    singular: 'NGO',
    plural: 'NGOs',
    idField: 'ngo_id',
    nameField: 'ngo_name',
    placeField: 'location',
    placeLabel: 'Location',
    placeRequired: true,
    contactRequired: false,
    extras: [],
  },
  volunteers: {
    singular: 'Volunteer',
    plural: 'Volunteers',
    idField: 'volunteer_id',
    nameField: 'name',
    placeField: null,
    placeLabel: null,
    placeRequired: false,
    contactRequired: false,
    extras: [
      { key: 'availability', label: 'Availability (Optional)', max: 100 },
      { key: 'notes', label: 'Notes (Optional)', max: 300 },
    ],
  },
};

export default function DirectoryManager({ kind }) {
  const cfg = ENTITY_CONFIG[kind];
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [formState, setFormState] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const loadRows = useCallback(async () => {
    try {
      const data = await getDirectory(kind);
      setRows(data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    let active = true;
    getDirectory(kind)
      .then((data) => {
        if (!active) return;
        setRows(data);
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
  }, [kind]);

  const openNew = () => {
    setEditing({ isNew: true });
    setFormState({
      [cfg.nameField]: '',
      contact_no: '',
      ...(cfg.placeField ? { [cfg.placeField]: '' } : {}),
      ...Object.fromEntries(cfg.extras.map((e) => [e.key, ''])),
    });
  };

  const openEdit = (row) => {
    setEditing(row);
    setFormState({
      [cfg.nameField]: row[cfg.nameField] || '',
      contact_no: row.contact_no || '',
      ...(cfg.placeField ? { [cfg.placeField]: row[cfg.placeField] || '' } : {}),
      ...Object.fromEntries(cfg.extras.map((e) => [e.key, row[e.key] || ''])),
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (editing.isNew) {
        await createDirectoryItem(kind, formState);
        toast.success(`${cfg.singular} added successfully.`);
      } else {
        await updateDirectoryItem(kind, editing[cfg.idField], formState);
        toast.success(`${cfg.singular} updated.`);
      }
      setEditing(null);
      await loadRows();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteDirectoryItem(kind, confirmTarget[cfg.idField]);
      toast.success(`${cfg.singular} removed.`);
      setConfirmTarget(null);
      setEditing(null);
      await loadRows();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r[cfg.nameField], r.contact_no, cfg.placeField ? r[cfg.placeField] : '', r.availability]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [rows, search, cfg]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Manage {cfg.plural}</h1>
          <p className="text-sm admin-muted">
            Add, update, or remove unlinked {cfg.plural.toLowerCase()} in the directory.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#12674E] px-4 py-2 text-sm font-bold text-white hover:bg-[#123D34]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add {cfg.singular}</span>
        </button>
      </div>

      {editing && (
        <div className="admin-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">
              {editing.isNew ? `Add ${cfg.singular}` : `Edit ${cfg.singular}`}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close form"
              className="rounded-lg p-1.5 admin-muted hover:bg-black/5"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                {cfg.singular} Name *
              </label>
              <input
                type="text"
                required
                maxLength={50}
                value={formState[cfg.nameField] || ''}
                onChange={(e) => setFormState({ ...formState, [cfg.nameField]: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Contact Number {cfg.contactRequired ? '*' : '(Optional)'}
              </label>
              <input
                type="tel"
                required={cfg.contactRequired}
                maxLength={15}
                value={formState.contact_no || ''}
                onChange={(e) => setFormState({ ...formState, contact_no: e.target.value })}
                className="admin-input"
              />
            </div>

            {cfg.placeField && (
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold">
                  {cfg.placeLabel} {cfg.placeRequired ? '*' : '(Optional)'}
                </label>
                <input
                  type="text"
                  required={cfg.placeRequired}
                  maxLength={100}
                  value={formState[cfg.placeField] || ''}
                  onChange={(e) =>
                    setFormState({ ...formState, [cfg.placeField]: e.target.value })
                  }
                  className="admin-input"
                />
              </div>
            )}

            {cfg.extras.map((ex) => (
              <div key={ex.key}>
                <label className="mb-1.5 block text-sm font-semibold">{ex.label}</label>
                <input
                  type="text"
                  maxLength={ex.max}
                  value={formState[ex.key] || ''}
                  onChange={(e) => setFormState({ ...formState, [ex.key]: e.target.value })}
                  className="admin-input"
                />
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 sm:col-span-2">
              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#12674E] px-5 py-2 text-sm font-bold text-white hover:bg-[#123D34] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Save {cfg.singular}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-[42px] rounded-xl border admin-border px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
              {!editing.isNew && (
                <button
                  type="button"
                  onClick={() => setConfirmTarget(editing)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-red-500/15 px-4 py-2 text-sm font-bold text-[#EF4444] hover:bg-red-500/25"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="admin-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 admin-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label={`Search ${cfg.plural}`}
              placeholder={`Search ${cfg.plural.toLowerCase()} by name or contact...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-input pl-9"
            />
          </div>
          <p className="text-xs font-semibold admin-muted">
            {filtered.length} of {rows.length} record{rows.length === 1 ? '' : 's'}
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl bg-red-500/15 p-3 text-sm text-[#EF4444]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3 py-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-14 animate-pulse rounded-xl admin-surface-alt" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-sm admin-muted">
            No matching {cfg.plural.toLowerCase()} found.
          </div>
        ) : (
          <div className="divide-y admin-border">
            {filtered.map((row) => (
              <div
                key={row[cfg.idField]}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="font-bold">{row[cfg.nameField]}</p>
                  <p className="text-xs admin-muted">
                    {row.contact_no || 'No contact'}
                    {cfg.placeField && row[cfg.placeField] ? ` · ${row[cfg.placeField]}` : ''}
                    {row.availability ? ` · Availability: ${row.availability}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(row)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border admin-border px-3 py-1.5 text-xs font-semibold hover:bg-black/5"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(row)}
                    aria-label={`Delete ${row[cfg.nameField]}`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-[#EF4444] hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={`Remove ${cfg.singular}?`}
        message={
          confirmTarget
            ? `Remove "${confirmTarget[cfg.nameField]}"? Records linked to donation, pickup, or distribution history are protected and cannot be deleted.`
            : ''
        }
        confirmLabel={`Remove ${cfg.singular}`}
        busy={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
