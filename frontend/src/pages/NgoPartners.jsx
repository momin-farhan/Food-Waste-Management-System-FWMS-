import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Building2, MapPin, Search } from 'lucide-react';
import PageHeader from '../Components/PageHeader';
import { fetchPublicNgos } from '../services/api';

export default function NgoPartners() {
  const [ngos, setNgos] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublicNgos()
      .then((data) => {
        if (active) setNgos(data);
      })
      .catch(() => {
        if (active) setError('Unable to load partner NGO directory right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ngos;
    return ngos.filter(
      (n) =>
        n.ngo_name.toLowerCase().includes(q) || n.location.toLowerCase().includes(q)
    );
  }, [ngos, query]);

  return (
    <div>
      <PageHeader
        eyebrow="Distribution Network"
        title="NGO Partners"
        description="Verified community organizations receiving rescued surplus food and serving local neighborhoods. Private contact details are kept strictly confidential."
      >
        <Link
          to="/contact"
          className="inline-flex min-h-[46px] items-center rounded-full bg-[#DEF68D] px-5 py-2.5 text-sm font-bold text-[#123D34] hover:bg-[#edffb3]"
        >
          Partner Your NGO
        </Link>
      </PageHeader>

      <section className="fwms-container space-y-6 py-12">
        <search className="fwms-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <label htmlFor="ngo-search" className="visually-hidden">
              Search partner NGOs by name or location
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C635A]"
              aria-hidden="true"
            />
            <input
              id="ngo-search"
              type="search"
              placeholder="Search NGOs by name or city/location..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="fwms-input pl-10"
            />
          </div>
          <p className="text-sm font-semibold text-[#4C635A]">
            Showing {filtered.length} of {ngos.length} partner{ngos.length === 1 ? '' : 's'}
          </p>
        </search>

        {error && (
          <div role="alert" className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#EF4444]" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="fwms-card h-28 animate-pulse bg-white/70 p-6" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="fwms-card p-10 text-center text-sm text-[#4C635A]">
            No partner NGOs match your search.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ngo) => (
              <article key={ngo.ngo_id} className="fwms-card flex items-start gap-4 p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDF5EC] text-[#12674E]">
                  <Building2 className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-1">
                  <h2 className="text-lg font-bold text-[#123D34]">{ngo.ngo_name}</h2>
                  <p className="flex items-center gap-1.5 text-sm text-[#4C635A]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                    <span>{ngo.location}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
