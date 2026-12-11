import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, isWeekend, startOfDay } from 'date-fns';
import { supabase } from '../../lib/supabaseClient';
import { CalendarDays, CheckCircle2, ChevronDown, ChevronRight, XCircle } from 'lucide-react';
import SEO from '../../components/SEO';

// Árva szó ellen: az utolsó két szó közé nem törő szóköz kerül.
const nb = (text) => text.replace(/ (\S+)$/, ' $1');

const SCENES = [
  'Kiadtál egy feladatot, aztán háromszor rákérdeztél, végül visszavetted. Gyorsabb megcsinálni, mint elmagyarázni. Legalábbis ezt mondod magadnak.',
  'A megbeszélésen elmondtad, mindenki bólintott. Két hét múlva kiderül, hogy mindenki mást értett rajta.',
  'Ugyanazzal a munkatárssal ugyanaz a súrlódás, már sokadszorra. Vagy a túl direkt kollégád után megint neked kell elsimítanod a dolgokat a csapatban.',
  'A napod nagy része megbeszélésekben megy el, és közben végig az jár a fejedben: mi lesz a többi feladattal? Aztán otthon, vacsora után, újra megnyitod a laptopot.',
];

const BELIEFS = [
  ['Hogy a beszélgetés rontani fogja a kapcsolatot.', 'Ezért inkább vársz még egy hetet.'],
  ['Hogy kétségbe vonják a tekintélyed.', 'Ezért vagy túl kemény leszel, vagy túl puha.'],
  ['Hogy egyedül kell megoldanod.', 'Ezért nem adod ki a feladatot, és este te fejezed be.'],
];

const TOPICS = [
  'konfliktuskezelés',
  'eredményes kommunikáció',
  'a 10 vezetői kihívás',
  'motiváció és vezetői önismeret',
  'stressz és megküzdés',
  'munka-magánélet egyensúly',
  'krízis- és változásmenedzsment',
];

const FEATURES = [
  ['Hozod a saját helyzeteidet.', 'A workshopon a saját, valós vezetői helyzeteiden dolgozol: azon a beszélgetésen, kollégán, feladaton, ami most a te asztalodon van.'],
  ['Megnézed, mi történik benned.', 'Mit mondasz magadnak, mitől tartasz, mit csinálsz ilyenkor automatikusan. Ez az a rész, amit egy általános tréningen vagy egy könyvből nem kapsz meg, mert csak rólad szól.'],
  ['Kipróbálod, mit csinálnál másképp.', 'Gyakorlati feladatokon, a csoportban, biztonságos közegben, mielőtt élesben kellene.'],
  ['Kezdő és tapasztalt vezetők együtt.', 'A kezdő a tapasztaltabbak rutinjából tanul, a tapasztalt pedig a friss szemből.'],
];

const INTERVIEW = [
  ['Mit kérdezünk?', 'Milyen cégnél és milyen szerepben vezetsz, milyen helyzetek feszítenek most a legjobban, voltál-e már korábban tréningen, és mi az, ami most hiányzik a vezetői munkádból.'],
  ['Mit viszel magaddal?', 'Egy világosabban megfogalmazott vezetői problémát, egy új szempontot a saját működésedre, és egy konkrét, kipróbálható következő lépést. Akkor is, ha végül nem jössz workshopra.'],
  ['Mi derül ki a végén?', 'Közösen megnézzük, melyik workshop-téma kapcsolódik leginkább a helyzetedhez.'],
];

const FOR_YOU = [
  ['Neked szól, ha', 'frissen kinevezett vezető vagy, és hiányzik egy támpont, amihez igazodhatsz. Vagy ha évek óta vezetsz, és szeretnél kívülről, friss szemmel ránézni a saját működésedre.'],
  ['Akkor is neked szól, ha', 'most éppen egy konkrét helyzetben vagy elakadva: egy halogatott beszélgetés, egy ismétlődő konfliktus, egy feladat, amit nem tudsz kiadni a kezedből.'],
];

const NOT_FOR_YOU = [
  ['Nem ez a megfelelő hely, ha', 'gyors, garantált vezetési trükköt keresel, amit holnaptól mindenkinél bevethetsz.'],
  ['És akkor sem, ha', 'pszichoterápiás vagy klinikai segítségre van szükséged. A workshopok vezetői helyzetekről szólnak, nem kezelést nyújtanak.'],
];

const QUOTES = [
  'Kissé zárkózottan érkeztem az első tréningre, ahonnan nyitottan, inspiráltan távoztam. A blokkokban lévő gyakorlati feladatok oldott és kreatív légkört teremtettek. A különböző szakemberek tapasztalata és újszerű megközelítései remekül egészítették ki egymást. Amit magammal vittem: fejlődni érdemes. És izgalmas.”',
  'Az általam használt technikák mellé kaptam számomra nem ismert, de kipróbálásra érdemes technikákat is. A tréning végén megküldött összefoglaló kifejezetten hasznos volt, így tételesen meg tudom vizsgálni, miben tudok fejlődni. A mai világban, ahol egyre nagyobb teret nyer a mesterséges intelligencia, nagyon szükségesek az ilyen tréningek, mert az emberi kapcsolatot nem helyettesíti semmi.”',
];

const FAQ = [
  ['Van erre most időm?', 'Az interjú 30 perc, online, onnan, ahol éppen vagy. A workshop egy nap, 9-től 14 óráig. Valószínűleg kevesebb idő, mint amennyit a halogatott beszélgetés már eddig elvitt a fejedben.'],
  ['Miben más ez, mint egy vezetői tréning?', 'Egy tréning általános eszközöket ad. Itt a te helyzeteid vannak a középpontban, és az, hogy benned mi történik közben. Az eszközök csak ezután jönnek, és ahhoz igazodnak. Ezért van előtte az interjú is.'],
  ['Ez coaching vagy pszichológiai foglalkozás?', 'Pszichológusok vezetik, és pszichológiai szemlélettel dolgozunk, de nem terápia. Vezetői helyzetekről beszélünk, gyakorlati céllal.'],
  ['Tényleg díjmentes az interjú?', 'Igen. A 30 perces interjú díjmentes, és nem kötelez arra, hogy utána workshopra jelentkezz.'],
  ['Mi van, ha nem tudom, melyik téma kell nekem?', 'Erre is jó az interjú. Elmondod, mi feszít most, és közösen megnézzük, melyik téma kapcsolódik hozzá leginkább.'],
  ['Még csak most lettem vezető. Nekem is szól?', 'Igen. A workshopokon kezdő és tapasztalt vezetők együtt dolgoznak, és az új vezetőknek gyakran éppen az segít a legtöbbet, hogy hallják, mások hogyan oldották meg ugyanazt.'],
];

const SITE = 'https://www.soulmindacademy.eu';

// Strukturált adat (Google): a GYIK és a workshop-alkalmak, csak az oldalon is látható tartalomból.
const SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Course',
      '@id': `${SITE}/jelentkezes#workshop`,
      name: 'Vezetőképzés: egynapos vezetői workshop pszichológusokkal',
      description: 'Egynapos vezetői tréning (9:00–14:00) a saját vezetői helyzeteiden: konfliktuskezelés, eredményes kommunikáció, motiváció és vezetői önismeret, stressz és megküzdés, munka-magánélet egyensúly, krízis- és változásmenedzsment.',
      inLanguage: 'hu',
      provider: { '@type': 'Organization', name: 'SoulMind Academy', url: SITE },
      hasCourseInstance: ['2027-01-08', '2027-01-29'].map((d) => ({
        '@type': 'CourseInstance',
        startDate: `${d}T09:00:00+01:00`,
        endDate: `${d}T14:00:00+01:00`,
      })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ],
};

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

      // Nap tiltása, ha az adatbázis szerint nincs beosztás (is_active = false)
      const dayOfWeek = date.getDay();
      const daySchedule = workingHours.find(w => w.day_of_week === dayOfWeek);
      if (daySchedule && !daySchedule.is_active) return true;
      
      // Fallback: Ha még nem jött le a workingHours, tiltjuk a hétvégét (ne villogjon hibásan)
      if (workingHours.length === 0 && isWeekend(date)) return true;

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
      className={`inline-block bg-red-800 text-white font-bold text-lg md:text-xl py-4 px-8 md:px-10 rounded-full shadow-lg hover:bg-red-900 hover:scale-105 transition-all duration-300 text-center [text-wrap:balance] ${extra}`}
    >
      {label}
    </a>
  );

  const inputClass = 'mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 placeholder:text-gray-400';

  return (
    <div className="min-h-screen bg-[#faf8f5] pt-20">
      <SEO
        title="Vezetőképzés és vezetői tréning pszichológusokkal"
        description="Egynapos vezetői workshopok pszichológusokkal: konfliktuskezelés, kommunikáció, stressz, delegálás. Vezetőfejlesztés a saját helyzeteiden. Díjmentes 30 perces interjú."
        keywords="vezetőképzés, vezetői tréning, vezetőfejlesztés, vezetői tanfolyam, vezetői workshop, vezetői kommunikáció, konfliktuskezelés, delegálás, stresszkezelés, pszichológus"
        image="/Polonyi_Tünde.jpg"
        schema={SCHEMA}
      />

      {/* 1. HERO */}
      <section className="bg-[#faf8f5] py-14 md:py-24 border-b border-[#eebf63]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-[1.25fr_1fr] gap-10 md:gap-14 items-center">
            <div className="text-center md:text-left space-y-6 min-w-0">
              <h1 className="text-[1.75rem] leading-[1.3] md:text-[2.75rem] md:leading-[1.2] font-extrabold text-dark [text-wrap:balance]">
                {nb('Tudod, hogyan kell delegálni, visszajelzést adni, konfliktust kezelni. Akkor miért te ülsz még este hétkor a csapat feladatai fölött?')}
              </h1>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed [text-wrap:pretty]">
                {nb('Ennek oka van, és nem az, hogy keveset tanultál. A SoulMind Academy pszichológusai egynapos workshopokon abban segítenek, hogy meglásd, mi dönt helyetted a nehéz vezetői pillanatokban, és a saját helyzeteiden gyakorold, mit csinálnál másképp. Az első lépés egy díjmentes, 30 perces online vezetői interjú.')}
              </p>
              <div className="pt-2 space-y-3">
                {cta(nb('Jelentkezem a díjmentes vezetői interjúra'))}
                <p className="text-sm text-gray-500 max-w-md mx-auto md:mx-0 [text-wrap:pretty]">
                  {nb('Az űrlap kitöltése után a naptárból választasz időpontot az interjúhoz. Pár perc az egész, és semmire nem kötelez.')}
                </p>
              </div>
            </div>
            <div className="flex justify-center">
              <img
                src="/elso.png"
                alt="Nyugodt, magabiztos vezető"
                className="w-full max-w-[300px] md:max-w-[420px] h-auto object-contain rounded-2xl shadow-2xl shadow-[#eebf63]/20"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FELISMERÉS */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-10 md:mb-14">
            <h2 className="text-3xl md:text-[2.5rem] font-bold text-dark leading-tight [text-wrap:balance]">
              {nb('Van egy beszélgetés, amit hetek óta tolsz magad előtt?')}
            </h2>
            <p className="mt-6 text-lg md:text-xl text-gray-600 leading-relaxed [text-wrap:pretty]">
              {nb('Tudod, hogy meg kell tartanod. Nagyjából azt is tudod, mit kellene mondanod. Mégis minden héten akad egy jó ok, hogy miért ne most.')}
            </p>
          </div>

          <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-8 md:gap-12 items-center">
            <div className="flex justify-center order-2 md:order-1">
              <img
                src="/masodik.png"
                alt="Túlterhelt vezető"
                loading="lazy"
                className="w-full max-w-[300px] md:max-w-[400px] h-auto object-contain rounded-2xl shadow-xl shadow-[#eebf63]/10"
              />
            </div>
            <div className="grid gap-4 order-1 md:order-2">
              {SCENES.map((s) => (
                <p key={s} className="bg-[#faf8f5] border-l-4 border-[#eebf63] rounded-r-xl p-5 text-gray-700 text-lg leading-relaxed [text-wrap:pretty]">
                  {nb(s)}
                </p>
              ))}
            </div>
          </div>

          <div className="max-w-3xl mx-auto mt-12 md:mt-16 space-y-8 text-center">
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              Ilyenkor jönnek a mondatok, amiket senkinek nem mondasz ki:{' '}
              <span className="block mt-4 font-serif italic text-xl md:text-2xl text-dark space-y-1">
                <span className="block">„Hogyan mondjam el úgy, hogy célba érjen?”</span>{' '}
                <span className="block">„Hol rontottam el?”</span>{' '}
                <span className="block">„Biztos velem van a&nbsp;baj.”</span>
              </span>
            </p>
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              {nb('Akartad ezt a pozíciót. Most itt vagy, és mindenki azt várja, hogy tudd, mit csinálsz. Jó esetben a környezeted annyit mond: „Meg tudod csinálni.” Csak azt nem mondja meg senki, hogyan.')}
            </p>
          </div>
        </div>
      </section>

      {/* 3. MIÉRT NEM ELÉG A TUDÁS */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-[2.5rem] font-bold text-center text-dark leading-tight [text-wrap:balance]">
            {nb('Nem az a gond, hogy nem tudod, mit kellene csinálni')}
            <span className="block w-24 h-1 bg-[#eebf63] mx-auto mt-6 rounded-full"></span>
          </h2>
          <div className="mt-10 space-y-6 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
            <p>{nb('Valószínűleg már voltál vezetői vagy kommunikációs tréningen. Olvastál a delegálásról, a visszajelzésről, az asszertív kommunikációról. Talán a ChatGPT-vel is megírattad, hogyan add át a kényes visszajelzést, és kaptál egy egészen jó forgatókönyvet. A beszélgetést mégsem tartottad meg. Vagy megtartottad, de nem úgy sikerült, ahogy eltervezted.')}</p>
            <p>{nb('Ennek oka van. Egy nehéz helyzetben nem a tudásod reagál először, hanem a megszokott reakciód. Mielőtt elővennéd a technikát, már eldőlt benned valami:')}</p>
          </div>
          <div className="mt-8 grid md:grid-cols-3 gap-5">
            {BELIEFS.map(([b, rest]) => (
              <div key={b} className="bg-white rounded-2xl p-6 border border-[#eebf63]/30 shadow-sm min-w-0 text-center">
                <p className="text-lg text-gray-700 leading-relaxed [text-wrap:pretty]">
                  <strong className="block text-dark text-xl mb-2">{nb(b)}</strong>{' '}
                  {nb(rest)}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
            {nb('A legtöbb tréning azt tanítja meg, mit csinálj. Azt nem, hogy mi történik benned abban a pillanatban, amikor csinálnod kellene. Ezért felejtődik el néhány hét alatt még a jó tananyag is: tudod, de a döntő pillanatban mégsem azt használod.')}
          </p>
        </div>
      </section>

      {/* 4. HA MINDEN ÍGY MARAD */}
      <section className="py-16 md:py-24 bg-dark text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-[2.5rem] font-bold leading-tight text-white [text-wrap:balance]">
            {nb('Mi történik, ha minden így marad?')}
          </h2>
          <div className="mt-8 space-y-6 text-lg md:text-xl text-gray-300 leading-relaxed [text-wrap:pretty]">
            <p>{nb('Valószínűleg semmi látványos. A halogatott beszélgetés halogatott marad. A visszatérő konfliktus visszatér. A feladatok, amiket nem adsz ki, nálad maradnak, és velük együtt az esti órák is.')}</p>
            <p>{nb('Közben beállnak a rutinok. Megszokod, hogy így megy, és a csapat is megszokja. Ami a felszín alatt nincs rendezve, az nem tűnik el, hanem lassan mélyül, mint egy repedés, amire senki nem néz rá.')}</p>
          </div>
        </div>
      </section>

      {/* 5. A WORKSHOP */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-[2.5rem] font-bold text-center text-dark leading-tight [text-wrap:balance]">
            {nb('Egy nap, ami a te vezetői helyzeteidről szól')}
            <span className="block w-24 h-1 bg-[#eebf63] mx-auto mt-6 rounded-full"></span>
          </h2>
          <p className="mt-10 max-w-3xl mx-auto text-center text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
            {nb('A SoulMind Academy workshopjait pszichológusok és kutatók tartják, akik vezetőkkel dolgoznak. Minden workshop egy önálló, egynapos alkalom (9:00–14:00), és két, egymással összefüggő témán vezet végig.')}
          </p>

          <div className="mt-10 bg-[#fffdf0] border border-[#eebf63]/50 rounded-3xl p-6 md:p-10 text-center">
            <h3 className="text-xl md:text-2xl font-bold text-dark mb-6">Témáink között van például</h3>
            <ul className="flex flex-wrap justify-center gap-3">
              {TOPICS.map((t) => (
                <li key={t} className="bg-white border border-[#eebf63]/60 text-dark font-medium rounded-full px-5 py-2.5 shadow-sm">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 grid md:grid-cols-2 gap-5">
            {FEATURES.map(([b, rest]) => (
              <div key={b} className="flex gap-4 bg-[#faf8f5] rounded-2xl p-6 border border-gray-100 min-w-0">
                <CheckCircle2 className="w-7 h-7 text-[#c9962c] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-lg text-gray-700 leading-relaxed [text-wrap:pretty]">
                  <strong className="text-dark">{b}</strong> {nb(rest)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 max-w-3xl mx-auto text-center space-y-6">
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              <strong className="text-dark">A nap végén összefoglalót kapsz,</strong> {nb('amit a munkád során újra elővehetsz, és tételesen végignézheted, miben fejlődnél tovább. A workshopok egymásra építhetők, de mindegyik önmagában is kerek.')}
            </p>
            <p className="inline-flex items-start gap-3 text-left bg-dark text-white rounded-2xl px-6 py-4 text-lg leading-relaxed">
              <CalendarDays className="w-6 h-6 text-[#eebf63] flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span className="[text-wrap:pretty]">{nb('A következő tervezett alkalmak: 2027. január 8. és január 29., utána februárban, márciusban és májusban.')}</span>
            </p>
          </div>
        </div>
      </section>

      {/* 6. AZ INTERJÚ */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-[2.5rem] font-bold text-center text-dark leading-tight [text-wrap:balance]">
            {nb('Az első lépés: egy 30 perces vezetői interjú')}
            <span className="block w-24 h-1 bg-[#eebf63] mx-auto mt-6 rounded-full"></span>
          </h2>
          <p className="mt-10 max-w-3xl mx-auto text-center text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
            {nb('Mielőtt workshopra jönnél, beszélünk egy fél órát, online, Google Meeten vagy Signalon. Ez díjmentes, és semmire nem kötelez. Azért csináljuk, hogy a workshopon tényleg a te helyzeteiddel tudjunk dolgozni.')}
          </p>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {INTERVIEW.map(([q, a]) => (
              <div key={q} className="bg-white rounded-2xl p-6 md:p-7 border border-[#eebf63]/30 shadow-sm min-w-0 text-center">
                <h3 className="text-xl font-bold text-dark mb-3">{q}</h3>{' '}
                <p className="text-gray-700 text-lg leading-relaxed [text-wrap:pretty]">{nb(a)}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            {cta(nb('Jelentkezem a díjmentes vezetői interjúra'))}
          </div>
        </div>
      </section>

      {/* 7. ŐSZINTÉN */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#fffdf0] border-l-4 border-[#eebf63] rounded-r-2xl p-7 md:p-10">
            <h2 className="text-2xl md:text-3xl font-bold text-dark leading-tight [text-wrap:balance]">
              {nb('Amit őszintén előre elmondunk')}
            </h2>
            <div className="mt-6 space-y-5 text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
              <p>{nb('Egyetlen interjú vagy workshop nem oldja meg végleg a konfliktust, és nem teszi egyik napról a másikra jobbá a csapatod teljesítményét. Ezt tisztességesen senki nem ígérheti meg.')}</p>
              <p>{nb('Amit igen: hogy tisztábban látod a helyzetet és benne magadat, és tudod, mi a következő lépés. Sokszor éppen ez hiányzik ahhoz, hogy egy hetek óta halogatott beszélgetés végre megtörténjen.')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. KINEK SZÓL */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-[2.5rem] font-bold text-center text-dark leading-tight [text-wrap:balance]">
            {nb('Kinek szól, és kinek nem?')}
          </h2>
          <div className="mt-10 grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 md:p-8 border border-green-200 shadow-sm space-y-5 min-w-0">
              {FOR_YOU.map(([b, rest]) => (
                <div key={b} className="flex gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" aria-hidden="true" />
                  <p className="text-lg text-gray-700 leading-relaxed [text-wrap:pretty]"><strong className="text-dark">{b}</strong> {nb(rest)}</p>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-200 shadow-sm space-y-5 min-w-0">
              {NOT_FOR_YOU.map(([b, rest]) => (
                <div key={b} className="flex gap-3">
                  <XCircle className="w-6 h-6 text-gray-400 flex-shrink-0 mt-1" aria-hidden="true" />
                  <p className="text-lg text-gray-700 leading-relaxed [text-wrap:pretty]"><strong className="text-dark">{b}</strong> {nb(rest)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. VÉLEMÉNYEK */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-[2.5rem] font-bold text-center text-dark leading-tight [text-wrap:balance]">
            {nb('Akik már részt vettek a workshopon')}
            <span className="block w-24 h-1 bg-[#eebf63] mx-auto mt-6 rounded-full"></span>
          </h2>
          <div className="mt-10 grid md:grid-cols-2 gap-6">
            {QUOTES.map((q) => (
              <blockquote key={q} className="relative bg-[#faf8f5] rounded-2xl p-7 md:p-8 border border-[#eebf63]/30">
                <span className="absolute -top-5 left-5 text-6xl text-[#eebf63] opacity-50 font-serif leading-none" aria-hidden="true">„</span>
                <p className="relative text-lg text-gray-800 italic leading-relaxed font-serif [text-wrap:pretty]">{nb(q)}</p>
              </blockquote>
            ))}
          </div>
          {reviews && reviews.length > 0 && (
            <div className="mt-12 columns-1 sm:columns-2 lg:columns-3 gap-8 space-y-8">
              {reviews.map((rev) => (
                <div key={rev.id} className="break-inside-avoid shadow-lg rounded-2xl overflow-hidden border border-gray-200 bg-white">
                  <img
                    src={rev.image_path}
                    alt={rev.alt_text || 'Ügyfélvélemény'}
                    className="w-full h-auto object-contain pointer-events-none"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 10. KIK VAGYUNK */}
      <section className="py-16 md:py-24 bg-[#faf8f5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-7 md:p-12 border border-[#eebf63]/20 shadow-2xl shadow-[#eebf63]/5 grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-10 md:gap-14 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <h2 className="text-3xl md:text-[2.5rem] font-bold text-dark leading-tight">Kik vagyunk?</h2>
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
                <strong className="text-dark">Dr. Polonyi Tünde Éva vagyok, okleveles pszichológus.</strong> {nb('Több évtizedig kutatóként és oktatóként dolgoztam, ma ezt a tudást a vezetők fejlesztésében használom. A munkahelyi stressz, a kiégés megelőzése, a mentális jóllét és az egész életen át tartó tanulás az a terület, ahol otthon vagyok. Hiszem, hogy a jó vezető önmagát ismeri a legjobban, és ezt a tudást tudatosan használja arra, hogy a csapatát emberségesen, lendületesen és eredményesen támogassa.')}
              </p>
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed [text-wrap:pretty]">
                {nb('A SoulMind Academy csapatában munka- és szervezetpszichológus, a vezetői mentálhigiénét kutató doktorandusz és viselkedéselemzők dolgoznak velem.')}
              </p>
            </div>
            <div className="flex justify-center order-1 md:order-2">
              <div className="w-full max-w-[340px] rounded-3xl border-8 border-[#faf8f5] shadow-xl overflow-hidden bg-white">
                <img src="/Polonyi_Tünde.jpg" alt="Dr. Polonyi Tünde Éva pszichológus" loading="lazy" className="w-full h-auto object-contain" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. GYIK */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-[2.5rem] font-bold text-center text-dark leading-tight">Gyakori kérdések</h2>
          <div className="mt-10 space-y-4">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group bg-[#faf8f5] rounded-2xl border border-gray-200 open:border-[#eebf63]/60">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none p-5 md:p-6 text-lg md:text-xl font-bold text-dark [&::-webkit-details-marker]:hidden">
                  <span className="[text-wrap:balance]">{nb(q)}</span>
                  <ChevronDown className="w-6 h-6 text-red-800 flex-shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="px-5 md:px-6 pb-6 -mt-1 text-lg text-gray-700 leading-relaxed [text-wrap:pretty]">{nb(a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 12. ZÁRÁS + ŰRLAP */}
      <section id="jelentkezes-urlap" className="py-16 md:py-24 bg-[#faf8f5] border-t border-[#eebf63]/30 scroll-mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-[2.75rem] font-extrabold text-dark leading-tight [text-wrap:balance]">
              {nb('Kezdd azzal az egy helyzettel, ami most a legjobban feszít')}
            </h2>
            <p className="mt-6 text-lg md:text-xl text-gray-600 leading-relaxed [text-wrap:pretty]">
              {nb('Nem kell a teljes vezetői működésedet átalakítanod. Elég egyetlen helyzet: egy beszélgetés, egy kolléga, egy feladat. Mondd el a 30 perces interjún, és megnézzük, merre tovább. Díjmentes, és semmire nem kötelez.')}
            </p>
          </div>

          <div className="mt-10 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            <div className="px-6 md:px-10 pt-8 md:pt-10 text-center">
              <h3 className="text-2xl md:text-3xl font-bold text-dark [text-wrap:balance]">{nb('Jelentkezem a díjmentes vezetői interjúra')}</h3>
            </div>

            <div className="p-6 md:p-10">
              <div className="flex items-center justify-center mb-8 max-w-[200px] mx-auto" aria-hidden="true">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${step === 1 ? 'bg-red-800 text-white shadow-md scale-110' : 'bg-green-500 text-white'}`}>1</div>
                <div className={`h-1.5 flex-1 mx-2 rounded-full transition-colors ${step === 2 ? 'bg-red-800' : 'bg-gray-200'}`}></div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${step === 2 ? 'bg-red-800 text-white shadow-md scale-110' : 'bg-gray-200 text-gray-500'}`}>2</div>
              </div>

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
                      <button type="submit" className="w-full bg-red-800 text-white py-4 px-4 rounded-[8px] hover:bg-red-900 transition-colors font-bold text-lg shadow-lg flex items-center justify-center gap-2">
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
                              const hour = parseInt(time.split(':')[0], 10);
                              const nextHour = `${(hour + 1).toString().padStart(2, '0')}:00`;
                              const timeRange = `${time} - ${nextHour}`;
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
                                  {timeRange}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-gray-500 italic">Kérlek, előbb válassz egy napot a naptárban.</p>
                        )}
                      </div>
                    </div>

                    {errorMsg && (
                      <div className="p-3 bg-red-100 text-red-700 rounded-md">
                        {errorMsg}
                      </div>
                    )}

                    <div className="flex gap-4 pt-8 border-t border-gray-200">
                      <button type="button" onClick={() => setStep(1)} className="w-1/3 bg-gray-200 text-gray-800 py-3 px-4 rounded-[8px] hover:bg-gray-300 transition-colors font-bold disabled:opacity-50" disabled={isLoading}>
                        Vissza
                      </button>
                      <button
                        type="submit"
                        disabled={!formData.bookingDate || !formData.bookingTime || isLoading}
                        className="w-2/3 bg-red-800 text-white py-3 px-4 rounded-[8px] hover:bg-red-900 transition-colors font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg"
                      >
                        {isLoading ? (
                          <span className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-white"></span>
                        ) : 'Jelentkezés véglegesítése'}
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
