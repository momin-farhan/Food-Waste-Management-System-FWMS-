import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  User,
  Utensils,
} from 'lucide-react';
import PageHeader from '../Components/PageHeader';
import { submitPublicDonation } from '../services/api';

const FOOD_TYPE_OPTIONS = [
  'Rice & Dal',
  'Chapati & Sabzi',
  'Biryani',
  'Khichdi',
  'Poha',
  'Bread & Bakery',
  'Fresh Fruits',
  'Vegetables & Produce',
  'Packaged Dry Rations',
  'Sweets',
  'Other',
];

function getMinLocalDatetime() {
  const d = new Date(Date.now() + 15 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function validateField(name, value, form) {
  const val = typeof value === 'string' ? value.trim() : '';
  switch (name) {
    case 'donor_name':
      if (!val) return 'Donor name is required.';
      if (val.length < 2 || val.length > 50) return 'Donor name must be 2 to 50 characters.';
      return '';
    case 'contact_no': {
      const cleaned = val.replace(/[\s().-]/g, '');
      if (!cleaned) return 'Contact number is required.';
      if (!/^\+?\d{7,14}$/.test(cleaned) || cleaned.length > 15) {
        return 'Enter a valid phone number (7 to 15 digits).';
      }
      return '';
    }
    case 'pickup_address':
      if (!val) return 'Pickup address is required.';
      if (val.length < 5 || val.length > 150) return 'Pickup address must be 5 to 150 characters.';
      return '';
    case 'food_type':
      if (!val) return 'Select a food type.';
      return '';
    case 'custom_food_type':
      if (form.food_type === 'Other') {
        if (!val) return 'Specify the food type.';
        if (val.length < 2 || val.length > 50) return 'Food type must be 2 to 50 characters.';
      }
      return '';
    case 'quantity': {
      if (!val) return 'Food quantity in kg is required.';
      const qty = Number(val);
      if (!Number.isInteger(qty) || qty <= 0 || qty > 100000) {
        return 'Enter a positive whole number in kilograms (1 to 100,000).';
      }
      return '';
    }
    case 'expiry_time': {
      if (!val) return 'Expiry date and time are required.';
      const dt = new Date(val);
      if (Number.isNaN(dt.getTime()) || dt.getTime() <= Date.now()) {
        return 'Expiry date and time must be strictly in the future.';
      }
      return '';
    }
    case 'notes':
      if (val.length > 500) return 'Additional notes must be 500 characters or fewer.';
      return '';
    default:
      return '';
  }
}

export default function DonateFood() {
  const minExpiry = useMemo(() => getMinLocalDatetime(), []);
  const formRef = useRef(null);

  const [form, setForm] = useState({
    donor_name: '',
    contact_no: '',
    pickup_address: '',
    food_type: '',
    custom_food_type: '',
    quantity: '',
    expiry_time: '',
    notes: '',
    website: '',
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const updateField = (name, value) => {
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setServerError('');
    if (errors[name]) {
      const nextErr = validateField(name, value, nextForm);
      setErrors((prev) => ({ ...prev, [name]: nextErr }));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, form[name], form);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');

    const fieldsToCheck = [
      'donor_name',
      'contact_no',
      'pickup_address',
      'food_type',
      ...(form.food_type === 'Other' ? ['custom_food_type'] : []),
      'quantity',
      'expiry_time',
      'notes',
    ];

    const nextErrors = {};
    const nextTouched = {};
    for (const key of fieldsToCheck) {
      nextTouched[key] = true;
      const msg = validateField(key, form[key], form);
      if (msg) nextErrors[key] = msg;
    }
    setTouched((prev) => ({ ...prev, ...nextTouched }));
    setErrors(nextErrors);

    const firstInvalid = fieldsToCheck.find((k) => nextErrors[k]);
    if (firstInvalid) {
      const el = formRef.current?.querySelector(`[name="${firstInvalid}"]`);
      el?.focus();
      return;
    }

    const resolvedFoodType =
      form.food_type === 'Other' ? form.custom_food_type.trim() : form.food_type.trim();

    setSubmitting(true);
    try {
      const result = await submitPublicDonation({
        donor_name: form.donor_name.trim(),
        contact_no: form.contact_no.trim(),
        pickup_address: form.pickup_address.trim(),
        food_type: resolvedFoodType,
        quantity: Number(form.quantity),
        expiry_time: form.expiry_time,
        notes: form.notes.trim(),
        website: form.website,
      });
      setConfirmation(result);
      setForm({
        donor_name: '',
        contact_no: '',
        pickup_address: '',
        food_type: '',
        custom_food_type: '',
        quantity: '',
        expiry_time: '',
        notes: '',
        website: '',
      });
      setErrors({});
      setTouched({});
      toast.success('Donation submitted successfully!');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Unable to submit donation right now. Please check your details and try again.';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Public Food Donation"
        title="Donate Surplus Food"
        description="Submit edible surplus food in under two minutes. Our coordinator receives every entry as Pending and assigns a volunteer pickup."
      />

      <section className="fwms-container grid gap-8 py-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {confirmation && (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-emerald-950"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#16A34A]" aria-hidden="true" />
                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold">Donation Registered (#{confirmation.donation_id})</h2>
                  <p className="text-sm">{confirmation.message}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    Current Status: {confirmation.status}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="fwms-card p-6 sm:p-8">
            <h2 id="donate-form-title" className="text-2xl font-bold text-[#123D34]">
              Donation Details
            </h2>
            <p className="mt-1 text-sm text-[#4C635A]">
              Fields marked with * are required. Your contact number is kept private for pickup coordination only.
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
              aria-labelledby="donate-form-title"
              className="mt-6 grid gap-5"
            >
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="donate-website">Leave empty</label>
                <input
                  id="donate-website"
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
                  <label htmlFor="donor_name" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                    Donor Name *
                  </label>
                  <input
                    id="donor_name"
                    name="donor_name"
                    type="text"
                    required
                    maxLength={50}
                    autoComplete="name"
                    placeholder="e.g., Green Leaf Kitchen"
                    value={form.donor_name}
                    onChange={(e) => updateField('donor_name', e.target.value)}
                    onBlur={() => handleBlur('donor_name')}
                    aria-invalid={Boolean(touched.donor_name && errors.donor_name)}
                    aria-describedby={errors.donor_name ? 'err-donor_name' : undefined}
                    className="fwms-input"
                  />
                  {touched.donor_name && errors.donor_name && (
                    <p id="err-donor_name" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                      {errors.donor_name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact_no" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                    Contact Number *
                  </label>
                  <input
                    id="contact_no"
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
                    aria-describedby={errors.contact_no ? 'err-contact_no' : 'help-contact_no'}
                    className="fwms-input"
                  />
                  <p id="help-contact_no" className="mt-1 text-xs text-[#4C635A]">
                    7–15 digits. Repeat donors are linked safely without exposing prior records.
                  </p>
                  {touched.contact_no && errors.contact_no && (
                    <p id="err-contact_no" className="mt-1 text-xs font-medium text-[#EF4444]">
                      {errors.contact_no}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="pickup_address" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Pickup Address *
                </label>
                <textarea
                  id="pickup_address"
                  name="pickup_address"
                  rows={2}
                  required
                  maxLength={150}
                  autoComplete="street-address"
                  placeholder="Building, street name, landmark, and area"
                  value={form.pickup_address}
                  onChange={(e) => updateField('pickup_address', e.target.value)}
                  onBlur={() => handleBlur('pickup_address')}
                  aria-invalid={Boolean(touched.pickup_address && errors.pickup_address)}
                  aria-describedby={errors.pickup_address ? 'err-pickup_address' : undefined}
                  className="fwms-input"
                />
                {touched.pickup_address && errors.pickup_address && (
                  <p id="err-pickup_address" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                    {errors.pickup_address}
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="food_type" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                    Food Type *
                  </label>
                  <select
                    id="food_type"
                    name="food_type"
                    required
                    value={form.food_type}
                    onChange={(e) => updateField('food_type', e.target.value)}
                    onBlur={() => handleBlur('food_type')}
                    aria-invalid={Boolean(touched.food_type && errors.food_type)}
                    aria-describedby={errors.food_type ? 'err-food_type' : undefined}
                    className="fwms-input"
                  >
                    <option value="">Select food category</option>
                    {FOOD_TYPE_OPTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  {touched.food_type && errors.food_type && (
                    <p id="err-food_type" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                      {errors.food_type}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="quantity" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                    Food Quantity (kg) *
                  </label>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min={1}
                    max={100000}
                    step={1}
                    inputMode="numeric"
                    required
                    placeholder="e.g., 15"
                    value={form.quantity}
                    onChange={(e) => updateField('quantity', e.target.value)}
                    onBlur={() => handleBlur('quantity')}
                    aria-invalid={Boolean(touched.quantity && errors.quantity)}
                    aria-describedby={errors.quantity ? 'err-quantity' : undefined}
                    className="fwms-input"
                  />
                  {touched.quantity && errors.quantity && (
                    <p id="err-quantity" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                      {errors.quantity}
                    </p>
                  )}
                </div>
              </div>

              {form.food_type === 'Other' && (
                <div>
                  <label htmlFor="custom_food_type" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                    Specify Food Type *
                  </label>
                  <input
                    id="custom_food_type"
                    name="custom_food_type"
                    type="text"
                    required
                    maxLength={50}
                    placeholder="e.g., Idli & Sambar"
                    value={form.custom_food_type}
                    onChange={(e) => updateField('custom_food_type', e.target.value)}
                    onBlur={() => handleBlur('custom_food_type')}
                    aria-invalid={Boolean(touched.custom_food_type && errors.custom_food_type)}
                    aria-describedby={errors.custom_food_type ? 'err-custom_food_type' : undefined}
                    className="fwms-input"
                  />
                  {touched.custom_food_type && errors.custom_food_type && (
                    <p id="err-custom_food_type" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                      {errors.custom_food_type}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="expiry_time" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Expiry Date and Time *
                </label>
                <input
                  id="expiry_time"
                  name="expiry_time"
                  type="datetime-local"
                  min={minExpiry}
                  required
                  value={form.expiry_time}
                  onChange={(e) => updateField('expiry_time', e.target.value)}
                  onBlur={() => handleBlur('expiry_time')}
                  aria-invalid={Boolean(touched.expiry_time && errors.expiry_time)}
                  aria-describedby={errors.expiry_time ? 'err-expiry_time' : 'help-expiry_time'}
                  className="fwms-input"
                />
                <p id="help-expiry_time" className="mt-1 text-xs text-[#4C635A]">
                  Must be a future date and time. Expired food is automatically rejected.
                </p>
                {touched.expiry_time && errors.expiry_time && (
                  <p id="err-expiry_time" className="mt-1 text-xs font-medium text-[#EF4444]">
                    {errors.expiry_time}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="notes" className="mb-1.5 block text-sm font-semibold text-[#172B24]">
                  Additional Notes (Optional)
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  maxLength={500}
                  placeholder="Dietary notes (vegetarian/allergens), packaging details, or preferred pickup window"
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  onBlur={() => handleBlur('notes')}
                  aria-invalid={Boolean(touched.notes && errors.notes)}
                  aria-describedby={errors.notes ? 'err-notes' : undefined}
                  className="fwms-input"
                />
                {touched.notes && errors.notes && (
                  <p id="err-notes" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                    {errors.notes}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#12674E] px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#123D34] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Submitting Donation...</span>
                  </>
                ) : (
                  <>
                    <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                    <span>Submit Food Donation</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="fwms-card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#123D34]">
              <ShieldCheck className="h-5 w-5 text-[#12674E]" aria-hidden="true" />
              <span>Safety &amp; Privacy Guidelines</span>
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#4C635A]">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                <span>Pack cooked meals in clean, sealed food-grade containers with realistic expiry times.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                <span>Estimate total weight in whole kilograms so volunteers bring suitable transport.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                <span>Your phone number and address are never displayed on public pages.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                <span>Provide clear gate or landmark instructions for faster volunteer pickup.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-[#123D34] p-6 text-white">
            <Utensils className="h-6 w-6 text-[#DEF68D]" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold">Need recurring pickup?</h3>
            <p className="mt-1.5 text-sm text-[#D7E6DF]">
              Restaurants, cafeterias, and caterers can coordinate regular surplus pickups via our
              contact page.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#DEF68D] px-4 py-2 text-xs font-bold text-[#123D34]"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Contact Coordinator</span>
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
