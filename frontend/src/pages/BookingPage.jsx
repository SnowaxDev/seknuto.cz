import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import SEOHead from '../components/SEOHead';
import { 
  ChevronLeft, ChevronRight, Check,
  Scissors, Sprout, Leaf, TreeDeciduous, Package, HelpCircle,
  User, Phone, Mail, MapPin, Loader2, Tag, CheckCircle, XCircle,
  Sun, Snowflake, Flower2, Truck, ChevronDown, ChevronUp, Banknote, Gift,
  ClipboardList, Building2, Home, Shovel, Flame, Axe, Camera, X
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Checkbox } from '../components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';
import {
  trackFormStart, trackFormStep, trackLead, trackFormError, resetFormTracking,
} from '../lib/analytics';
import { TEL_HREF, PHONE_DISPLAY, WHATSAPP_HREF, whatsappHref } from '../config/contact';
import { TrustStrip } from '../components/BookingReassurance';
import { isValidCzPhone, isValidEmail, formatCzPhone, serviceFromParam } from '../lib/validation';
import { getLeadAttribution } from '../lib/attribution';
import {
  TREE_SERVICE, TREE_COUNT_CHOICES, TREE_HEIGHT_CHOICES, TREE_NEAR_CHOICES,
  notesWithTreeDetails, compressPhoto, MAX_PHOTOS,
} from '../lib/bookingExtras';


const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Rozpracovaná poptávka přežije obnovení stránky i omylem zavřený prohlížeč.
const DRAFT_KEY = 'seknuto_booking_draft';

// Výchozí stav formuláře – jedno místo pro první načtení i „Nová poptávka"
const INITIAL_FORM = {
  service: '',
  property_size: 100,
  condition: 'normal',
  additional_services: [],
  preferred_date: null,
  preferred_time: 'anytime',
  deadline: '',
  preferred_channel: 'phone',
  alternative_date: null,
  customer_name: '',
  customer_phone: '',
  customer_email: '',
  property_address: '',
  notes: '',
  estimated_price: 0,
  // Checkbox je pryč (audit 11/2026) – údaje zpracováváme kvůli vyřízení
  // poptávky, k tomu souhlas nepotřebujeme; informaci dáváme textem u tlačítka.
  gdpr_consent: true,
  // Kácení: místo m² se ptáme na to, co určuje cenu (viz lib/bookingExtras)
  tree_count: '',
  tree_height: '',
  tree_near: [],
  coupon_code: '',
  voucher_fixed_discount: 0,
};

// U zarostlých ploch dává smysl jen „zarostlý" stav – ne „Běžný stav"
const DEFAULT_CONDITION = {
  overgrown: 'overgrown',
  land_clearing: 'very_neglected',
};

// „Kdy by se vám to hodilo?" – volitelné. `days` slouží k dopočtu
// preferred_date, které backend a admin očekávají.
const DEADLINE_CHOICES = [
  { id: '', label: 'Kdykoli – domluvíme se', days: 14 },
  { id: 'asap', label: 'Co nejdřív', days: 7 },
  { id: '2weeks', label: 'Do 14 dnů', days: 14 },
  { id: 'season', label: 'Nespěchá', days: 60 },
];

const deadlineLabel = (id) => (DEADLINE_CHOICES.find((d) => d.id === (id || '')) || DEADLINE_CHOICES[0]).label;


// Fixní hlavička webu mění výšku podle breakpointu (61 → 76 → 81 px). Kdybychom
// odsazení zadali natvrdo, formulář by se na některých šířkách schoval pod menu.
// Měříme ji proto za běhu a výsledek dáme do CSS proměnné, ze které si bere
// odsazení i výška shellu – ty dvě hodnoty na sobě musí sedět.
const useSiteHeaderHeight = () => {
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return undefined;
    const apply = () => {
      document.documentElement.style.setProperty('--site-header-h', `${Math.round(header.getBoundingClientRect().height)}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(header);
    window.addEventListener('resize', apply);
    return () => { ro.disconnect(); window.removeEventListener('resize', apply); };
  }, []);
};

const BookingPage = () => {
  useSiteHeaderHeight();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  // Krok 1 má dva pohledy: seznam služeb → detaily vybrané služby
  const [step1View, setStep1View] = useState('list');
  const [submitFailed, setSubmitFailed] = useState(false);
  const [showCoupon, setShowCoupon] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  // Krátké číslo poptávky, které zákazník napíše do WhatsAppu (začátek ID v adminu)
  const bookingNumber = bookingId ? String(bookingId).slice(0, 8).toUpperCase() : '';
  const [couponCode, setCouponCode] = useState('');
  const [couponValid, setCouponValid] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [tierInfo, setTierInfo] = useState(null);
  const [activeVoucher, setActiveVoucher] = useState(null);
  
  // Collapsible sections state
  const [expandedSection, setExpandedSection] = useState('basic'); // 'basic', 'packages', 'other'
  
  // Custom order specific state
  const [customOrderTypes, setCustomOrderTypes] = useState([]);
  const [customOrderDescription, setCustomOrderDescription] = useState('');
  const [customOrderCustomerType, setCustomOrderCustomerType] = useState('individual'); // 'individual' | 'company'

  const [formData, setFormData] = useState({ ...INITIAL_FORM });
  // Fotky nedáváme do konceptu v sessionStorage – jsou na něj moc velké
  const [photos, setPhotos] = useState([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const isTreeFelling = formData.service === TREE_SERVICE;

  // Obnovení rozpracované poptávky a předvýběr služby z reklamy (?sluzba=)
  useEffect(() => {
    try {
      const draft = sessionStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (parsed && typeof parsed === 'object') {
          setFormData(prev => ({
            ...prev,
            ...parsed,
            gdpr_consent: true, // starší koncepty měly false z checkboxu
            // Datum se serializuje na string – vracíme ho zpět na Date
            preferred_date: parsed.preferred_date ? new Date(parsed.preferred_date) : null,
          }));
          if (parsed.service) setStep1View('details');
        }
      }
    } catch { /* poškozený koncept ignorujeme, radši prázdný formulář */ }

    const wanted = searchParams.get('sluzba');
    const preselected = serviceFromParam(wanted);
    if (preselected) {
      setFormData(prev => ({ ...prev, service: preselected, condition: DEFAULT_CONDITION[preselected] || 'normal' }));
      setStep1View('details');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Průběžné ukládání – zákazník nesmí přijít o rozepsanou poptávku
  useEffect(() => {
    if (currentStep >= 3) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
    } catch { /* private mode / plná quota – tichý no-op */ }
  }, [formData, currentStep]);

  useEffect(() => {
    // Handle voucher from URL (from VoucherPage redirect)
    const voucherCode = searchParams.get('voucher');
    const autoApply = searchParams.get('auto_apply');
    
    if (voucherCode && autoApply === 'true') {
      const storedVoucher = localStorage.getItem('active_voucher');
      if (storedVoucher) {
        try {
          const v = JSON.parse(storedVoucher);
          setActiveVoucher(v);
          setCouponCode(v.code);
          if (v.discount_type === 'percentage') {
            setCouponValid(true);
            setCouponDiscount(v.discount_value);
            setFormData(prev => ({ ...prev, coupon_code: v.code }));
            toast.success(`Poukaz aktivován! Sleva ${v.discount_value}%`);
          } else if (v.discount_type === 'fixed_amount') {
            setCouponValid(true);
            setFormData(prev => ({ ...prev, coupon_code: v.code, voucher_fixed_discount: v.discount_value }));
            toast.success(`Poukaz aktivován! Sleva ${v.discount_value} Kč`);
          }
        } catch {}
      }
    } else {
      // Check saved coupon from newsletter
      const savedCoupon = localStorage.getItem('seknuto_coupon');
      if (savedCoupon) {
        setCouponCode(savedCoupon);
        validateCoupon(savedCoupon);
      }
    }
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Skip price calculation for custom orders, 'other', and project-based services
    if (formData.service === 'custom_order' || formData.service === 'other' || isProjectService(formData.service)) return;
    calculatePrice();
  }, [formData.service, formData.property_size, formData.condition, formData.additional_services]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-adjust property_size default based on service type
  useEffect(() => {
    if (formData.service) {
      // Set a reasonable default if not yet set
      if (formData.property_size === 0 || formData.property_size < 50) {
        setFormData(prev => ({ ...prev, property_size: 100 }));
      }
    }
  }, [formData.service]); // eslint-disable-line react-hooks/exhaustive-deps

  const calculatePrice = async () => {
    if (!formData.service || formData.property_size <= 0) return;
    
    try {
      const response = await axios.post(`${API}/pricing/calculate`, {
        service: formData.service,
        property_size: formData.property_size,
        condition: formData.condition,
        additional_services: formData.additional_services,
      });
      setFormData(prev => ({ ...prev, estimated_price: response.data.estimated_price }));
      setTierInfo(response.data.tier_info);
    } catch (error) {
      console.error('Failed to calculate price:', error);
    }
  };

  const validateCoupon = async (code) => {
    if (!code) {
      setCouponValid(null);
      setCouponDiscount(0);
      return;
    }
    
    setIsValidatingCoupon(true);
    try {
      const response = await axios.post(`${API}/coupons/validate`, { code: code.toUpperCase() });
      setCouponValid(true);
      setCouponDiscount(response.data.discount_percent);
      setFormData(prev => ({ ...prev, coupon_code: code.toUpperCase() }));
      toast.success(`Kupón platný! Sleva ${response.data.discount_percent}%`);
    } catch (error) {
      setCouponValid(false);
      setCouponDiscount(0);
      setFormData(prev => ({ ...prev, coupon_code: '' }));
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const getFinalPrice = () => {
    const base = formData.estimated_price;
    if (!base) return 0;
    // Voucher fixed discount
    if (formData.voucher_fixed_discount > 0) {
      return Math.max(0, base - formData.voucher_fixed_discount);
    }
    // Percentage coupon
    if (couponDiscount > 0) {
      return Math.round(base * (1 - couponDiscount / 100));
    }
    return base;
  };

  // Basic services – bez cen, vše po obhlídce
  const basicServices = [
    { id: 'lawn_mowing', icon: Scissors, title: 'Sekání trávy (bez hnojení)', price: 'Po obhlídce', unit: 'project', info: '✓ Úklid posečené trávy v ceně' },
    { id: 'lawn_with_fertilizer', icon: Sprout, title: 'Sekání trávy (s hnojením)', price: 'Po obhlídce', unit: 'project', info: '✓ Úklid posečené trávy v ceně' },
    { id: 'overgrown', icon: Leaf, title: 'Přerostlá tráva / hrubé sekání', price: 'Po obhlídce', unit: 'project', info: '✓ Úklid posečené trávy v ceně' },
    { id: 'land_clearing', icon: Flame, title: 'Likvidace a čištění pozemků', price: 'Po obhlídce', unit: 'project', info: 'Zarostlé parcely, křoviny, náletové dřeviny' },
    { id: 'tree_felling', icon: Axe, title: 'Kácení / rizikové kácení', price: 'Po obhlídce', unit: 'project', info: 'I u domu a vedení – po částech, se štěpkováním' },
    { id: 'tree_shrub_care', icon: TreeDeciduous, title: 'Stříhání keřů a ořez stromů', price: 'Po obhlídce', unit: 'project', info: 'Keře, túje, živé ploty, ořez stromů' },
    { id: 'garden_realization', icon: Sprout, title: 'Realizace zahrad', price: 'Po obhlídce', unit: 'project', info: 'Návrh, založení trávníku, výsadba, terénní úpravy' },
    { id: 'turf_laying', icon: Sprout, title: 'Pokládání trávníku', price: 'Po obhlídce', unit: 'project', info: 'Travní koberec i setí, příprava podloží' },
    { id: 'garden_work', icon: TreeDeciduous, title: 'Zahradnické práce', price: 'Po domluvě', unit: 'project', info: 'Pletí, výsadba, úpravy terénu' },
    { id: 'debris_hourly', icon: Truck, title: 'Odvoz odpadu', price: 'Po domluvě', unit: 'project', info: 'Nakládka a ekologická likvidace' },
  ];

  // Packages – bez cen
  const packages = [
    { id: 'spring_package', icon: Flower2, title: '🌸 Jarní balíček', price: 'Po obhlídce', color: 'border-pink-300 bg-pink-50', unit: 'project' },
    { id: 'summer_package', icon: Sun, title: '☀️ Letní balíček', price: 'Po obhlídce', color: 'border-yellow-300 bg-yellow-50', unit: 'project' },
    { id: 'autumn_package', icon: Leaf, title: '🍂 Podzimní balíček', price: 'Po obhlídce', color: 'border-orange-300 bg-orange-50', unit: 'project' },
    { id: 'winter_snow', icon: Snowflake, title: '❄️ Zimní balíček', price: 'Po obhlídce', color: 'border-blue-300 bg-blue-50', unit: 'project' },
    { id: 'vip_annual', icon: Package, title: '🌀 VIP Celoroční', price: 'Individuální', color: 'border-green-400 bg-green-50', popular: true, unit: 'project' },
  ];

  const additionalServices = [
    { id: 'mulching', label: 'Mulčování' },
    { id: 'debris_removal', label: 'Odvoz odpadu' },
  ];

  // Custom order work types
  const customOrderWorkTypes = [
    { id: 'terrain_work', label: 'Terénní úpravy (kopání děr, vykopávky...)', short: 'Terénní úpravy', icon: Shovel },
    { id: 'lawn_mowing_custom', label: 'Sekání trávy', short: 'Sekání trávy', icon: Scissors },
    { id: 'hedge_trimming', label: 'Stříhání keřů, živých plotů a tújí', short: 'Keře a túje', icon: TreeDeciduous },
    { id: 'tree_felling', label: 'Kácení a ořez stromů', short: 'Kácení a ořez', icon: TreeDeciduous },
    { id: 'garden_realization_custom', label: 'Realizace zahrady (návrh, založení trávníku)', short: 'Realizace zahrady', icon: Sprout },
    { id: 'garden_cleanup', label: 'Čištění zahrady (ozimování, úklid listí...)', short: 'Úklid zahrady', icon: Leaf },
    { id: 'planting', label: 'Výsadba (stromy, keře, záhony)', short: 'Výsadba', icon: Sprout },
    { id: 'fertilizing', label: 'Hnojení', short: 'Hnojení', icon: Flower2 },
    { id: 'event_prep', label: 'Příprava na akci (grill, firemní akce...)', short: 'Příprava na akci', icon: Package },
    { id: 'other_custom', label: 'Jiné (popište níže)', short: 'Jiné', icon: HelpCircle },
  ];

  const toggleCustomOrderType = (typeId) => {
    setCustomOrderTypes(prev =>
      prev.includes(typeId) ? prev.filter(t => t !== typeId) : [...prev, typeId]
    );
  };

  // Konkrétní den po zákazníkovi nechceme (naši obsazenost nezná a termín se
  // stejně ladí telefonicky). Backend ale datum vyžaduje – dopočítáme ho.
  const resolveTargetDate = () => {
    const choice = DEADLINE_CHOICES.find((d) => d.id === (formData.deadline || '')) || DEADLINE_CHOICES[0];
    const d = new Date();
    d.setDate(d.getDate() + choice.days);
    return d;
  };

  // Helper to check if service is custom order
  const isCustomOrder = (serviceId) => serviceId === 'custom_order';

  // Helper to check if service is hourly (DEPRECATED - no hourly rates now)
  const isHourlyService = (serviceId) => {
    return false; // No more hourly services
  };

  // Helper to check if service is project-based (all services are now project-based, no price calculator)
  const isProjectService = (serviceId) => {
    return true; // All services are now "price after inspection"
  };

  // Get current service unit
  const getServiceUnit = () => {
    const service = [...basicServices, ...packages].find(s => s.id === formData.service);
    return service?.unit || 'm2';
  };

  // Tři kroky: čím méně obrazovek, tím víc dokončených poptávek.
  // Detaily služby jsou součástí 1. kroku (zobrazí se po výběru služby),
  // termín je volitelný výběr v kontaktu.
  const steps = [
    { num: 1, title: 'Služba' },
    { num: 2, title: 'Kontakt' },
    { num: 3, title: 'Hotovo' },
  ];

  const handleNext = () => {
    // Ze seznamu služeb nejdřív na detaily vybrané služby (pořád krok 1)
    if (currentStep === 1 && step1View === 'list') {
      if (!formData.service) { toast.error('Vyberte prosím službu'); return; }
      setStep1View('details');
      return;
    }
    if (validateStep(currentStep)) {
      const next = currentStep + 1;
      trackFormStep(next, steps.find(s => s.num === next)?.title || String(next));
      setCurrentStep(next);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!formData.service) {
          toast.error('Vyberte prosím službu');
          return false;
        }
        if (isCustomOrder(formData.service) && customOrderTypes.length === 0) {
          toast.error('Vyberte alespoň jeden typ práce');
          return false;
        }
        return true; // m² je jen orientační údaj pro obhlídku
      case 2:
        {
          const errs = {};
          if (!formData.customer_name.trim()) errs.customer_name = 'Vyplňte prosím jméno';
          if (!formData.customer_phone.trim()) errs.customer_phone = 'Vyplňte prosím telefon';
          else if (!isValidCzPhone(formData.customer_phone)) errs.customer_phone = 'Telefon nevypadá správně – zkuste formát 730 588 372';
          if (!formData.property_address.trim()) errs.property_address = 'Napište alespoň obec';
          // E-mail je nepovinný (pošleme na něj jen potvrzení) – kontrolujeme ho,
          // jen když ho zákazník vyplnil
          if (formData.customer_email.trim() && !isValidEmail(formData.customer_email)) errs.customer_email = 'E-mail nevypadá správně';
          setFieldErrors(errs);
          if (Object.keys(errs).length > 0) {
            trackFormError(Object.keys(errs)[0]);
            focusFirstError(Object.keys(errs)[0]);
            return false;
          }
          return true;
        }
        return true;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    if (photoBusy) { toast('Chvilku – ještě zpracovávám fotku'); return; }
    if (!validateStep(2)) return;
    
    setIsSubmitting(true);
    try {
      // For custom orders, build notes from the custom order form
      let notesValue = notesWithTreeDetails(formData);
      if (isCustomOrder(formData.service)) {
        // Do poznámky čitelné názvy – dřív tu admin viděl interní ID (terrain_work…)
        const typesText = customOrderTypes
          .map(t => customOrderWorkTypes.find(w => w.id === t)?.label || t)
          .join(', ');
        const customerTypeText = customOrderCustomerType === 'company' ? 'Firma' : 'Soukromá osoba';
        notesValue = `[ZAKÁZKOVÁ PRÁCE]\nTyp zákazníka: ${customerTypeText}\nTypy prací: ${typesText}\nPopis: ${customOrderDescription}${formData.notes ? '\nPoznámka: ' + formData.notes : ''}`;
      }

      const { tree_count, tree_height, tree_near, ...formFields } = formData; // eslint-disable-line no-unused-vars
      const payload = {
        ...formFields,
        // U kácení se plocha nezadává – výchozích 100 m² by v adminu mátlo
        property_size: isTreeFelling ? 0 : formData.property_size,
        photos,
        // Původ poptávky pro offline konverze (gclid, utm_*, GA client_id)
        attribution: getLeadAttribution(),
        deadline: formData.deadline || null,
        notes: notesValue,
        // Backend i admin očekávají konkrétní datum – u rozsahů posíláme
        // dopočítaný cílový termín, ať zůstane kontrakt beze změny.
        preferred_date: resolveTargetDate().toISOString().split('T')[0],
        alternative_date: formData.alternative_date ? formData.alternative_date.toISOString().split('T')[0] : null,
      };
      
      const response = await axios.post(`${API}/bookings`, payload);
      setBookingId(response.data.id);
      
      // Clear localStorage
      localStorage.removeItem('active_voucher');
      localStorage.removeItem('seknuto_coupon');
      
      // generate_lead až po potvrzení serveru – klik na tlačítko není konverze
      trackLead({ serviceType: formData.service, preferredChannel: formData.preferred_channel });
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* private mode */ }

      setCurrentStep(3);
      toast.success('Poptávka odeslána!');
    } catch (error) {
      console.error('Booking failed:', error);
      trackFormError('submit_failed');
      setSubmitFailed(true);
      toast.error('Odeslání se nezdařilo. Zkuste to prosím znovu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fokus na první chybné pole – jinak zákazník na mobilu netuší, kde je problém.
  const focusFirstError = (field) => {
    if (typeof document === 'undefined') return;
    window.requestAnimationFrame(() => {
      const el = document.querySelector(`[data-field="${field}"]`);
      if (el) { el.focus?.(); el.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); }
    });
  };

  const updateFormData = (field, value) => {
    // První skutečná interakce = začátek vyplňování (posílá se jen jednou)
    trackFormStart();
    // Jakmile zákazník pole opraví, chybu schováme
    setFieldErrors(prev => (prev[field] ? { ...prev, [field]: undefined } : prev));
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleAdditionalService = (serviceId) => {
    setFormData(prev => ({
      ...prev,
      additional_services: prev.additional_services.includes(serviceId)
        ? prev.additional_services.filter(s => s !== serviceId)
        : [...prev.additional_services, serviceId]
    }));
  };

  const selectService = (serviceId, section) => {
    updateFormData('service', serviceId);
    // U zarostlých ploch rovnou předvolíme odpovídající stav – „Běžný stav"
    // by tu byl nesmysl a zákazník by ho nejspíš nepřepnul
    updateFormData('condition', DEFAULT_CONDITION[serviceId] || 'normal');
    setStep1View('details');
    // Auto-collapse other sections when service is selected
    setExpandedSection(section);
  };

  const getServiceName = (id) => {
    if (id === 'custom_order') return 'Služby na objednávku';
    if (id === 'other') return 'Jiná služba';
    const service = [...basicServices, ...packages].find(s => s.id === id);
    return service ? service.title : id;
  };

  // Collapsible Section Component
  const CollapsibleSection = ({ title, icon: Icon, isExpanded, onToggle, badge, children }) => (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors ${
          isExpanded ? 'bg-[#F0FDF4]' : 'hover:bg-gray-50'
        }`}
        data-testid={`section-toggle-${title.toLowerCase().replace(/\s/g, '-')}`}
      >
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${isExpanded ? 'text-[#3FA34D]' : 'text-gray-500'}`} />
          <span className={`font-semibold text-sm ${isExpanded ? 'text-[#3FA34D]' : 'text-gray-700'}`}>{title}</span>
          {badge && (
            <span className="text-xs bg-[#3FA34D] text-white px-2 py-0.5 rounded-full">{badge}</span>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-[#3FA34D]" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {isExpanded && (
        <div className="px-3 pb-2 pt-0 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );

  return (
    <div className="booking-shell flex flex-col bg-gray-50 overflow-hidden" data-testid="booking-page">
      <SEOHead
        title={isTreeFelling
          ? 'Poptávka kácení stromů – obhlídka zdarma | SeknuTo.cz'
          : 'Nezávazná poptávka – zahradní práce, kácení, sekání | SeknuTo.cz'}
        description="Pošlete nezávaznou poptávku na kácení stromů, sekání trávy nebo zahradnické práce. Ozveme se do 24 hodin, obhlídka i nacenění zdarma. Dvůr Králové a okolí 50 km."
        canonical="https://seknuto.cz/rezervace"
        keywords="poptávka sekání trávy, objednat zahradníka, bezplatná obhlídka zahrady, poptávka likvidace pozemku, zahradník Dvůr Králové"
      />
      {/* Compact Header */}
      <div className="booking-header bg-white border-b border-gray-200 px-4 shrink-0">
        <div className="max-w-3xl mx-auto">
          <h1 className="booking-title text-base sm:text-lg font-bold text-center text-gray-900" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Nezávazná poptávka
          </h1>
          {currentStep < 3 && <div className="mt-1 mb-2 booking-trust"><TrustStrip /></div>}

          {/* Progress Steps - Compact */}
          <div className="booking-progress flex items-center justify-between">
            {steps.map((step, idx) => (
              <div key={step.num} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      currentStep > step.num 
                        ? 'bg-[#3FA34D] text-white' 
                        : currentStep === step.num 
                          ? 'bg-[#3FA34D] text-white ring-4 ring-[#3FA34D]/20' 
                          : 'bg-gray-200 text-gray-500'
                    }`}
                    data-testid={`step-indicator-${step.num}`}
                  >
                    {currentStep > step.num ? <Check className="w-4 h-4" /> : step.num}
                  </div>
                  <span className={`text-[10px] mt-1 hidden sm:block ${
                    currentStep >= step.num ? 'text-[#3FA34D] font-medium' : 'text-gray-400'
                  }`}>{step.title}</span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`w-6 sm:w-12 h-0.5 mx-1 ${
                    currentStep > step.num ? 'bg-[#3FA34D]' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content - Fills remaining space */}
      <div className="flex-1 min-h-0 flex flex-col justify-start max-w-3xl mx-auto w-full p-2 sm:p-3">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 min-h-0 max-h-full flex flex-col overflow-hidden">
          
          {/* Step 1: Service Selection - Collapsible */}
          {currentStep === 1 && step1View === 'list' && (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden" data-testid="step-1-content">
              <div className="flex-1 min-h-0 overflow-y-auto">
                {/* Basic Services Section */}
                <CollapsibleSection
                  title="Základní služby"
                  icon={Scissors}
                  isExpanded={expandedSection === 'basic'}
                  onToggle={() => setExpandedSection(expandedSection === 'basic' ? null : 'basic')}
                >
                  {/* Mřížka místo seznamu: 9 služeb se musí vejít na obrazovku
                      bez scrollování, proto dlaždice a ne široké řádky. */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                    {basicServices.map((service) => {
                      const active = formData.service === service.id;
                      return (
                        <label
                          key={service.id}
                          className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border-2 cursor-pointer transition-all ${
                            active
                              ? 'border-[#3FA34D] bg-[#F0FDF4]'
                              : 'border-gray-100 hover:border-[#3FA34D]/50 hover:bg-gray-50'
                          }`}
                          data-testid={`service-option-${service.id}`}
                        >
                          <input
                            type="radio"
                            name="service"
                            value={service.id}
                            checked={active}
                            onChange={() => selectService(service.id, 'basic')}
                            className="sr-only"
                          />
                          <div className={`w-6 h-6 shrink-0 rounded-md flex items-center justify-center ${
                            active ? 'bg-[#3FA34D]' : 'bg-gray-100'
                          }`}>
                            <service.icon className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-gray-500'}`} />
                          </div>
                          <span className="text-[11px] sm:text-xs font-medium text-gray-900 leading-tight">
                            {service.title}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </CollapsibleSection>

                {/* Packages Section */}
                <CollapsibleSection
                  title="Sezónní balíčky"
                  icon={Package}
                  isExpanded={expandedSection === 'packages'}
                  onToggle={() => setExpandedSection(expandedSection === 'packages' ? null : 'packages')}
                  badge="VÝHODNÉ"
                >
                  <div className="space-y-2">
                    {packages.map((pkg) => (
                      <label
                        key={pkg.id}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all relative ${
                          formData.service === pkg.id 
                            ? 'border-[#3FA34D] bg-[#F0FDF4]' 
                            : `${pkg.color} hover:shadow-md`
                        }`}
                        data-testid={`service-option-${pkg.id}`}
                      >
                        {pkg.popular && (
                          <span className="absolute -top-2 left-3 text-[10px] bg-[#3FA34D] text-white px-2 py-0.5 rounded-full">
                            NEJOBLÍBENĚJŠÍ
                          </span>
                        )}
                        <input 
                          type="radio" 
                          name="service" 
                          value={pkg.id}
                          checked={formData.service === pkg.id}
                          onChange={() => selectService(pkg.id, 'packages')}
                          className="sr-only"
                        />
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          formData.service === pkg.id ? 'bg-[#3FA34D]' : 'bg-white shadow-sm'
                        }`}>
                          <pkg.icon className={`w-5 h-5 ${
                            formData.service === pkg.id ? 'text-white' : 'text-[#3FA34D]'
                          }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm">{pkg.title}</p>
                        </div>
                        <span className="text-sm font-bold text-[#3FA34D] whitespace-nowrap">{pkg.price}</span>
                      </label>
                    ))}
                  </div>
                </CollapsibleSection>

                {/* Other Section */}
                <CollapsibleSection
                  title="Jiná služba"
                  icon={HelpCircle}
                  isExpanded={expandedSection === 'other'}
                  onToggle={() => setExpandedSection(expandedSection === 'other' ? null : 'other')}
                >
                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      formData.service === 'other' 
                        ? 'border-[#3FA34D] bg-[#F0FDF4]' 
                        : 'border-gray-100 hover:border-[#3FA34D]/50'
                    }`}
                    data-testid="service-option-other"
                  >
                    <input 
                      type="radio" 
                      name="service" 
                      value="other"
                      checked={formData.service === 'other'}
                      onChange={() => selectService('other', 'other')}
                      className="sr-only"
                    />
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      formData.service === 'other' ? 'bg-[#3FA34D]' : 'bg-gray-100'
                    }`}>
                      <HelpCircle className={`w-5 h-5 ${
                        formData.service === 'other' ? 'text-white' : 'text-gray-500'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 text-sm">Specifikujte v poznámce</p>
                    </div>
                    <span className="text-sm font-bold text-gray-500">Dle dohody</span>
                  </label>
                </CollapsibleSection>

                {/* Custom Order Section */}
                <CollapsibleSection
                  title="Služby na objednávku"
                  icon={ClipboardList}
                  isExpanded={expandedSection === 'custom'}
                  onToggle={() => setExpandedSection(expandedSection === 'custom' ? null : 'custom')}
                  badge="ZAKÁZKA"
                >
                  <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-xs text-amber-800">
                      Pro komplexní zahradní úpravy, realizace a větší projekty. Cena bude stanovena po konzultaci.
                    </p>
                  </div>
                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      formData.service === 'custom_order'
                        ? 'border-[#3FA34D] bg-[#F0FDF4]'
                        : 'border-gray-100 hover:border-[#3FA34D]/50'
                    }`}
                    data-testid="service-option-custom-order"
                  >
                    <input
                      type="radio"
                      name="service"
                      value="custom_order"
                      checked={formData.service === 'custom_order'}
                      onChange={() => selectService('custom_order', 'custom')}
                      className="sr-only"
                    />
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      formData.service === 'custom_order' ? 'bg-[#3FA34D]' : 'bg-gray-100'
                    }`}>
                      <ClipboardList className={`w-5 h-5 ${
                        formData.service === 'custom_order' ? 'text-white' : 'text-gray-500'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 text-sm">Poptávka na zakázkové práce</p>
                      <p className="text-xs text-gray-500">Zahradní realizace, výsadba, terénní úpravy...</p>
                    </div>
                    <span className="text-sm font-bold text-[#3FA34D] whitespace-nowrap">Dle dohody</span>
                  </label>
                </CollapsibleSection>              </div>

              {/* Selected Service Preview */}
              {formData.service && (
                <div className="px-3 py-1.5 bg-[#F0FDF4] border-t border-[#3FA34D]/20">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3FA34D] truncate">
                        <span className="font-normal text-gray-500">Vybráno: </span>
                        {getServiceName(formData.service)}
                      </p>
                      {isCustomOrder(formData.service) && (
                        <p className="text-[10px] text-amber-600">Cena po konzultaci</p>
                      )}
                    </div>
                    <CheckCircle className="w-4 h-4 text-[#3FA34D] shrink-0" />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Custom Order Details (only for custom_order service) */}
          {currentStep === 1 && step1View === 'details' && isCustomOrder(formData.service) && (
            <div className="flex-1 min-h-0 overflow-y-auto p-2 sm:p-4" data-testid="step-1-custom-content">

              <div className="space-y-3">
                {/* Vybraná služba – s možností vrátit se k výběru */}
                <div className="px-3 py-1.5 bg-gray-50 rounded-xl flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-gray-500">Vybraná služba:</p>
                    <p className="font-semibold text-gray-900 text-sm truncate">Služby na objednávku</p>
                  </div>
                  <button type="button" onClick={() => setStep1View('list')}
                    className="shrink-0 text-xs font-semibold text-[#3FA34D] underline underline-offset-2"
                    data-testid="btn-change-service">
                    Změnit
                  </button>
                </div>

                {/* Customer Type */}
                <div>
                  <Label className="text-xs font-semibold mb-1 block">Typ zákazníka *</Label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCustomOrderCustomerType('individual')}
                      className={`px-2 py-1.5 rounded-lg border-2 flex items-center gap-2 transition-all ${
                        customOrderCustomerType === 'individual'
                          ? 'border-[#3FA34D] bg-[#F0FDF4]'
                          : 'border-gray-200 hover:border-[#3FA34D]/50 bg-white'
                      }`}
                      data-testid="customer-type-individual"
                    >
                      <Home className={`w-4 h-4 ${customOrderCustomerType === 'individual' ? 'text-[#3FA34D]' : 'text-gray-500'}`} />
                      <span className={`text-sm font-medium ${customOrderCustomerType === 'individual' ? 'text-[#3FA34D]' : 'text-gray-700'}`}>
                        Soukromá osoba
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomOrderCustomerType('company')}
                      className={`px-2 py-1.5 rounded-lg border-2 flex items-center gap-2 transition-all ${
                        customOrderCustomerType === 'company'
                          ? 'border-[#3FA34D] bg-[#F0FDF4]'
                          : 'border-gray-200 hover:border-[#3FA34D]/50 bg-white'
                      }`}
                      data-testid="customer-type-company"
                    >
                      <Building2 className={`w-4 h-4 ${customOrderCustomerType === 'company' ? 'text-[#3FA34D]' : 'text-gray-500'}`} />
                      <span className={`text-sm font-medium ${customOrderCustomerType === 'company' ? 'text-[#3FA34D]' : 'text-gray-700'}`}>
                        Firma / Organizace
                      </span>
                    </button>
                  </div>
                </div>

                {/* Work Types */}
                <div>
                  <Label className="text-xs font-semibold mb-1 block">Typy prací * <span className="text-gray-400 font-normal">(vyberte vše, co se týká)</span></Label>
                  {/* Mřížka místo 10 celých řádků – dřív zabíraly přes 500 px */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                    {customOrderWorkTypes.map((type) => (
                      <label
                        key={type.id}
                        title={type.label}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border-2 cursor-pointer transition-all ${
                          customOrderTypes.includes(type.id)
                            ? 'border-[#3FA34D] bg-[#F0FDF4]'
                            : 'border-gray-100 hover:border-gray-200'
                        }`}
                        data-testid={`work-type-${type.id}`}
                      >
                        <Checkbox
                          checked={customOrderTypes.includes(type.id)}
                          onCheckedChange={() => toggleCustomOrderType(type.id)}
                        />
                        <type.icon className={`w-3.5 h-3.5 shrink-0 ${customOrderTypes.includes(type.id) ? 'text-[#3FA34D]' : 'text-gray-400'}`} />
                        <span className="text-[11px] sm:text-xs font-medium text-gray-800 leading-tight">{type.short}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <Label htmlFor="custom-description" className="text-xs font-semibold">
                    Popis požadavků / rozsah prací
                  </Label>
                  <Textarea rows={2}
                    id="custom-description"
                    value={customOrderDescription}
                    onChange={(e) => setCustomOrderDescription(e.target.value)}
                    className="mt-1 min-h-[52px] border-2 text-sm focus:border-[#3FA34D]"
                    placeholder="Velikost pozemku, stávající stav, vaše přání – čím víc, tím přesnější nabídka."
                    data-testid="custom-order-description"
                  />
                </div>

                {/* Info box */}
                <p className="text-[11px] text-[#1B4332]"><strong>Co bude dál:</strong> do 24 h se ozveme a domluvíme nezávaznou prohlídku.</p>
              </div>
            </div>
          )}

          {/* Step 2: Property Details (standard services) */}
          {currentStep === 1 && step1View === 'details' && !isCustomOrder(formData.service) && (
            <div className="flex-1 min-h-0 overflow-y-auto p-2 sm:p-4" data-testid="step-1-details-content">
              
              <div className="space-y-3">
                {/* Vybraná služba – s možností vrátit se k výběru */}
                <div className="px-3 py-1.5 bg-gray-50 rounded-xl flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-gray-500">Vybraná služba:</p>
                    <p className="font-semibold text-gray-900 text-sm truncate">{getServiceName(formData.service)}</p>
                  </div>
                  <button type="button" onClick={() => setStep1View('list')}
                    className="shrink-0 text-xs font-semibold text-[#3FA34D] underline underline-offset-2"
                    data-testid="btn-change-service">
                    Změnit
                  </button>
                </div>

                {isTreeFelling ? (
                  <TreeQuestions formData={formData} onChange={updateFormData} />
                ) : (
                <div>
                  <Label htmlFor="property_size" className="text-sm font-semibold">
                    Přibližná velikost pozemku (m²)
                  </Label>
                  <Input
                    id="property_size"
                    type="number"
                    value={formData.property_size || ''}
                    onChange={(e) => updateFormData('property_size', parseInt(e.target.value) || 0)}
                    className="mt-2 h-12 text-lg border-2 focus:border-[#3FA34D]"
                    min="0"
                    placeholder="např. 150"
                    data-testid="input-property-size"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Nemusíte znát přesně – stačí odhad. Pomůže nám to připravit se na obhlídku.
                  </p>
                </div>
                )}

                {/* Condition - for lawn services */}
                {['lawn_mowing', 'lawn_with_fertilizer', 'overgrown', 'land_clearing'].includes(formData.service) && (
                  <div>
                    <Label className="text-sm font-semibold">Stav trávy / pozemku</Label>
                    <Select value={formData.condition} onValueChange={(value) => updateFormData('condition', value)}>
                      <SelectTrigger className="mt-2 h-12 border-2" data-testid="select-condition">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Běžný stav (pravidelně udržováno)</SelectItem>
                        <SelectItem value="overgrown">Přerostlé (delší dobu nesekáno)</SelectItem>
                        <SelectItem value="very_neglected">Velmi zanedbané (křoviny, nálety)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <PhotoPicker photos={photos} setPhotos={setPhotos} busy={photoBusy} setBusy={setPhotoBusy}
                  hint={isTreeFelling ? 'Fotka stromu a okolí – cenu často řekneme hned z ní.' : 'Pomůže nám odhadnout rozsah práce.'} />

                {/* Additional Services – u kácení nedávají smysl (mulčování trávníku) */}
                {!isTreeFelling && (
                <div>
                  <Label className="text-xs font-semibold mb-1 block">Doplňkové služby</Label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {additionalServices.map((service) => (
                      <label
                        key={service.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          formData.additional_services.includes(service.id)
                            ? 'border-[#3FA34D] bg-[#F0FDF4]'
                            : 'border-gray-100 hover:border-gray-200'
                        }`}
                        data-testid={`additional-${service.id}`}
                      >
                        <Checkbox
                          checked={formData.additional_services.includes(service.id)}
                          onCheckedChange={() => toggleAdditionalService(service.id)}
                        />
                        <span className="text-sm font-medium">{service.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                )}

                {/* Prohlídka zdarma – jednořádkové ujištění */}
                <p className="text-[11px] text-[#1B4332]">
                  <strong>Prohlídka a kalkulace zdarma.</strong> Přesnou cenu řekneme na místě, bez překvapení.
                </p>
              </div>
            </div>
          )}

          {/* Krok 2: Kontakt */}
          {currentStep === 2 && (
            <div className="flex-1 min-h-0 overflow-y-auto p-2 sm:p-4" data-testid="step-2-content">
              
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold">Jméno *</Label>
                    <div className="relative mt-1">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={formData.customer_name}
                        data-field="customer_name"
                        autoComplete="name"
                        aria-invalid={!!fieldErrors.customer_name}
                        onChange={(e) => updateFormData('customer_name', e.target.value)}
                        className="h-8 sm:h-9 pl-9 border-2 text-sm"
                        placeholder="Jan Novák"
                        data-testid="input-customer-name"
                      />
                    </div>
                      {fieldErrors.customer_name && (
                        <p className="text-xs text-red-600 mt-1" role="alert">{fieldErrors.customer_name}</p>
                      )}
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Telefon *</Label>
                    <div className="relative mt-1">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={formData.customer_phone}
                        data-field="customer_phone"
                        aria-invalid={!!fieldErrors.customer_phone}
                        // Formátujeme za zákazníka – na mobilní numerické klávesnici
                        // mezera většinou není a číslo by zůstalo jako blok.
                        onChange={(e) => updateFormData('customer_phone', formatCzPhone(e.target.value))}
                        className="h-8 sm:h-9 pl-9 border-2 text-sm"
                        placeholder="Vaše telefonní číslo"
                        data-testid="input-customer-phone"
                      />
                    </div>
                      {fieldErrors.customer_phone && (
                        <p className="text-xs text-red-600 mt-1" role="alert">{fieldErrors.customer_phone}</p>
                      )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-x-3 gap-y-2">
                <div>
                  <Label className="text-xs font-semibold">E-mail <span className="text-gray-400 font-normal">(nepovinné)</span></Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="email"
                      value={formData.customer_email}
                      data-field="customer_email"
                      inputMode="email"
                      autoComplete="email"
                      aria-invalid={!!fieldErrors.customer_email}
                      onChange={(e) => updateFormData('customer_email', e.target.value)}
                      className="h-8 sm:h-9 pl-9 border-2 text-sm"
                      placeholder="jan@email.cz"
                      data-testid="input-customer-email"
                    />
                  </div>
                      {fieldErrors.customer_email && (
                        <p className="text-xs text-red-600 mt-1" role="alert">{fieldErrors.customer_email}</p>
                      )}
                </div>
                <div>
                  <Label className="text-xs font-semibold">Obec nebo adresa *</Label>
                  <div className="relative mt-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      value={formData.property_address}
                      data-field="property_address"
                      aria-invalid={!!fieldErrors.property_address}
                      onChange={(e) => updateFormData('property_address', e.target.value)}
                      className="h-8 sm:h-9 pl-9 border-2 text-sm"
                      placeholder="Stačí obec, např. Dvůr Králové"
                      data-testid="input-property-address"
                    />
                  </div>
                      {fieldErrors.property_address && (
                        <p className="text-xs text-red-600 mt-1" role="alert">{fieldErrors.property_address}</p>
                      )}
                </div>
                </div>

                {!showNote ? (
                  <button type="button" onClick={() => setShowNote(true)}
                    className="text-xs text-[#3FA34D] underline underline-offset-2"
                    data-testid="toggle-note">
                    Přidat poznámku
                  </button>
                ) : (
                  <div>
                  <Label className="text-xs font-semibold">Poznámka <span className="text-gray-400 font-normal">(nepovinné)</span></Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => updateFormData('notes', e.target.value)}
                    className="mt-1 min-h-[60px] border-2"
                    placeholder="Speciální požadavky..."
                    data-testid="input-notes"
                  />
                </div>
                )}

                {/* Active Voucher Badge */}
                {activeVoucher && !isCustomOrder(formData.service) && (
                  <div className="p-3 bg-gradient-to-r from-[#1B4332] to-[#2D6A4F] rounded-xl flex items-center gap-3" data-testid="active-voucher-badge">
                    <Gift className="w-5 h-5 text-[#52B788]" />
                    <div>
                      <p className="text-white text-sm font-semibold">Poukaz aktivní: {activeVoucher.code}</p>
                      <p className="text-[#52B788] text-xs">{activeVoucher.display_discount} sleva</p>
                    </div>
                    <CheckCircle className="w-5 h-5 text-green-400 ml-auto" />
                  </div>
                )}

                {/* Coupon – skryt pokud je aktivní voucher nebo custom_order */}
                {!activeVoucher && !isCustomOrder(formData.service) && !showCoupon && (
                  <button type="button" onClick={() => setShowCoupon(true)}
                    className="text-xs text-[#3FA34D] underline underline-offset-2"
                    data-testid="toggle-coupon">
                    Mám slevový kupón
                  </button>
                )}
                {!activeVoucher && !isCustomOrder(formData.service) && showCoupon && (
                <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200">
                  <Label className="text-xs font-semibold flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-amber-600" />
                    Slevový kupón
                  </Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="h-10 uppercase border-2 bg-white"
                      placeholder="KÓD"
                      data-testid="input-coupon-code"
                    />
                    <Button
                      type="button"
                      onClick={() => validateCoupon(couponCode)}
                      disabled={isValidatingCoupon || !couponCode}
                      className="h-10 px-4 bg-amber-500 hover:bg-amber-600"
                      data-testid="btn-validate-coupon"
                    >
                      {isValidatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Ověřit'}
                    </Button>
                  </div>
                  {couponValid === true && (
                    <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Sleva {couponDiscount}%
                    </p>
                  )}
                  {couponValid === false && (
                    <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                      <XCircle className="w-3 h-3" /> Neplatný kupón
                    </p>
                  )}
                </div>
                )}

                {/* GDPR */}
                {/* Termín je volitelný – jeden výběr místo celého kroku s kalendářem */}
                <div>
                  <Label htmlFor="deadline" className="text-xs font-semibold mb-1 block">
                    Kdy by se vám to hodilo? <span className="text-gray-400 font-normal">(nepovinné)</span>
                  </Label>
                  <select
                    id="deadline"
                    value={formData.deadline || ''}
                    onChange={(e) => updateFormData('deadline', e.target.value)}
                    className="w-full h-9 rounded-md border-2 border-input bg-white px-2 text-sm"
                    data-testid="select-deadline"
                  >
                    {DEADLINE_CHOICES.map((d) => (
                      <option key={d.id || 'any'} value={d.id}>{d.label}</option>
                    ))}
                  </select>
                </div>

                {/* Preferovaný kanál – ať víme, kudy se ozvat, a zákazník má kontrolu */}
                <div>
                  <Label className="text-xs font-semibold mb-1 block">Jak se vám máme ozvat?</Label>
                  <div className="grid grid-cols-3 gap-2" role="group" aria-label="Preferovaný způsob kontaktu">
                    {[
                      { id: 'phone', label: 'Telefon', icon: '📞' },
                      { id: 'whatsapp', label: 'WhatsApp', icon: '💬' },
                      { id: 'email', label: 'E-mail', icon: '✉️' },
                    ].map((ch) => {
                      const active = formData.preferred_channel === ch.id;
                      const disabled = ch.id === 'email' && !formData.customer_email.trim();
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          aria-pressed={active}
                          disabled={disabled}
                          title={disabled ? 'Nejdřív vyplňte e-mail' : undefined}
                          onClick={() => updateFormData('preferred_channel', ch.id)}
                          className={`px-2 py-1.5 rounded-lg border-2 text-center text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3FA34D] ${
                            active ? 'border-[#3FA34D] bg-[#3FA34D] text-white'
                            : disabled ? 'border-gray-100 text-gray-300 cursor-not-allowed'
                            : 'border-gray-200 hover:border-[#3FA34D]/50 bg-white text-gray-700'
                          }`}
                          data-testid={`channel-${ch.id}`}
                        >
                          <span aria-hidden="true">{ch.icon}</span> {ch.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-[11px] text-gray-500" data-testid="privacy-info">
                  Údaje použijeme jen k vyřízení vaší poptávky.{' '}
                  <Link to="/gdpr" className="underline underline-offset-2">Jak s nimi zacházíme</Link>
                </p>

                {/* Když odeslání selže, nenecháme zákazníka viset – nabídneme rychlejší cestu */}
                {submitFailed && (
                  <div className="p-4 rounded-xl border-2 border-red-200 bg-red-50" role="alert" data-testid="submit-error">
                    <p className="text-sm font-semibold text-red-800">Poptávku se nepodařilo odeslat</p>
                    <p className="text-xs text-red-700 mt-1">
                      Zkuste to prosím znovu, nebo nám napište rovnou – vyřídíme to hned.
                    </p>
                    <div className="flex gap-2 mt-3" data-track-location="rezervace">
                      <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer"
                        className="flex-1 text-center text-sm font-semibold bg-[#25D366] text-[#0b3d1f] rounded-lg py-2.5">
                        Napsat na WhatsApp
                      </a>
                      <a href={TEL_HREF}
                        className="flex-1 text-center text-sm font-semibold bg-[#3FA34D] text-white rounded-lg py-2.5">
                        Zavolat {PHONE_DISPLAY}
                      </a>
                    </div>
                  </div>
                )}

                {/* Order Summary */}
                <div className="px-3 py-2 bg-[#F0FDF4] rounded-lg border border-[#3FA34D]/20 flex justify-between items-center gap-2 text-xs" data-testid="final-price-summary">
                  <span className="text-gray-600 truncate">
                    {getServiceName(formData.service)}
                    {/* U zakázky na objednávku plochu nezadává – výchozích 100 m² by mátlo */}
                    {!isCustomOrder(formData.service) && !isTreeFelling && formData.property_size > 0 ? ` · ~${formData.property_size} m²` : ''}
                    {photos.length > 0 ? ` · ${photos.length}× fotka` : ''}
                  </span>
                  <span className="font-bold text-[#1B4332] shrink-0">
                    {isCustomOrder(formData.service) ? 'Cena dle dohody' : 'Cena po obhlídce'}
                  </span>
                </div>

                {/* Platba na místě – jen připomenutí, nemusí zabírat celou kartu */}
                <p className="booking-payment-note flex items-center gap-1.5 text-[11px] text-[#1B4332]" data-testid="payment-onsite-info">
                  <Banknote className="w-3.5 h-3.5 text-[#3FA34D] shrink-0" aria-hidden="true" />
                  Platíte až po dokončení práce – hotově nebo převodem.
                </p>
              </div>
            </div>
          )}

          {/* Step 5: Confirmation */}
          {/* Krok 3: Potvrzení */}
          {currentStep === 3 && (
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center p-4 text-center" data-testid="step-3-content">
              <div className="w-16 h-16 bg-[#3FA34D] rounded-full flex items-center justify-center mb-3">
                <Check className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Děkujeme, poptávka dorazila!</h2>
              {bookingNumber && (
                <p className="text-sm text-gray-600 mt-1" data-testid="booking-number">
                  Číslo poptávky: <strong className="text-gray-900 tracking-wide">{bookingNumber}</strong>
                </p>
              )}
              <p className="text-sm text-gray-600 mt-3 max-w-sm">
                Ozveme se do 24 hodin, obvykle dřív. Domluvíme bezplatnou obhlídku a cenu vám
                řekneme předem.
              </p>

              <div className="w-full max-w-sm bg-gray-50 rounded-xl p-3 mt-4 text-left text-sm space-y-1.5">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Služba:</span>
                  <span className="font-medium text-right">{getServiceName(formData.service)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Kdy:</span>
                  <span className="font-medium text-right">{deadlineLabel(formData.deadline)}</span>
                </div>
              </div>

              {/* Rychlejší cesta pro ty, kdo nechtějí čekat – s číslem poptávky,
                  ať zprávu hned spárujeme se záznamem v adminu */}
              <a
                href={whatsappHref(`Dobrý den, posílám doplnění k poptávce č. ${bookingNumber || ''}: `)}
                target="_blank"
                rel="noopener noreferrer"
                data-track-location="rezervace"
                className="mt-4 w-full max-w-sm inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] text-[#0b3d1f] font-semibold h-11"
                data-testid="thanks-whatsapp"
              >
                Chcete to rychleji? Napište na WhatsApp
              </a>

              <div className="flex gap-3 mt-3">
                <Button
                  onClick={() => navigate('/')}
                  variant="outline"
                  className="border-2 border-[#3FA34D] text-[#3FA34D] rounded-full px-5"
                  data-testid="btn-go-home"
                >
                  Zpět na web
                </Button>
                <Button
                  onClick={() => {
                    setCurrentStep(1);
                    setStep1View('list');
                    setFormData({ ...INITIAL_FORM });
                    setPhotos([]);
                    setBookingId(null);
                    setCouponCode('');
                    setCouponValid(null);
                    setFieldErrors({});
                    setSubmitFailed(false);
                    // Nová poptávka = nový trychtýř, ať form_start dorazí znovu
                    resetFormTracking();
                    setCouponDiscount(0);
                    setCustomOrderTypes([]);
                    setCustomOrderDescription('');
                    setCustomOrderCustomerType('individual');
                  }}
                  className="bg-[#3FA34D] hover:bg-[#2d7a38] rounded-full px-5"
                  data-testid="btn-new-booking"
                >
                  Nová poptávka
                </Button>
              </div>
            </div>
          )}

          {/* Navigation Buttons - Fixed at bottom */}
          {currentStep < 3 && (
            <div className="flex justify-between p-4 bg-gray-50 border-t border-gray-100 mt-auto">
              {currentStep > 1 ? (
                <Button
                  onClick={handleBack}
                  variant="outline"
                  className="border-2 text-gray-600 rounded-full px-5 h-11"
                  data-testid="btn-back"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Zpět
                </Button>
              ) : (
                <div />
              )}
              
              {currentStep < 2 ? (
                <Button
                  onClick={handleNext}
                  className="bg-[#3FA34D] hover:bg-[#2d7a38] rounded-full px-6 h-11 font-semibold"
                  data-testid="btn-next"
                >
                  Pokračovat
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="bg-[#3FA34D] hover:bg-[#2d7a38] rounded-full px-8 h-11 font-semibold"
                  data-testid="btn-submit"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Odesílám...
                    </>
                  ) : (
                    <>
                      {isCustomOrder(formData.service) ? 'Odeslat poptávku zdarma' : 'Odeslat poptávku zdarma'}
                      <Check className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Kácení: tři rychlé volby místo m² ───────────────────────────────────────
const Chip = ({ active, onClick, children, testId }) => (
  <button type="button" aria-pressed={active} onClick={onClick} data-testid={testId}
    className={`px-2.5 py-1.5 rounded-lg border-2 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3FA34D] ${
      active ? 'border-[#3FA34D] bg-[#3FA34D] text-white' : 'border-gray-200 bg-white text-gray-700 hover:border-[#3FA34D]/50'
    }`}>
    {children}
  </button>
);

const TreeQuestions = ({ formData, onChange }) => {
  const toggleNear = (id) => {
    const cur = formData.tree_near || [];
    let next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    // „Volný prostor“ se s ostatními vylučuje
    if (id === 'volno' && next.includes('volno')) next = ['volno'];
    else next = next.filter((x) => x !== 'volno' || id === 'volno');
    onChange('tree_near', next);
  };
  return (
    <div className="space-y-3" data-testid="tree-questions">
      <div>
        <Label className="text-xs font-semibold mb-1 block">Kolik stromů?</Label>
        <div className="flex flex-wrap gap-1.5">
          {TREE_COUNT_CHOICES.map((c) => (
            <Chip key={c.id} active={formData.tree_count === c.id} testId={`tree-count-${c.id}`}
              onClick={() => onChange('tree_count', formData.tree_count === c.id ? '' : c.id)}>{c.label}</Chip>
          ))}
        </div>
      </div>
      <div>
        <Label className="text-xs font-semibold mb-1 block">Jak vysoký (nejvyšší)?</Label>
        <div className="flex flex-wrap gap-1.5">
          {TREE_HEIGHT_CHOICES.map((c) => (
            <Chip key={c.id} active={formData.tree_height === c.id} testId={`tree-height-${c.id}`}
              onClick={() => onChange('tree_height', formData.tree_height === c.id ? '' : c.id)}>{c.label}</Chip>
          ))}
        </div>
      </div>
      <div>
        <Label className="text-xs font-semibold mb-1 block">Co je u stromu? <span className="text-gray-400 font-normal">(i víc možností)</span></Label>
        <div className="flex flex-wrap gap-1.5">
          {TREE_NEAR_CHOICES.map((c) => (
            <Chip key={c.id} active={(formData.tree_near || []).includes(c.id)} testId={`tree-near-${c.id}`}
              onClick={() => toggleNear(c.id)}>{c.label}</Chip>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-gray-500">Stačí odhad. Nic z toho není povinné.</p>
    </div>
  );
};

// ─── Fotky k poptávce ────────────────────────────────────────────────────────
const PhotoPicker = ({ photos, setPhotos, busy, setBusy, hint }) => {
  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, MAX_PHOTOS - photos.length);
    e.target.value = ''; // stejnou fotku jde vybrat znovu
    if (!files.length) return;
    trackFormStart();
    setBusy(true);
    try {
      const added = [];
      for (const f of files) {
        try { added.push(await compressPhoto(f)); } catch (err) { toast.error(err.message || 'Fotku se nepodařilo přidat'); }
      }
      if (added.length) setPhotos((prev) => [...prev, ...added].slice(0, MAX_PHOTOS));
    } finally {
      setBusy(false);
    }
  };
  // Jeden řádek: krok musí zůstat na jedné obrazovce i na 375×667 (e2e test)
  return (
    <div className="flex items-center gap-2" data-testid="photo-picker">
      {photos.length < MAX_PHOTOS && (
        <label className="shrink-0 w-12 h-12 rounded-lg border-2 border-dashed border-[#3FA34D]/50 text-[#2E8B3E] flex flex-col items-center justify-center cursor-pointer hover:bg-[#F0FDF4] text-[9px] font-medium"
          data-testid="photo-add">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Camera className="w-4 h-4" aria-hidden="true" />}
          <span>{busy ? '…' : 'Fotka'}</span>
          <input type="file" accept="image/*" multiple className="sr-only" onChange={onFiles} disabled={busy}
            aria-label="Přidat fotky k poptávce" data-testid="photo-input" />
        </label>
      )}
      {photos.map((src, i) => (
        <div key={src.slice(-24)} className="relative shrink-0 w-12 h-12 rounded-lg overflow-hidden border border-gray-200">
          <img src={src} alt={`Fotka ${i + 1}`} className="w-full h-full object-cover" />
          <button type="button" aria-label={`Odebrat fotku ${i + 1}`}
            onClick={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
            className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 text-white flex items-center justify-center">
            <X className="w-2.5 h-2.5" aria-hidden="true" />
          </button>
        </div>
      ))}
      <p className="min-w-0 text-[11px] leading-tight text-gray-500">
        <span className="font-semibold text-gray-800">Fotky</span> (nepovinné, až {MAX_PHOTOS}). {hint}
      </p>
    </div>
  );
};

export default BookingPage;
