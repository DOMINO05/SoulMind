import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, isWeekend, startOfDay } from 'date-fns';
import { supabase } from '../../lib/supabaseClient';
import { CalendarDays, Check, ChevronRight, Plus, X, XCircle } from 'lucide-react';
import SEO from '../../components/SEO';
import { nb, SCENES, BELIEFS, TOPICS, FEATURES, INTERVIEW, FOR_YOU, NOT_FOR_YOU, QUOTES, FAQ, SCHEMA, FIX_IDOPONTOK } from './content';

// Igaz, ha a content.js fix interjú-időpontjai közül van még jövőbeli
const fixIdopontAktiv = () =>
  Object.entries(FIX_IDOPONTOK).some(([nap, idok]) => idok.some((t) => new Date(`${nap}T${t}:00`) > new Date()));

// Landing a honlap színeivel és betűivel (Merriweather + Roboto, krém, arany, sötét pala, bordó gomb). A szövegek: ./content.js

// Megoldás-jelölő: kitöltött arany négyzet pipával (a problémák számozott kártyák).
const DoneMark = () => (
  <span aria-hidden="true" className="mt-1 flex-shrink-0 w-6 h-6 rounded-[6px] bg-[#eebf63] flex items-center justify-center shadow-sm">
    <Check className="w-4 h-4 text-dark" strokeWidth={3} />
  </span>
);

const H2 = ({ children, light = false, className = '' }) => (
  <h2 className={`font-serif font-bold text-[1.7rem] leading-[1.3] md:text-[2.4rem] md:leading-[1.25] ${light ? 'text-white' : 'text-dark'} [text-wrap:balance] ${className}`}>
    {children}
  </h2>
);


const Jelentkezes = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    companyType: '',
    biggestChallenge: '',
    bookingDate: null,
    bookingTime: '',
    acceptGdpr: false
  });
  
  const [availableTimes, setAvailableTimes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [bookedDates, setBookedDates] = useState([]);
  const [blockedTimes, setBlockedTimes] = useState([]);
  const [workingHours, setWorkingHours] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Adatok lekérése a Supabase-ből (foglalt időpontok, letiltott napok, heti beosztás, vélemények)
  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const [bookingsRes, blockedRes, workingHoursRes, reviewsRes] = await Promise.all([
          supabase.from('consultation_bookings')
            .select('booking_datetime')
            .in('status', ['pending', 'approved'])
            .gte('booking_datetime', new Date().toISOString()),
          supabase.from('blocked_times')
            .select('*')
            .gte('block_date', new Date().toISOString().split('T')[0]),
          supabase.from('working_hours')
            .select('*'),
          supabase.from('reviews')
            .select('*')
            .order('created_at', { ascending: false })
        ]);

        if (bookingsRes.error) throw bookingsRes.error;
        if (blockedRes.error) throw blockedRes.error;
        if (workingHoursRes.error) throw workingHoursRes.error;
        if (reviewsRes.error) throw reviewsRes.error;

        setBookedDates(bookingsRes.data || []);
        setBlockedTimes(blockedRes.data || []);
        setWorkingHours(workingHoursRes.data || []);
        setReviews(reviewsRes.data || []);
      } catch (err) {
        console.error("Hiba a naptár vagy vélemény adatok lekérésekor:", err);
      }
    };
    fetchAvailability();
  }, []);

  const getTimesForDate = (date) => {
    const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday...
    let possibleTimes = [];

    // Fix interjú-időpontok (content.js): amíg van jövőbeli, csak ezek foglalhatók
    if (fixIdopontAktiv()) {
      const nap = format(date, 'yyyy-MM-dd');
      possibleTimes = (FIX_IDOPONTOK[nap] || []).filter((t) => new Date(`${nap}T${t}:00`) > new Date());
    } else {

    // Dinamikus heti beosztás lekérése az adott napra
    const daySchedule = workingHours.find(w => w.day_of_week === dayOfWeek);
    
    if (daySchedule && daySchedule.is_active && daySchedule.start_time && daySchedule.end_time) {
      const startHour = parseInt(daySchedule.start_time.split(':')[0], 10);
      // Az end_time-nál az utolsó lehetséges sáv kezdete az end_time előtti óra (pl. 20:00-nál az utolsó sáv 19:00)
      const endHour = parseInt(daySchedule.end_time.split(':')[0], 10); 
      
      for (let i = startHour; i < endHour; i++) {
        possibleTimes.push(`${i.toString().padStart(2, '0')}:00`);
      }
    }
    }

    const dateStr = format(date, 'yyyy-MM-dd');

    // Szűrés a letiltott időpontok (blocked_times) alapján
    const dayBlocks = blockedTimes.filter(b => b.block_date === dateStr);
    
    // Ha van egész napos tiltás, nincs elérhető időpont
    if (dayBlocks.some(b => b.is_full_day)) return [];

    let filteredTimes = possibleTimes.filter(time => {
      // Megnézzük, esik-e valamilyen részleges blokkolásba ez az óra
      const isBlocked = dayBlocks.some(b => {
        if (!b.start_time || !b.end_time) return false;
        const blockStart = b.start_time.substring(0, 5);
        const blockEnd = b.end_time.substring(0, 5);
        return time >= blockStart && time <= blockEnd;
      });
      return !isBlocked;
    });

    // Szűrés a már lefoglalt időpontok (consultation_bookings) alapján
    const dayBookings = bookedDates.filter(b => {
      const bDate = new Date(b.booking_datetime);
      return format(bDate, 'yyyy-MM-dd') === dateStr;
    });

    filteredTimes = filteredTimes.filter(time => {
      const isBooked = dayBookings.some(b => {
        const bDate = new Date(b.booking_datetime);
        return format(bDate, 'HH:mm') === time;
      });
      return !isBooked;
    });

    return filteredTimes;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleDateChange = (date) => {
    setFormData({ ...formData, bookingDate: date, bookingTime: '' });
    setAvailableTimes(getTimesForDate(date));
  };

  const handleTimeSelect = (time) => {
    setFormData({ ...formData, bookingTime: time });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (step === 1) {
      setStep(2);
    } else {
      setIsLoading(true);
      try {
        // Összerakjuk a pontos dátumot: YYYY-MM-DDTHH:mm:ss
        const dateStr = format(formData.bookingDate, 'yyyy-MM-dd');
        const dateTimeStr = `${dateStr}T${formData.bookingTime}:00`;
        const bookingDatetime = new Date(dateTimeStr).toISOString();

        const { error } = await supabase
          .from('consultation_bookings')
          .insert([
            {
              first_name: formData.firstName,
              last_name: formData.lastName,
              email: formData.email,
              phone: formData.phone,
              company_type: formData.companyType,
              biggest_challenge: formData.biggestChallenge,
              booking_datetime: bookingDatetime,
              status: 'pending'
            }
          ]);

        if (error) throw error;
        
        navigate('/jelentkezes/sikeres');
      } catch (err) {
        console.error('Hiba a mentésnél:', err);
        setErrorMsg('Hiba történt a foglalás során. Kérlek, próbáld újra később!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const tileDisabled = ({ date, view }) => {
    if (view === 'month') {
      // Múltbeli dátumok tiltása
      if (startOfDay(date) < startOfDay(new Date())) return true;

      // Fix interjú-időpontok esetén a heti beosztás nem számít (lent a getTimesForDate dönt)
      if (!fixIdopontAktiv()) {
      // Nap tiltása, ha az adatbázis szerint nincs beosztás (is_active = false)
      const dayOfWeek = date.getDay();
      const daySchedule = workingHours.find(w => w.day_of_week === dayOfWeek);
      if (daySchedule && !daySchedule.is_active) return true;
      
      // Fallback: Ha még nem jött le a workingHours, tiltjuk a hétvégét (ne villogjon hibásan)
      if (workingHours.length === 0 && isWeekend(date)) return true;
      }

      // Egész napos admin letiltások
      const dateStr = format(date, 'yyyy-MM-dd');
      const isFullDayBlocked = blockedTimes.some(b => b.block_date === dateStr && b.is_full_day);
      if (isFullDayBlocked) return true;

      // Ha aznapra egyetlen elérhető időpont sincs a foglalások/részleges tiltások miatt
      const available = getTimesForDate(date);
      // Extra védelem, ha elméletileg aktív nap, de nincs egyetlen legenerálható óra se (pl hibás DB beállítás)
      if (available.length === 0) return true;
    }
    return false;
  };

  const scrollToForm = (e) => {
    e.preventDefault();
    document.getElementById('jelentkezes-urlap').scrollIntoView({ behavior: 'smooth' });
  };

  const cta = (label, extra = '') => (
    <a
      href="#jelentkezes-urlap"
      onClick={scrollToForm}
      className={`inline-flex items-center justify-center gap-2 bg-red-800 text-white font-bold text-lg py-4 px-8 rounded-full shadow-lg shadow-red-900/25 hover:bg-red-900 transition-colors duration-300 text-center [text-wrap:balance] ${extra}`}
    >
      {label}
    </a>
  );

  const inputClass = 'mt-1.5 block w-full bg-[#faf8f5] border border-gray-300 rounded-[8px] p-3 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#eebf63] focus:border-[#c9962c]';

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <SEO
        title="Vezetőképzés és vezetői tréning pszichológusokkal"
        description="Egynapos vezetői workshopok pszichológusokkal: konfliktuskezelés, kommunikáció, stressz, delegálás. Vezetőfejlesztés a saját helyzeteiden. Díjmentes 30 perces interjú."
        keywords="vezetőképzés, vezetői tréning, vezetőfejlesztés, vezetői tanfolyam, vezetői workshop, vezetői kommunikáció, konfliktuskezelés, delegálás, stresszkezelés, pszichológus"
        image="/Polonyi_Tünde.jpg"
        schema={SCHEMA}
      />

      {/* KARCSÚ FEJLÉC: logó (nem link) + egy gomb, menü nélkül */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#eebf63]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
          <img src="/logo.svg" alt="SoulMind Academy" className="h-11 md:h-14 w-auto" />
          {cta('Jelentkezem a díjmentes vezetői interjúra', 'hidden md:inline-flex !text-base !py-2.5 !px-5 !shadow-none')}
        </div>
      </header>

      {/* 1. HERO (minta: sablonbank 61257): világos, finom átmenet, vastag serif cím, arany körvonalas, aszimmetrikus sarkú fotókeret */}
      <section className="relative overflow-hidden bg-[linear-gradient(115deg,#faf8f5_0%,#ffffff_48%,#f3f5f8_100%)]">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20 grid md:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] gap-10 md:gap-10 lg:gap-14 items-center">
          <div className="text-center md:text-left">
            <h1 className="font-serif font-black text-dark text-[1.6rem] leading-[1.38] md:text-[2.2rem] lg:text-[2.5rem] md:leading-[1.28] [text-wrap:balance]">
              Tudod, hogyan kell delegálni, visszajelzést adni, konfliktust kezelni.{' '}
              <span className="block mt-2 md:mt-3 md:pl-8 font-bold text-red-800">{nb('Akkor miért te ülsz még este hétkor a csapat feladatai fölött?')}</span>
            </h1>
            <p className="mt-6 text-lg md:text-[1.15rem] lg:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              {nb('Ennek oka van, és nem az, hogy keveset tanultál. A SoulMind Academy pszichológusai egynapos workshopokon abban segítenek, hogy meglásd, mi dönt helyetted a nehéz vezetői pillanatokban, és a saját helyzeteiden gyakorold, mit csinálnál másképp. Az első lépés egy díjmentes, 30 perces online vezetői interjú.')}
            </p>
            <div className="mt-8">
              {cta(nb('Jelentkezem a díjmentes vezetői interjúra'), 'w-full sm:w-auto md:!text-xl md:!py-5 md:!px-10')}
              <p className="mt-4 text-sm text-gray-500 max-w-md mx-auto md:mx-0 [text-wrap:pretty]">
                {nb('Az űrlap kitöltése után a naptárból választasz időpontot az interjúhoz. Pár perc az egész, és semmire nem kötelez.')}
              </p>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[320px] md:max-w-none">
            <div className="bg-white border border-[#c9962c] rounded-[30px_30px_120px_30px] md:rounded-[35px_35px_150px_35px] p-2.5 shadow-[0_24px_50px_-28px_rgba(15,23,42,0.45)]">
              <img
                src="/hero-stock.jpg"
                alt="Vezető este az irodában, a laptopja fölött"
                className="w-full aspect-[4/5] object-cover object-[50%_30%] rounded-[22px_22px_110px_22px] md:rounded-[26px_26px_140px_26px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FELISMERÉS: arany keretes lebegő kártyák, piros X ikonnal */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <H2>{nb('Van egy beszélgetés, amit hetek óta tolsz magad előtt?')}</H2>
            <p className="mt-6 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              {nb('Tudod, hogy meg kell tartanod. Nagyjából azt is tudod, mit kellene mondanod. Mégis minden héten akad egy jó ok, hogy miért ne most.')}
            </p>
          </div>
          <div className="mt-12 grid md:grid-cols-2 gap-5 md:gap-x-8 md:gap-y-6">
            {SCENES.map((s, i) => (
              <div key={s} className={`flex gap-5 min-w-0 bg-white rounded-[28px] border border-[#eebf63]/70 shadow-[0_14px_34px_-22px_rgba(15,23,42,0.4)] p-6 md:p-8 ${i % 2 === 1 ? 'md:translate-y-8' : ''}`}>
                <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" strokeWidth={2.25} aria-hidden="true" />
                <p className="text-lg text-gray-700 leading-relaxed [text-wrap:pretty]">{nb(s)}</p>
              </div>
            ))}
          </div>
          <div className="hidden md:block h-8" aria-hidden="true"></div>
        </div>
      </section>

      {/* Belső mondatok: kiemelt idézet-sáv */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-lg md:text-xl text-gray-700">Ilyenkor jönnek a mondatok, amiket senkinek nem mondasz&nbsp;ki:{' '}</p>
          <div className="mt-8 grid md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,1.1fr)] divide-y md:divide-y-0 md:divide-x divide-[#eebf63]/60">
            {[['„Hogyan mondjam el úgy,', 'hogy célba érjen?”'], ['„Hol rontottam el?”'], ['„Biztos velem van a baj.”']].map((q) => (
              <p key={q[0]} className="font-serif italic text-xl md:text-[1.4rem] leading-snug text-dark px-4 lg:px-8 py-6 md:py-3 flex items-center justify-center">{q.length > 1 ? <span>{q[0]}{' '}<br />{q[1]}</span> : q[0]}{' '}</p>
            ))}
          </div>
          <p className="mt-10 max-w-3xl mx-auto text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
            {nb('Akartad ezt a pozíciót. Most itt vagy, és mindenki azt várja, hogy tudd, mit csinálsz. Jó esetben a környezeted annyit mond: „Meg tudod csinálni.” Csak azt nem mondja meg senki, hogyan.')}
          </p>
        </div>
      </section>

      {/* 3. MIÉRT NEM ELÉG A TUDÁS */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-10 md:gap-16 items-start">
          <div className="text-center md:text-left">
            <H2>{nb('Nem az a gond, hogy nem tudod, mit kellene csinálni')}</H2>
            <div className="mt-6 space-y-5 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              <p>{nb('Valószínűleg már voltál vezetői vagy kommunikációs tréningen. Olvastál a delegálásról, a visszajelzésről, az asszertív kommunikációról. Talán a ChatGPT-vel is megírattad, hogyan add át a kényes visszajelzést, és kaptál egy egészen jó forgatókönyvet. A beszélgetést mégsem tartottad meg. Vagy megtartottad, de nem úgy sikerült, ahogy eltervezted.')}</p>
              <p>{nb('Ennek oka van. Egy nehéz helyzetben nem a tudásod reagál először, hanem a megszokott reakciód. Mielőtt elővennéd a technikát, már eldőlt benned valami:')}</p>
            </div>
          </div>
          <div className="space-y-4 md:pt-2">
            {BELIEFS.map(([b, rest]) => (
              <div key={b} className="bg-white rounded-[28px] border border-[#eebf63]/70 p-6 text-center">
                <p className="text-lg text-gray-700 leading-relaxed">
                  <strong className="block font-serif text-dark text-xl mb-2">{nb(b)}</strong>{' '}
                  {nb(rest)}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 text-center">
          <p className="text-lg md:text-xl text-dark font-medium leading-relaxed [text-wrap:pretty]">
            {nb('A legtöbb tréning azt tanítja meg, mit csinálj. Azt nem, hogy mi történik benned abban a pillanatban, amikor csinálnod kellene. Ezért felejtődik el néhány hét alatt még a jó tananyag is: tudod, de a döntő pillanatban mégsem azt használod.')}
          </p>
        </div>
      </section>

      {/* 4. HA MINDEN ÍGY MARAD: fehér sáv */}
      <section className="py-16 md:py-24 bg-white">
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div>
            <H2>{nb('Mi történik, ha minden így marad?')}</H2>
            <div className="mt-8 space-y-6 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              <p>{nb('Valószínűleg semmi látványos. A halogatott beszélgetés halogatott marad. A visszatérő konfliktus visszatér. A feladatok, amiket nem adsz ki, nálad maradnak, és velük együtt az esti órák is.')}</p>
              <p>{nb('Közben beállnak a rutinok. Megszokod, hogy így megy, és a csapat is megszokja. Ami a felszín alatt nincs rendezve, az nem tűnik el, hanem lassan mélyül, mint egy repedés, amire senki nem néz rá.')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. A WORKSHOP */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <H2>{nb('Egy nap, ami a te vezetői helyzeteidről szól')}</H2>
            <p className="mt-6 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              {nb('A SoulMind Academy workshopjait pszichológusok és kutatók tartják, akik vezetőkkel dolgoznak. Minden workshop egy önálló, egynapos alkalom (9:00–14:00), és két, egymással összefüggő témán vezet végig.')}
            </p>
          </div>

          <div className="mt-12 grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-8 lg:gap-12 items-start">
            <div className="bg-dark text-white rounded-[12px] p-7 md:p-9 text-center lg:text-left">
              <h3 className="font-serif text-2xl font-bold text-[#eebf63]">Témáink között van például</h3>
              <ul className="mt-6 space-y-3">
                {TOPICS.map((t) => (
                  <li key={t} className="flex items-center justify-center lg:justify-start gap-3 text-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#eebf63] flex-shrink-0" aria-hidden="true"></span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-6">
              {FEATURES.map(([b, rest]) => (
                <div key={b} className="flex gap-4 min-w-0">
                  <DoneMark />
                  <p className="text-lg text-gray-700 leading-relaxed [text-wrap:pretty]"><strong className="text-dark">{b}</strong> {nb(rest)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 grid md:grid-cols-2 gap-6 items-stretch">
            <p className="bg-white rounded-[12px] p-6 md:p-7 text-lg text-gray-700 leading-relaxed text-center shadow-sm [text-wrap:pretty]">
              <strong className="text-dark">A nap végén összefoglalót kapsz,</strong> {nb('amit a munkád során újra elővehetsz, és tételesen végignézheted, miben fejlődnél tovább. A workshopok egymásra építhetők, de mindegyik önmagában is kerek.')}
            </p>
            <p className="bg-white border border-[#eebf63] rounded-[12px] p-6 md:p-7 text-lg text-dark leading-relaxed flex flex-col items-center justify-center text-center gap-3 [text-wrap:pretty]">
              <CalendarDays className="w-8 h-8 text-[#c9962c]" aria-hidden="true" />
              <span>{nb('A következő tervezett alkalmak: 2027. január 8. és január 29., utána februárban, márciusban és májusban.')}</span>
            </p>
          </div>
        </div>
      </section>

      {/* 6. AZ INTERJÚ: lépcső */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <H2>{nb('Az első lépés: egy 30 perces vezetői interjú')}</H2>
            <p className="mt-6 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              {nb('Mielőtt workshopra jönnél, beszélünk egy fél órát, online, Google Meeten vagy Signalon. Ez díjmentes, és semmire nem kötelez. Azért csináljuk, hogy a workshopon tényleg a te helyzeteiddel tudjunk dolgozni.')}
            </p>
          </div>
          <ol className="mt-12 grid md:grid-cols-3 gap-6 relative">
            <span className="hidden md:block absolute top-6 left-[16%] right-[16%] h-px bg-[#eebf63]" aria-hidden="true"></span>
            {INTERVIEW.map(([q, a], i) => (
              <li key={q} className="relative text-center min-w-0">
                <span className="relative mx-auto w-12 h-12 rounded-full bg-white border-2 border-[#eebf63] text-dark font-serif font-bold text-lg flex items-center justify-center" aria-hidden="true">{i + 1}</span>
                <div className="mt-5 bg-[#faf8f5] rounded-[12px] p-6 h-[calc(100%-4.25rem)]">
                  <h3 className="font-serif text-xl font-bold text-dark mb-3">{q}</h3>{' '}
                  <p className="text-gray-700 text-lg leading-relaxed [text-wrap:pretty]">{nb(a)}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            {cta(nb('Jelentkezem a díjmentes vezetői interjúra'), 'w-full sm:w-auto')}
          </div>
        </div>
      </section>

      {/* 7. ŐSZINTÉN */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <H2>{nb('Amit őszintén előre elmondunk')}</H2>
          <div className="mt-8 space-y-6 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
            <p>{nb('Egyetlen interjú vagy workshop nem oldja meg végleg a konfliktust, és nem teszi egyik napról a másikra jobbá a csapatod teljesítményét. Ezt tisztességesen senki nem ígérheti meg.')}</p>
            <p className="text-dark font-medium">{nb('Amit igen: hogy tisztábban látod a helyzetet és benne magadat, és tudod, mi a következő lépés. Sokszor éppen ez hiányzik ahhoz, hogy egy hetek óta halogatott beszélgetés végre megtörténjen.')}</p>
          </div>
        </div>
      </section>

      {/* 8. KINEK SZÓL */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <H2 className="text-center">{nb('Kinek szól, és kinek nem?')}</H2>
          <div className="mt-10 grid md:grid-cols-2 gap-6">
            <div className="bg-[#faf8f5] rounded-[12px] border border-[#eebf63]/60 p-7 md:p-8 space-y-6 min-w-0">
              {FOR_YOU.map(([b, rest]) => (
                <div key={b} className="flex gap-4">
                  <DoneMark />
                  <p className="text-lg text-gray-700 leading-relaxed [text-wrap:pretty]"><strong className="text-dark">{b}</strong> {nb(rest)}</p>
                </div>
              ))}
            </div>
            <div className="rounded-[12px] p-7 md:p-8 border border-gray-300 space-y-6 min-w-0">
              {NOT_FOR_YOU.map(([b, rest]) => (
                <div key={b} className="flex gap-4">
                  <span aria-hidden="true" className="mt-1 flex-shrink-0 w-6 h-6 rounded-[6px] border-[1.5px] border-gray-400 flex items-center justify-center">
                    <X className="w-4 h-4 text-gray-500" strokeWidth={2.5} />
                  </span>
                  <p className="text-lg text-gray-600 leading-relaxed [text-wrap:pretty]"><strong className="text-dark">{b}</strong> {nb(rest)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. VÉLEMÉNYEK */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <H2 className="text-center">{nb('Akik már részt vettek a workshopon')}</H2>
          <div className="mt-10 grid md:grid-cols-2 gap-6">
            {QUOTES.map((q) => (
              <blockquote key={q.name} className="bg-white rounded-[12px] p-7 md:p-9 text-center shadow-sm">
                <span className="block font-serif text-5xl leading-none text-[#eebf63]" aria-hidden="true">„</span>
                <p className="mt-5 font-serif italic text-lg text-gray-800 leading-relaxed [text-wrap:pretty]">{nb(q.text)}</p>
                <footer className="mt-6">
                  <span className="block font-bold text-dark">{q.name}</span>
                  <span className="block text-sm text-gray-600">{nb(q.role)}</span>
                </footer>
              </blockquote>
            ))}
          </div>
          {reviews && reviews.length > 0 && (
            <div className="mt-12 columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {reviews.map((rev) => (
                <div key={rev.id} className="break-inside-avoid shadow-md rounded-[12px] overflow-hidden border border-gray-200 bg-white">
                  <img src={rev.image_path} alt={rev.alt_text || 'Ügyfélvélemény'} className="w-full h-auto object-contain pointer-events-none" loading="lazy" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 10. KIK VAGYUNK */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <img src="/tunde-hero.jpg" alt="Dr. Polonyi Tünde Éva" loading="lazy" className="mx-auto w-28 h-28 md:w-32 md:h-32 rounded-full object-cover object-[50%_18%] ring-2 ring-[#eebf63] ring-offset-4 ring-offset-white" />
          <H2 className="mt-6">Kik vagyunk?</H2>
          <p className="mt-6 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
            <strong className="text-dark">Dr. Polonyi Tünde Éva vagyok, okleveles pszichológus.</strong> {nb('Több évtizedig kutatóként és oktatóként dolgoztam, ma ezt a tudást a vezetők fejlesztésében is használom. A munkahelyi stressz, a kiégés megelőzése, a mentális jóllét és az egész életen át tartó tanulás az a terület, ahol otthon vagyok. Hiszem, hogy a jó vezető önmagát ismeri a legjobban, és ezt a tudást tudatosan használja arra, hogy a csapatát emberségesen, lendületesen és eredményesen támogassa.')}
          </p>
          <p className="mt-6 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
            {nb('A SoulMind Academy csapatában munka- és szervezetpszichológusok, a vezetői mentálhigiénét és innovációt kutató doktoranduszok és viselkedéselemzők dolgoznak velem.')}
          </p>
        </div>
      </section>

      {/* 11. GYIK */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <H2 className="text-center">Gyakori kérdések</H2>
          <div className="mt-10 divide-y divide-gray-200 border-y border-gray-200">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none py-5 md:py-6 font-serif text-lg md:text-xl font-bold text-dark [&::-webkit-details-marker]:hidden">
                  <span className="[text-wrap:balance]">{nb(q)}</span>
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-white border border-[#eebf63]/70 flex items-center justify-center" aria-hidden="true">
                    <Plus className="w-4 h-4 text-red-800 transition-transform group-open:rotate-45" strokeWidth={2.5} />
                  </span>
                </summary>
                <p className="pb-6 pr-12 text-lg text-gray-700 leading-relaxed [text-wrap:pretty]">{nb(a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 12. ZÁRÁS + ŰRLAP: az oldal egyetlen sötét sávja, benne a fehér űrlap */}
      <section id="jelentkezes-urlap" className="py-16 md:py-24 bg-dark scroll-mt-16 md:scroll-mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <H2 light>{nb('Kezdd azzal az egy helyzettel, ami most a legjobban feszít')}</H2>
            <span className="block w-16 h-1 bg-[#eebf63] rounded-full mt-6 mx-auto" aria-hidden="true"></span>
            <p className="mt-6 text-lg md:text-xl text-gray-300 leading-relaxed [text-wrap:pretty]">
              {nb('Nem kell a teljes vezetői működésedet átalakítanod. Elég egyetlen helyzet: egy beszélgetés, egy kolléga, egy feladat. Mondd el a 30 perces interjún, és megnézzük, merre tovább. Díjmentes, és semmire nem kötelez.')}
            </p>
          </div>

          <div className="mt-10 bg-white rounded-[12px] shadow-2xl overflow-hidden">
            <div className="px-6 md:px-10 pt-8 md:pt-10 text-center">
              <h3 className="font-serif text-2xl md:text-[1.75rem] font-bold text-dark [text-wrap:balance]">{nb('Jelentkezem a díjmentes vezetői interjúra')}</h3>
              <div className="flex items-center justify-center mt-6 max-w-[180px] mx-auto" aria-hidden="true">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold transition-colors ${step === 1 ? 'bg-red-800 text-white' : 'bg-[#eebf63] text-dark'}`}>1</div>
                <div className={`h-1 flex-1 mx-2 rounded-full transition-colors ${step === 2 ? 'bg-red-800' : 'bg-gray-200'}`}></div>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold transition-colors ${step === 2 ? 'bg-red-800 text-white' : 'bg-gray-200 text-gray-500'}`}>2</div>
              </div>
            </div>

            <div className="p-6 md:p-10">
              <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 && (
                  <div className="space-y-5 animate-fade-in">
                    <fieldset>
                      <legend className="block text-base font-bold text-dark">Név</legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" name="lastName" aria-label="Vezetéknév" placeholder="Vezetéknév" autoComplete="family-name" required value={formData.lastName} onChange={handleInputChange} className={inputClass} />
                        <input type="text" name="firstName" aria-label="Keresztnév" placeholder="Hogyan szólíthatunk?" autoComplete="given-name" required value={formData.firstName} onChange={handleInputChange} className={inputClass} />
                      </div>
                    </fieldset>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="jel-email" className="block text-base font-bold text-dark">E-mail cím</label>
                        <input id="jel-email" type="email" name="email" placeholder="pelda@email.hu" autoComplete="email" required value={formData.email} onChange={handleInputChange} className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="jel-phone" className="block text-base font-bold text-dark">Telefonszám</label>
                        <input id="jel-phone" type="tel" name="phone" placeholder="+36 …" autoComplete="tel" required value={formData.phone} onChange={handleInputChange} className={inputClass} />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="jel-company" className="block text-base font-bold text-dark">Milyen cégnél és milyen szerepben vezetsz?</label>
                      <input id="jel-company" type="text" name="companyType" placeholder="Pl. 40 fős cég, 6 fős csapatot vezetek" required value={formData.companyType} onChange={handleInputChange} className={inputClass} />
                    </div>

                    <div>
                      <label htmlFor="jel-challenge" className="block text-base font-bold text-dark">Melyik helyzet feszít most a legjobban?</label>
                      <textarea id="jel-challenge" name="biggestChallenge" rows="4" placeholder="Pár szóban is elég" required value={formData.biggestChallenge} onChange={handleInputChange} className={inputClass}></textarea>
                    </div>

                    <div className="flex items-start gap-3">
                      <input id="jel-gdpr" type="checkbox" name="acceptGdpr" required checked={formData.acceptGdpr} onChange={handleInputChange} className="h-5 w-5 mt-0.5 text-red-800 focus:ring-red-800 border-gray-300 rounded flex-shrink-0" />
                      <label htmlFor="jel-gdpr" className="text-base text-gray-800">
                        Elolvastam és elfogadom az <a href="/adatkezelesi_tajekoztato.pdf" target="_blank" rel="noopener noreferrer" className="text-red-800 underline">Adatkezelési tájékoztatót</a>.
                      </label>
                    </div>

                    <div className="pt-4 space-y-3">
                      <button type="submit" className="w-full bg-red-800 text-white py-4 px-4 rounded-full hover:bg-red-900 transition-colors font-bold text-lg shadow-lg flex items-center justify-center gap-2">
                        Tovább az időpontválasztáshoz <ChevronRight className="w-5 h-5" aria-hidden="true" />
                      </button>
                      <p className="text-sm text-gray-500 text-center [text-wrap:pretty]">
                        {nb('A következő lépésben kiválasztod a neked megfelelő időpontot az interjúhoz.')}
                      </p>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h4 className="text-lg font-medium mb-4">Válassz napot</h4>
                        <Calendar
                          onChange={handleDateChange}
                          value={formData.bookingDate}
                          minDate={new Date()}
                          tileDisabled={tileDisabled}
                          className="border-none shadow-sm rounded-lg p-2 w-full"
                          locale="hu-HU"
                        />
                      </div>
                      <div>
                        <h4 className="text-lg font-medium mb-4">Válassz időpontot</h4>
                        {formData.bookingDate ? (
                          <div className="grid grid-cols-2 gap-2">
                            {availableTimes.map((time) => {
                              const [h, m] = time.split(':').map(Number);
                              // Fix interjú-időpontnál 30 perces sáv (az interjú 30 perc), egyébként egész órás
                              const veg = h * 60 + m + (fixIdopontAktiv() ? 30 : 60);
                              const nextHour = `${String(Math.floor(veg / 60)).padStart(2, '0')}:${String(veg % 60).padStart(2, '0')}`;
                              return (
                                <button
                                  key={time}
                                  type="button"
                                  onClick={() => handleTimeSelect(time)}
                                  className={`p-3 text-center border rounded-md transition-colors ${
                                    formData.bookingTime === time
                                      ? 'bg-red-800 text-white border-red-800'
                                      : 'border-gray-300 hover:border-red-800 hover:text-red-800'
                                  }`}
                                >
                                  {`${time} - ${nextHour}`}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-gray-500 italic">Kérlek, előbb válassz egy napot a naptárban.</p>
                        )}
                      </div>
                    </div>

                    {errorMsg && <div className="p-3 bg-red-100 text-red-700 rounded-md">{errorMsg}</div>}

                    <div className="flex gap-4 pt-8 border-t border-gray-200">
                      <button type="button" onClick={() => setStep(1)} className="w-1/3 bg-gray-200 text-gray-800 py-3 px-4 rounded-[8px] hover:bg-gray-300 transition-colors font-bold disabled:opacity-50" disabled={isLoading}>
                        Vissza
                      </button>
                      <button
                        type="submit"
                        disabled={!formData.bookingDate || !formData.bookingTime || isLoading}
                        className="w-2/3 bg-red-800 text-white py-3 px-4 rounded-[8px] hover:bg-red-900 transition-colors font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg"
                      >
                        {isLoading ? <span className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-white"></span> : 'Jelentkezés véglegesítése'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Jelentkezes;
