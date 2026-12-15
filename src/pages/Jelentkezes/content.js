// Árva szó ellen: az utolsó két szó közé nem törő szóköz kerül.
export const nb = (text) => text.replace(/ (\S+)$/, ' $1');

export const SCENES = [
  'Kiadtál egy feladatot, aztán háromszor rákérdeztél, végül visszavetted. Gyorsabb megcsinálni, mint elmagyarázni. Legalábbis ezt mondod magadnak.',
  'A megbeszélésen elmondtad, mindenki bólintott. Két hét múlva kiderül, hogy mindenki mást értett rajta.',
  'Ugyanazzal a munkatárssal ugyanaz a súrlódás, már sokadszorra. Vagy a túl direkt kollégád után megint neked kell elsimítanod a dolgokat a csapatban.',
  'A napod nagy része megbeszélésekben megy el, és közben végig az jár a fejedben: mi lesz a többi feladattal? Aztán otthon, vacsora után, újra megnyitod a laptopot.',
];

export const BELIEFS = [
  ['Hogy a beszélgetés rontani fogja a kapcsolatot.', 'Ezért inkább vársz még egy hetet.'],
  ['Hogy kétségbe vonják a tekintélyed.', 'Ezért vagy túl kemény leszel, vagy túl puha.'],
  ['Hogy egyedül kell megoldanod.', 'Ezért nem adod ki a feladatot, és este te fejezed be.'],
];

export const TOPICS = [
  'konfliktuskezelés',
  'eredményes kommunikáció',
  'a 10 vezetői kihívás',
  'motiváció és vezetői önismeret',
  'stressz és megküzdés',
  'munka-magánélet egyensúly',
  'krízis- és változásmenedzsment',
];

export const FEATURES = [
  ['Hozod a saját helyzeteidet.', 'A workshopon a saját, valós vezetői helyzeteiden dolgozol: azon a beszélgetésen, kollégán, feladaton, ami most a te asztalodon van.'],
  ['Megnézed, mi történik benned.', 'Mit mondasz magadnak, mitől tartasz, mit csinálsz ilyenkor automatikusan. Ez az a rész, amit egy általános tréningen vagy egy könyvből nem kapsz meg, mert csak rólad szól.'],
  ['Kipróbálod, mit csinálnál másképp.', 'Gyakorlati feladatokon, a csoportban, biztonságos közegben, mielőtt élesben kellene.'],
  ['Kezdő és tapasztalt vezetők együtt.', 'A kezdő a tapasztaltabbak rutinjából tanul, a tapasztalt pedig a friss szemből.'],
];

export const INTERVIEW = [
  ['Mit kérdezünk?', 'Milyen cégnél és milyen szerepben vezetsz, milyen helyzetek feszítenek most a legjobban, voltál-e már korábban tréningen, és mi az, ami most hiányzik a vezetői munkádból.'],
  ['Mit viszel magaddal?', 'Egy világosabban megfogalmazott vezetői problémát, egy új szempontot a saját működésedre, és egy konkrét, kipróbálható következő lépést. Akkor is, ha végül nem jössz workshopra.'],
  ['Mi derül ki a végén?', 'Közösen megnézzük, melyik workshop-téma kapcsolódik leginkább a helyzetedhez.'],
];

export const FOR_YOU = [
  ['Neked szól, ha', 'frissen kinevezett vezető vagy, és hiányzik egy támpont, amihez igazodhatsz. Vagy ha évek óta vezetsz, és szeretnél kívülről, friss szemmel ránézni a saját működésedre.'],
  ['Akkor is neked szól, ha', 'most éppen egy konkrét helyzetben vagy elakadva: egy halogatott beszélgetés, egy ismétlődő konfliktus, egy feladat, amit nem tudsz kiadni a kezedből.'],
];

export const NOT_FOR_YOU = [
  ['Nem ez a megfelelő hely, ha', 'gyors, garantált vezetési trükköt keresel, amit holnaptól mindenkinél bevethetsz.'],
  ['És akkor sem, ha', 'pszichoterápiás vagy klinikai segítségre van szükséged. A workshopok vezetői helyzetekről szólnak, nem kezelést nyújtanak.'],
];

export const QUOTES = [
  { text: 'Kissé zárkózottan érkeztem az első tréningre, ahonnan nyitottan, inspiráltan távoztam. A blokkokban lévő gyakorlati feladatok oldott és kreatív légkört teremtettek. A különböző szakemberek tapasztalata és újszerű megközelítései remekül egészítették ki egymást. Amit magammal vittem: fejlődni érdemes. És izgalmas.”', name: 'Tóth Szandra Kitti', role: 'Méliusz könyvtár, osztályvezető' },
  { text: 'Az általam használt technikák mellé kaptam számomra nem ismert, de kipróbálásra érdemes technikákat is. A tréning végén megküldött összefoglaló kifejezetten hasznos volt, így tételesen meg tudom vizsgálni, miben tudok fejlődni. A mai világban, ahol egyre nagyobb teret nyer a mesterséges intelligencia, nagyon szükségesek az ilyen tréningek, mert az emberi kapcsolatot nem helyettesíti semmi.”', name: 'Kathi Márton', role: 'Nyírépszer Hungária Kft, Elektromos projektvezető' },
];

// Tünde által megadott díjmentes interjú-időpontok (levél, 2026-12-14). Amíg van közülük jövőbeli,
// a foglalóban csak ezek választhatók (a heti beosztás helyett); ha mind elmúlt, újra a heti beosztás (admin) érvényes.
// Az admin letiltásai és a már lefoglalt időpontok ezeket is kiszűrik.
export const FIX_IDOPONTOK = {
  '2026-12-28': ['17:00', '17:45'],
  '2026-12-29': ['10:00', '11:00'],
  '2027-01-04': ['16:00', '17:00', '18:00'],
  '2027-01-06': ['15:00', '16:00'],
  '2027-01-07': ['08:00', '09:00', '10:00'],
};

export const FAQ = [
  ['Van erre most időm?', 'Az interjú 30 perc, online, onnan, ahol éppen vagy. A workshop egy nap, 9-től 14 óráig. Valószínűleg kevesebb idő, mint amennyit a halogatott beszélgetés már eddig elvitt a fejedben.'],
  ['Miben más ez, mint egy vezetői tréning?', 'Egy tréning általános eszközöket ad. Itt a te helyzeteid vannak a középpontban, és az, hogy benned mi történik közben. Az eszközök csak ezután jönnek, és ahhoz igazodnak. Ezért van előtte az interjú is.'],
  ['Ez coaching vagy pszichológiai foglalkozás?', 'Pszichológusok vezetik, és pszichológiai szemlélettel dolgozunk, de nem terápia. Vezetői helyzetekről beszélünk, gyakorlati céllal.'],
  ['Tényleg díjmentes az interjú?', 'Igen. A 30 perces interjú díjmentes, és nem kötelez arra, hogy utána workshopra jelentkezz.'],
  ['Mi van, ha nem tudom, melyik téma kell nekem?', 'Erre is jó az interjú. Elmondod, mi feszít most, és közösen megnézzük, melyik téma kapcsolódik hozzá leginkább.'],
  ['Még csak most lettem vezető. Nekem is szól?', 'Igen. A workshopokon kezdő és tapasztalt vezetők együtt dolgoznak, és az új vezetőknek gyakran éppen az segít a legtöbbet, hogy hallják, mások hogyan oldották meg ugyanazt.'],
];

export const SITE = 'https://www.soulmindacademy.eu';

// Strukturált adat (Google): a GYIK és a workshop-alkalmak, csak az oldalon is látható tartalomból.
export const SCHEMA = {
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

