import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Camera, Loader2, X } from 'lucide-react';
import { isValidCzPhone, formatCzPhone } from '../lib/validation';
import { trackFormStart, trackFormError, trackLead } from '../lib/analytics';
import { getLeadAttribution } from '../lib/attribution';
import { cityOf } from '../lib/city';
import { TrustLine } from './TrustLine';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const MAX_PHOTO_MB = 8;

/**
 * Krátký poptávkový formulář na stránkách služeb (audit 11/2026).
 *
 * Max. 4 pole – jméno, telefon, obec, co potřebujete – a nepovinná fotka.
 * Posílá do stejného endpointu jako /rezervace (POST /api/bookings), služba
 * je předvyplněná podle stránky. E-mail se nechce; backend pak zákazníkovi
 * jen nepošle potvrzení (admin upozornění odchází vždy).
 *
 * Měření: form_start při první interakci, generate_lead AŽ po 2xx odpovědi,
 * pak přesměrování na /dekujeme. Fotka se nahrává až po uložení poptávky –
 * její selhání poptávku nezahodí.
 */
const QuickLeadForm = ({ service, pageSlug, pageLabel, heading = 'Rychlá poptávka' }) => {
  const navigate = useNavigate();
  const formId = `kratky-formular`;
  const formLocation = `kratky-formular:${pageSlug}`;
  const fileRef = useRef(null);
  const [data, setData] = useState({ name: '', phone: '', city: '', need: '' });
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);

  const update = (field, value) => {
    trackFormStart(formId);
    setData((d) => ({ ...d, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const onPhoto = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > MAX_PHOTO_MB * 1024 * 1024) {
      setErrors((er) => ({ ...er, photo: `Fotka je větší než ${MAX_PHOTO_MB} MB` }));
      e.target.value = '';
      return;
    }
    setErrors((er) => ({ ...er, photo: undefined }));
    setPhoto(f);
  };

  const validate = () => {
    const errs = {};
    if (!data.name.trim()) errs.name = 'Vyplňte prosím jméno';
    if (!data.phone.trim()) errs.phone = 'Vyplňte prosím telefon';
    else if (!isValidCzPhone(data.phone)) errs.phone = 'Telefon nevypadá správně – zkuste formát 730 588 372';
    if (!data.city.trim()) errs.city = 'Napište obec';
    if (!data.need.trim()) errs.need = 'Napište, co potřebujete';
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      trackFormError(first, formId);
      const el = document.querySelector(`[data-quick-field="${first}"]`);
      if (el) el.focus();
    }
    return !first;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    setFailed(false);
    const { default: axios } = await import('axios');
    const target = new Date();
    target.setDate(target.getDate() + 14);
    try {
      const res = await axios.post(`${API}/bookings`, {
        service,
        property_size: 0,
        condition: 'normal',
        additional_services: [],
        preferred_date: target.toISOString().split('T')[0],
        preferred_time: 'anytime',
        deadline: null,
        preferred_channel: 'phone',
        customer_name: data.name.trim(),
        customer_phone: data.phone.trim(),
        property_address: data.city.trim(),
        notes: `[KRÁTKÝ FORMULÁŘ – ${pageLabel}]\n${data.need.trim()}`,
        attribution: getLeadAttribution(formLocation),
      });
      const id = res.data && res.data.id;

      // Konverze až po potvrzení serveru
      trackLead({
        formId,
        serviceType: service,
        preferredChannel: 'phone',
        city: cityOf(data.city),
        formLocation,
        leadId: id,
      });

      let photoFailed = false;
      if (photo && id) {
        try {
          const fd = new FormData();
          fd.append('file', photo);
          await axios.post(`${API}/bookings/${id}/photos`, fd, { timeout: 60000 });
        } catch {
          photoFailed = true;
        }
      }
      navigate('/dekujeme', {
        state: { bookingNumber: String(id || '').slice(0, 8).toUpperCase(), photoFailed },
      });
    } catch (err) {
      trackFormError('submit_failed', formId);
      setFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  const input = 'w-full rounded-xl border border-gray-300 bg-white px-4 h-12 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#3FA34D] focus:border-[#3FA34D]';
  const errCls = 'border-red-400';
  const Err = ({ f }) => (errors[f] ? <p role="alert" className="text-sm text-red-600 mt-1">{errors[f]}</p> : null);

  return (
    <section id="poptavka" className="py-10 bg-white scroll-mt-20" data-testid="quick-lead-form" data-track-location="kratky_formular">
      <div className="max-w-xl mx-auto px-4">
        <div className="rounded-2xl border border-[#3FA34D]/30 bg-[#F0FDF4] p-5 sm:p-7 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-1" style={{ fontFamily: 'Poppins, sans-serif' }}>
            {heading}
          </h2>
          <p className="text-gray-600 mb-4 text-sm">Čtyři údaje a máte hotovo. Ozveme se a domluvíme obhlídku zdarma.</p>

          <form onSubmit={submit} noValidate className="space-y-3">
            <div>
              <label htmlFor={`q-name-${pageSlug}`} className="block text-sm font-medium text-gray-800 mb-1">Jméno</label>
              <input id={`q-name-${pageSlug}`} data-quick-field="name" data-testid="quick-name" autoComplete="name"
                className={`${input} ${errors.name ? errCls : ''}`} value={data.name}
                onChange={(e) => update('name', e.target.value)} aria-invalid={!!errors.name} />
              <Err f="name" />
            </div>
            <div>
              <label htmlFor={`q-phone-${pageSlug}`} className="block text-sm font-medium text-gray-800 mb-1">Telefon</label>
              <input id={`q-phone-${pageSlug}`} data-quick-field="phone" data-testid="quick-phone" type="tel" inputMode="tel" autoComplete="tel"
                className={`${input} ${errors.phone ? errCls : ''}`} value={data.phone} placeholder="730 588 372"
                onChange={(e) => update('phone', formatCzPhone(e.target.value))} aria-invalid={!!errors.phone} />
              <Err f="phone" />
            </div>
            <div>
              <label htmlFor={`q-city-${pageSlug}`} className="block text-sm font-medium text-gray-800 mb-1">Obec</label>
              <input id={`q-city-${pageSlug}`} data-quick-field="city" data-testid="quick-city" autoComplete="address-level2"
                className={`${input} ${errors.city ? errCls : ''}`} value={data.city} placeholder="např. Trutnov"
                onChange={(e) => update('city', e.target.value)} aria-invalid={!!errors.city} />
              <Err f="city" />
            </div>
            <div>
              <label htmlFor={`q-need-${pageSlug}`} className="block text-sm font-medium text-gray-800 mb-1">Co potřebujete</label>
              <textarea id={`q-need-${pageSlug}`} data-quick-field="need" data-testid="quick-need" rows={3}
                className={`${input} h-auto py-3 ${errors.need ? errCls : ''}`} value={data.need}
                placeholder="např. pokácet 2 smrky u domu, cca 15 m"
                onChange={(e) => update('need', e.target.value)} aria-invalid={!!errors.need} />
              <Err f="need" />
            </div>

            <div>
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" id={`q-photo-${pageSlug}`}
                data-testid="quick-photo" onChange={onPhoto} />
              {photo ? (
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Camera className="w-4 h-4 text-[#2E8B3E]" aria-hidden="true" />
                  <span className="truncate">{photo.name}</span>
                  <button type="button" onClick={() => { setPhoto(null); if (fileRef.current) fileRef.current.value = ''; }}
                    className="text-gray-500 hover:text-gray-800" aria-label="Odebrat fotku">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label htmlFor={`q-photo-${pageSlug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#2E8B3E] cursor-pointer hover:underline">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  Přidat fotku (nepovinné)
                </label>
              )}
              <Err f="photo" />
            </div>

            <TrustLine className="pt-1" />

            <button type="submit" disabled={submitting} data-testid="quick-submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2E8B3E] hover:bg-[#256F32] disabled:opacity-70 text-white font-bold h-14 text-base shadow-lg">
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> : null}
              {submitting ? 'Odesílám…' : 'Odeslat poptávku'}
              {!submitting && <ArrowRight className="w-5 h-5" aria-hidden="true" />}
            </button>

            {failed && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2" data-testid="quick-failed">
                Odeslání se nezdařilo. Zkuste to prosím znovu, nebo nám napište na WhatsApp.
              </p>
            )}

            <p className="text-xs text-gray-500">
              Údaje použijeme jen k vyřízení poptávky. <Link to="/gdpr" className="underline">Ochrana osobních údajů</Link>
            </p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default QuickLeadForm;
