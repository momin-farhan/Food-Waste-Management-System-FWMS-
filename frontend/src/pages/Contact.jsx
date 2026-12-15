import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import PageHeader from '../Components/PageHeader';
import { submitContactMessage } from '../services/api';

function validateContactField(name, value) {
  const val = typeof value === 'string' ? value.trim() : '';
  switch (name) {
    case 'name':
      if (!val) return 'Your name is required.';
      if (val.length < 2 || val.length > 60) return 'Name must be 2 to 60 characters.';
      return '';
    case 'email':
      if (!val) return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || val.length > 190) {
        return 'Enter a valid email address.';
      }
      return '';
    case 'subject':
      if (!val) return 'Subject is required.';
      if (val.length < 3 || val.length > 120) return 'Subject must be 3 to 120 characters.';
      return '';
    case 'message':
      if (!val) return 'Message is required.';
      if (val.length < 10 || val.length > 1000) return 'Message must be 10 to 1000 characters.';
      return '';
    default:
      return '';
  }
}

export default function Contact() {
  const formRef = useRef(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [sentMsg, setSentMsg] = useState('');

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setServerError('');
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateContactField(name, value) }));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateContactField(name, form[name]) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');
    setSentMsg('');

    const keys = ['name', 'email', 'subject', 'message'];
    const nextErrors = {};
    const nextTouched = {};
    for (const k of keys) {
      nextTouched[k] = true;
      const err = validateContactField(k, form[k]);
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
      const res = await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setSentMsg(res.message);
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
      setErrors({});
      setTouched({});
      toast.success('Message sent!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not send message. Please retry.';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Get In Touch"
        title="Contact Us"
        description="Questions about NGO onboarding, recurring corporate donations, or community drives? Write directly to our coordination team."
      />

      <section className="fwms-container grid gap-8 py-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="fwms-card p-6">
            <h2 className="text-xl font-bold text-[#123D34]">Coordination Desk</h2>
            <p className="mt-2 text-sm text-[#4C635A]">
              Messages sent here are stored directly in our operations inbox for coordinator review.
            </p>
            <div className="mt-6 space-y-4 text-sm text-[#172B24]">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF5EC] text-[#12674E]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold">Partnership &amp; General Inquiries</p>
                  <p className="text-[#4C635A]">Use the contact form for fastest routing</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF5EC] text-[#12674E]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold">Surplus Pickup Coordination</p>
                  <p className="text-[#4C635A]">Active daily for future-dated food submissions</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF5EC] text-[#12674E]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold">Community Distribution Hubs</p>
                  <p className="text-[#4C635A]">Managed via verified partner NGOs across local zones</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sentMsg && (
            <div
              role="status"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-950"
            >
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#16A34A]" aria-hidden="true" />
              <div>
                <h2 className="font-bold">Message Sent</h2>
                <p className="mt-1 text-sm">{sentMsg}</p>
              </div>
            </div>
          )}

          <div className="fwms-card p-6 sm:p-8">
            <h2 id="contact-form-title" className="text-2xl font-bold text-[#123D34]">
              Send a Message
            </h2>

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
              aria-labelledby="contact-form-title"
              className="mt-6 grid gap-5"
            >
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave empty</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => updateField('website', e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={60}
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    aria-invalid={Boolean(touched.name && errors.name)}
                    className="fwms-input"
                  />
                  {touched.name && errors.name && (
                    <p className="mt-1.5 text-xs font-medium text-[#EF4444]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={190}
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(touched.email && errors.email)}
                    className="fwms-input"
                  />
                  {touched.email && errors.email && (
                    <p className="mt-1.5 text-xs font-medium text-[#EF4444]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={120}
                  placeholder="e.g., NGO Partnership Request"
                  value={form.subject}
                  onChange={(e) => updateField('subject', e.target.value)}
                  onBlur={() => handleBlur('subject')}
                  aria-invalid={Boolean(touched.subject && errors.subject)}
                  className="fwms-input"
                />
                {touched.subject && errors.subject && (
                  <p className="mt-1.5 text-xs font-medium text-[#EF4444]">{errors.subject}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  maxLength={1000}
                  placeholder="Share how we can help..."
                  value={form.message}
                  onChange={(e) => updateField('message', e.target.value)}
                  onBlur={() => handleBlur('message')}
                  aria-invalid={Boolean(touched.message && errors.message)}
                  className="fwms-input"
                />
                {touched.message && errors.message && (
                  <p className="mt-1.5 text-xs font-medium text-[#EF4444]">{errors.message}</p>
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
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" aria-hidden="true" />
                    <span>Send Message</span>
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
