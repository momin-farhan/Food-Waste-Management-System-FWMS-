import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import PageHeader from '../Components/PageHeader';
import volunteerImg from '../assets/volunteer-pickup.jpg';
import { submitPublicVolunteer } from '../services/api';

function validateVolunteerField(name, value) {
  const val = typeof value === 'string' ? value.trim() : '';
  switch (name) {
    case 'name':
      if (!val) return 'Full name is required.';
      if (val.length < 2 || val.length > 50) return 'Name must be 2 to 50 characters.';
      return '';
    case 'contact_no': {
      const cleaned = val.replace(/[\s().-]/g, '');
      if (!cleaned) return 'Contact number is required.';
      if (!/^\+?\d{7,14}$/.test(cleaned) || cleaned.length > 15) {
        return 'Enter a valid phone number (7 to 15 digits).';
      }
      return '';
    }
    case 'availability':
      if (val.length > 100) return 'Availability must be 100 characters or fewer.';
      return '';
    case 'notes':
      if (val.length > 300) return 'Notes must be 300 characters or fewer.';
      return '';
    default:
      return '';
  }
}

export default function VolunteerSignup() {
  const formRef = useRef(null);
  const [form, setForm] = useState({
    name: '',
    contact_no: '',
    availability: '',
    notes: '',
    website: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [doneMsg, setDoneMsg] = useState('');

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setServerError('');
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateVolunteerField(name, value) }));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateVolunteerField(name, form[name]) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');
    setDoneMsg('');

    const keys = ['name', 'contact_no', 'availability', 'notes'];
    const nextErrors = {};
    const nextTouched = {};
    for (const k of keys) {
      nextTouched[k] = true;
      const err = validateVolunteerField(k, form[k]);
      if (err) nextErrors[k] = err;
    }
    setTouched(nextTouched);
    setErrors(nextErrors);

    const firstInvalid = keys.find((k) => nextErrors[k]);
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPublicVolunteer({
        name: form.name.trim(),
        contact_no: form.contact_no.trim(),
        availability: form.availability.trim(),
        notes: form.notes.trim(),
        website: form.website,
      });
      setDoneMsg(res.message);
      setForm({ name: '', contact_no: '', availability: '', notes: '', website: '' });
      setErrors({});
      setTouched({});
      toast.success('Volunteer registration completed!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to submit registration. Please try again.';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Volunteer Network"
        title="Become a Food Rescue Volunteer"
        description="Join local drivers and community helpers who bridge surplus food donors and partner NGOs."
      />

      <section className="fwms-container grid gap-8 py-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="fwms-card overflow-hidden">
            <img
              src={volunteerImg}
              alt="Volunteer loading insulated surplus meal boxes into a delivery van"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="space-y-4 p-6">
              <h2 className="text-xl font-bold text-[#123D34]">How Volunteers Help</h2>
              <ul className="space-y-3 text-sm text-[#4C635A]">
                <li className="flex items-start gap-2.5">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                  <span>Collect sealed surplus food from verified donor locations.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                  <span>Deliver meals promptly before their expiry window closes.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                  <span>Hand off food cleanly to partner NGOs for distribution.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                  <span>Your contact number is never shown on public pages.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {doneMsg && (
            <div
              role="status"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-950"
            >
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#16A34A]" aria-hidden="true" />
              <div>
                <h2 className="font-bold">Registration Received</h2>
                <p className="mt-1 text-sm">{doneMsg}</p>
              </div>
            </div>
          )}

          <div className="fwms-card p-6 sm:p-8">
            <h2 id="vol-form-title" className="text-2xl font-bold text-[#123D34]">
              Volunteer Registration
            </h2>
            <p className="mt-1 text-sm text-[#4C635A]">
              Once registered, you are added to our active volunteer roster for pickup assignments.
            </p>

            {serverError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby="vol-form-title"
              className="mt-6 grid gap-5"
            >
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="vol-website">Leave empty</label>
                <input
                  id="vol-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => updateField('website', e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="vol-name" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Full Name *
                </label>
                <input
                  id="vol-name"
                  name="name"
                  type="text"
                  required
                  maxLength={50}
                  autoComplete="name"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  aria-invalid={Boolean(touched.name && errors.name)}
                  aria-describedby={errors.name ? 'err-vol-name' : undefined}
                  className="fwms-input"
                />
                {touched.name && errors.name && (
                  <p id="err-vol-name" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="vol-phone" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Contact Number *
                </label>
                <input
                  id="vol-phone"
                  name="contact_no"
                  type="tel"
                  inputMode="tel"
                  required
                  maxLength={15}
                  autoComplete="tel"
                  placeholder="e.g., 9876543210"
                  value={form.contact_no}
                  onChange={(e) => updateField('contact_no', e.target.value)}
                  onBlur={() => handleBlur('contact_no')}
                  aria-invalid={Boolean(touched.contact_no && errors.contact_no)}
                  aria-describedby={errors.contact_no ? 'err-vol-phone' : undefined}
                  className="fwms-input"
                />
                {touched.contact_no && errors.contact_no && (
                  <p id="err-vol-phone" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                    {errors.contact_no}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="vol-availability" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Preferred Availability (Optional)
                </label>
                <input
                  id="vol-availability"
                  name="availability"
                  type="text"
                  maxLength={100}
                  placeholder="e.g., Weekends, Evenings 6 PM – 9 PM"
                  value={form.availability}
                  onChange={(e) => updateField('availability', e.target.value)}
                  onBlur={() => handleBlur('availability')}
                  aria-invalid={Boolean(touched.availability && errors.availability)}
                  className="fwms-input"
                />
                {touched.availability && errors.availability && (
                  <p className="mt-1.5 text-xs font-medium text-[#EF4444]">{errors.availability}</p>
                )}
              </div>

              <div>
                <label htmlFor="vol-notes" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Area &amp; Vehicle Notes (Optional)
                </label>
                <textarea
                  id="vol-notes"
                  name="notes"
                  rows={3}
                  maxLength={300}
                  placeholder="Neighborhoods you can cover, two-wheeler or car availability, etc."
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  onBlur={() => handleBlur('notes')}
                  aria-invalid={Boolean(touched.notes && errors.notes)}
                  className="fwms-input"
                />
                {touched.notes && errors.notes && (
                  <p className="mt-1.5 text-xs font-medium text-[#EF4444]">{errors.notes}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#12674E] px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#123D34] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Registering...</span>
                  </>
                ) : (
                  <>
                    <Truck className="h-5 w-5" aria-hidden="true" />
                    <span>Join as Volunteer</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
