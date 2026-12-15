import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, HeartHandshake } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="fwms-container py-20">
      <div className="fwms-card mx-auto max-w-xl p-8 text-center sm:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF5EC] text-[#12674E]">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#12674E]">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#123D34]">
          We could not find that page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4C635A]">
          The link you followed may be outdated, or the page may have moved. You can return home or
          head straight to the donation form.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#DCE5DB] bg-white px-5 py-2.5 text-sm font-bold text-[#123D34] hover:bg-[#F6F7F0]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/donate"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#12674E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#123D34]"
          >
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            <span>Donate Food</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
