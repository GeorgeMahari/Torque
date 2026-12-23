/**
 * Everything a client would change lives here: brand, colours, contact, hours,
 * services, prices and every text in every language.
 *
 * `l(en, ro, ru)` needs all three texts, so a missing translation fails `npm run typecheck`.
 */
export const languages = ['en', 'ro', 'ru'] as const
export type Lang = (typeof languages)[number]
export type Text = Readonly<Record<Lang, string>>
const l = (en: string, ro: string, ru: string): Text => ({ en, ro, ru })

export const languageNames: Record<Lang, string> = { en: 'English', ro: 'Română', ru: 'Русский' }

/* ---------------------------------------------------------------- brand */

export const brand = {
  name: 'TORQUE',
  descriptor: l('Premium Car Service', 'Service auto premium', 'Премиальный автосервис'),
  colors: {
    ink: '#121416',
    panel: '#1C1F22',
    line: '#33383C',
    steel: '#9BA3A9',
    paper: '#F1F2EF',
    accent: '#F5C400',
    /** Text on top of the accent. Keep it dark enough for 4.5:1. */
    onAccent: '#121416',
    danger: '#FF8A73',
  },
}

/* ------------------------------------------------------------- business */

/** Minutes after midnight, so 8:30 is `at(8, 30)`. */
const at = (h: number, m = 0) => h * 60 + m

export const business = {
  /** While true, call and WhatsApp buttons show a notice instead of opening, and "Demo" labels are visible. */
  demo: true,
  /** Used for canonical links and the sitemap when SITE_URL is not set at build time. */
  siteUrl: 'https://example.com',
  /** `code` is for search engines and calendars, `symbol` is what visitors see. */
  currency: { code: 'EUR', symbol: '€' },
  /** How each language writes numbers and prices. \u00a0 is a space that never breaks a line. */
  numbers: {
    en: { thousands: ',', decimal: '.', price: '{symbol}{amount}' },
    ro: { thousands: '.', decimal: ',', price: '{amount}\u00a0{symbol}' },
    ru: { thousands: '\u00a0', decimal: ',', price: '{amount}\u00a0{symbol}' },
  } satisfies Record<Lang, { thousands: string; decimal: string; price: string }>,
  locales: { en: 'en-IE', ro: 'ro-RO', ru: 'ru-RU' } satisfies Record<Lang, string>,
  timeZone: 'Europe/Brussels',
  phone: '+00 000 000 000',
  whatsapp: '+00 000 000 000',
  email: 'hello@example.com',
  address: l('00 Example Street, 0000 Valmere', 'Strada Exemplu 00, 0000 Valmere', 'ул. Примерная, 00, 0000 Вальмер'),
  /** Index 0 is Sunday. `null` means closed. */
  hours: [
    null,
    { open: at(8), close: at(18) },
    { open: at(8), close: at(18) },
    { open: at(8), close: at(18) },
    { open: at(8), close: at(18) },
    { open: at(8), close: at(18) },
    { open: at(9), close: at(14) },
  ] as ReadonlyArray<{ open: number; close: number } | null>,
  booking: { slotMinutes: 30, daysAhead: 45 },
}

/* ------------------------------------------------------------- services */

export const carClasses = [
  { id: 'compact', factor: 1, name: l('Compact', 'Compactă', 'Компакт'), hint: l('Polo, Clio, Yaris', 'Polo, Clio, Yaris', 'Polo, Clio, Yaris') },
  { id: 'sedan', factor: 1.15, name: l('Sedan or estate', 'Sedan sau break', 'Седан или универсал'), hint: l('Passat, 3 Series, Octavia', 'Passat, Seria 3, Octavia', 'Passat, 3 серия, Octavia') },
  { id: 'suv', factor: 1.3, name: l('SUV', 'SUV', 'Внедорожник'), hint: l('X5, Tucson, RAV4', 'X5, Tucson, RAV4', 'X5, Tucson, RAV4') },
  { id: 'van', factor: 1.45, name: l('Van', 'Dubă', 'Фургон'), hint: l('Transporter, Transit', 'Transporter, Transit', 'Transporter, Transit') },
] as const
export type CarClassId = (typeof carClasses)[number]['id']

export interface Service {
  id: string
  /** Price for the smallest car class, in the currency above. */
  price: number
  minutes: number
  /** File name in public/media, without size and extension. */
  image: string
  name: Text
  short: Text
  detail: Text
  includes: readonly Text[]
}

export const services: readonly Service[] = [
  {
    id: 'diagnostics', price: 45, minutes: 45, image: 'part-diagnostics',
    name: l('Diagnostics', 'Diagnoză', 'Диагностика'),
    short: l('Find the fault before you pay for a repair.', 'Aflăm defectul înainte să plătești reparația.', 'Найдём неисправность до оплаты ремонта.'),
    detail: l(
      'A warning light tells you something is wrong, not what. We read the codes, test the parts they point to and show you the result on screen. If you go ahead with the repair here, the diagnostics fee comes off the bill.',
      'Un martor aprins îți spune că ceva nu e în regulă, nu și ce anume. Citim codurile, testăm piesele indicate și îți arătăm rezultatul pe ecran. Dacă faci reparația la noi, scădem costul diagnozei din factură.',
      'Лампа на панели говорит, что проблема есть, но не говорит какая. Мы считываем коды, проверяем указанные узлы и показываем результат на экране. Если ремонтируете у нас, стоимость диагностики вычитается из счёта.',
    ),
    includes: [
      l('Full scan of all control units', 'Scanare completă a tuturor modulelor', 'Полное сканирование всех блоков'),
      l('Battery and charging test', 'Test baterie și încărcare', 'Проверка аккумулятора и зарядки'),
      l('Written report with photos', 'Raport scris, cu fotografii', 'Письменный отчёт с фотографиями'),
    ],
  },
  {
    id: 'oil', price: 89, minutes: 60, image: 'part-oil',
    name: l('Oil and filters', 'Ulei și filtre', 'Масло и фильтры'),
    short: l('Oil to your engine’s spec, new filter, service log stamped.', 'Ulei conform motorului, filtru nou, carnet completat.', 'Масло по допуску двигателя, новый фильтр, отметка в книжке.'),
    detail: l(
      'We use the oil grade your manufacturer lists, not whatever is in the barrel. The price covers up to five litres, the oil filter and disposal of the old oil.',
      'Folosim uleiul recomandat de producător, nu ce avem în butoi. Prețul include până la cinci litri, filtrul de ulei și reciclarea uleiului vechi.',
      'Заливаем масло с допуском производителя, а не то, что есть в бочке. В цену входят до пяти литров, масляный фильтр и утилизация старого масла.',
    ),
    includes: [
      l('Up to 5 litres of approved oil', 'Până la 5 litri de ulei omologat', 'До 5 литров масла с допуском'),
      l('Oil filter and drain washer', 'Filtru de ulei și garnitură de golire', 'Масляный фильтр и шайба пробки'),
      l('Cabin and air filter check', 'Verificare filtru de aer și polen', 'Проверка воздушного и салонного фильтров'),
      l('Service interval reset', 'Resetare interval de service', 'Сброс сервисного интервала'),
    ],
  },
  {
    id: 'brakes', price: 160, minutes: 120, image: 'part-brakes',
    name: l('Brakes', 'Frâne', 'Тормоза'),
    short: l('Pads and discs replaced per axle, then road-tested.', 'Plăcuțe și discuri pe punte, apoi probă de drum.', 'Замена колодок и дисков на ось, затем тест-драйв.'),
    detail: l(
      'We measure pad and disc wear first and show you the numbers. If there is life left in them, we say so and you keep your money. The price is per axle, with pads and labour included.',
      'Măsurăm mai întâi uzura și îți arătăm cifrele. Dacă mai țin, îți spunem și nu plătești degeaba. Prețul este pe punte, cu plăcuțe și manoperă incluse.',
      'Сначала измеряем износ и показываем цифры. Если детали ещё походят, так и скажем. Цена указана за ось, колодки и работа включены.',
    ),
    includes: [
      l('Pad set for one axle', 'Set de plăcuțe pentru o punte', 'Комплект колодок на одну ось'),
      l('Disc measurement and cleaning', 'Măsurarea și curățarea discurilor', 'Замер и очистка дисков'),
      l('Brake fluid moisture test', 'Test de umiditate lichid de frână', 'Проверка тормозной жидкости'),
      l('Road test before handover', 'Probă de drum înainte de predare', 'Пробная поездка перед выдачей'),
    ],
  },
  {
    id: 'suspension', price: 220, minutes: 180, image: 'part-suspension',
    name: l('Suspension', 'Suspensie', 'Подвеска'),
    short: l('Knocks, wandering and uneven tyre wear, traced and fixed.', 'Bătăi, instabilitate și uzură inegală, găsite și rezolvate.', 'Стуки, увод и неровный износ шин: найдём и устраним.'),
    detail: l(
      'Most knocks come from one worn bush or link, not the whole axle. We find the part that moves, replace that one and check the geometry afterwards.',
      'Cele mai multe bătăi vin de la o singură bucșă sau bieletă, nu de la toată puntea. Găsim piesa cu joc, o înlocuim și verificăm geometria.',
      'Чаще всего стучит одна втулка или стойка, а не вся ось. Находим деталь с люфтом, меняем именно её и проверяем геометрию.',
    ),
    includes: [
      l('Lift inspection of all joints', 'Inspecție pe elevator a articulațiilor', 'Осмотр всех соединений на подъёмнике'),
      l('One pair of links or bushes', 'O pereche de bielete sau bucșe', 'Пара стоек или втулок'),
      l('Wheel alignment check', 'Verificarea geometriei roților', 'Проверка развал-схождения'),
    ],
  },
  {
    id: 'detailing', price: 240, minutes: 300, image: 'part-detailing',
    name: l('Detailing', 'Detailing', 'Детейлинг'),
    short: l('Hand wash, paint correction and an interior deep clean.', 'Spălare manuală, corecție de lac și curățare interioară.', 'Ручная мойка, полировка и глубокая чистка салона.'),
    detail: l(
      'One technician works on your car from the first rinse to the last wipe. Paint is measured before polishing so we never remove more than it can spare.',
      'Un singur tehnician se ocupă de mașină de la prima clătire la ultima ștergere. Măsurăm lacul înainte de polish, ca să nu îndepărtăm mai mult decât trebuie.',
      'Машиной занимается один мастер от первой мойки до финиша. Перед полировкой измеряем толщину лака, чтобы не снять лишнего.',
    ),
    includes: [
      l('Two-bucket hand wash', 'Spălare manuală cu două găleți', 'Ручная мойка в два ведра'),
      l('Single-stage machine polish', 'Polish mecanic într-o etapă', 'Машинная полировка в один этап'),
      l('Wheels, arches and tyres', 'Jante, pasaje și anvelope', 'Диски, арки и шины'),
      l('Interior shampoo and leather care', 'Curățare interior și îngrijire piele', 'Химчистка салона и уход за кожей'),
    ],
  },
  {
    id: 'tires', price: 60, minutes: 45, image: 'part-tires',
    name: l('Tyre change', 'Schimb anvelope', 'Замена шин'),
    short: l('Four wheels swapped, balanced and torqued by hand.', 'Patru roți schimbate, echilibrate și strânse manual.', 'Четыре колеса: замена, балансировка, затяжка вручную.'),
    detail: l(
      'We balance every wheel, set the pressures for your load and tighten the bolts with a torque wrench, not an air gun. Seasonal storage is available on request.',
      'Echilibrăm fiecare roată, reglăm presiunea și strângem șuruburile cu cheia dinamometrică, nu cu pistolul. La cerere, îți depozităm anvelopele.',
      'Балансируем каждое колесо, выставляем давление и затягиваем болты динамометрическим ключом, а не пневматикой. По запросу храним шины.',
    ),
    includes: [
      l('Fitting and balancing, 4 wheels', 'Montaj și echilibrare, 4 roți', 'Монтаж и балансировка, 4 колеса'),
      l('New valves', 'Ventile noi', 'Новые вентили'),
      l('Tread depth and pressure check', 'Verificare profil și presiune', 'Проверка протектора и давления'),
    ],
  },
]

/** Makes and models offered in the booking form, with the class that sets the price. */
export const carMakes: Readonly<Record<string, Readonly<Record<string, CarClassId>>>> = {
  Audi: { A3: 'compact', A4: 'sedan', A6: 'sedan', Q3: 'suv', Q5: 'suv' },
  BMW: { '1 Series': 'compact', '3 Series': 'sedan', '5 Series': 'sedan', X3: 'suv', X5: 'suv' },
  Dacia: { Sandero: 'compact', Logan: 'sedan', Jogger: 'sedan', Duster: 'suv' },
  Ford: { Fiesta: 'compact', Focus: 'compact', Mondeo: 'sedan', Kuga: 'suv', Transit: 'van' },
  Hyundai: { i20: 'compact', i30: 'compact', Kona: 'suv', Tucson: 'suv' },
  'Mercedes-Benz': { 'A-Class': 'compact', 'C-Class': 'sedan', 'E-Class': 'sedan', GLC: 'suv', Vito: 'van' },
  Renault: { Clio: 'compact', Megane: 'compact', Captur: 'suv', Trafic: 'van' },
  Skoda: { Fabia: 'compact', Octavia: 'sedan', Superb: 'sedan', Kodiaq: 'suv' },
  Toyota: { Yaris: 'compact', Corolla: 'compact', Camry: 'sedan', 'RAV4': 'suv', Proace: 'van' },
  Volkswagen: { Polo: 'compact', Golf: 'compact', Passat: 'sedan', Tiguan: 'suv', Transporter: 'van' },
  Volvo: { V60: 'sedan', V90: 'sedan', XC40: 'suv', XC60: 'suv' },
}

/* ------------------------------------------------------------- sections */

export const nav = [
  { id: 'services', label: l('Services', 'Servicii', 'Услуги') },
  { id: 'process', label: l('How it works', 'Cum lucrăm', 'Как мы работаем') },
  { id: 'prices', label: l('Prices', 'Prețuri', 'Цены') },
  { id: 'reviews', label: l('Reviews', 'Recenzii', 'Отзывы') },
  { id: 'location', label: l('Location', 'Locație', 'Адрес') },
]

export const hero = {
  title: l('Know the price before we lift a wrench', 'Afli prețul înainte să ridicăm o cheie', 'Цена известна до начала работ'),
  text: l(
    'Repair and detailing in Valmere, booked in two minutes, with a 24-month warranty on parts and labour.',
    'Reparații și detailing în Valmere, programare în două minute și garanție de 24 de luni pentru piese și manoperă.',
    'Ремонт и детейлинг в Вальмере: запись за две минуты и гарантия 24 месяца на детали и работу.',
  ),
  imageAlt: l('Drilled brake disc with a yellow caliper', 'Disc de frână perforat cu etrier galben', 'Перфорированный тормозной диск с жёлтым суппортом'),
}

export const trust = {
  title: l('TORQUE in numbers', 'TORQUE în cifre', 'TORQUE в цифрах'),
  demoNote: l('Demo numbers', 'Cifre demo', 'Демо-цифры'),
  items: [
    { value: 12, decimals: 0, suffix: '', label: l('years in business', 'ani de activitate', 'лет работы') },
    { value: 8400, decimals: 0, suffix: '+', label: l('cars serviced', 'mașini reparate', 'машин обслужено') },
    { value: 4.9, decimals: 1, suffix: '', label: l('rating out of 5', 'nota din 5', 'оценка из 5') },
    { value: 24, decimals: 0, suffix: '', label: l('months of warranty', 'luni de garanție', 'месяца гарантии') },
  ],
}

export const process = {
  title: l('From booking to keys in four steps', 'De la programare la chei, în patru pași', 'От записи до ключей за четыре шага'),
  text: l('You approve every cost before we start. If the job changes, we call first.', 'Aprobi fiecare cost înainte să începem. Dacă apare ceva, sunăm întâi.', 'Вы согласуете все расходы до начала. Если что-то меняется, сначала звоним.'),
  steps: [
    { title: l('Book a time', 'Alegi ora', 'Выбираете время'), text: l('Pick the service, your car and a free slot. You see an estimate straight away.', 'Alegi serviciul, mașina și un interval liber. Vezi estimarea pe loc.', 'Услуга, машина и свободное окно. Оценка стоимости видна сразу.') },
    { title: l('We inspect the car', 'Verificăm mașina', 'Осматриваем машину'), text: l('A technician checks it on the lift and sends you photos of anything worn.', 'Tehnicianul o verifică pe elevator și îți trimite poze cu piesele uzate.', 'Мастер проверяет её на подъёмнике и присылает фото изношенных деталей.') },
    { title: l('You approve the price', 'Aprobi prețul', 'Согласуете цену'), text: l('You get a fixed written quote. Nothing is replaced until you say yes.', 'Primești o ofertă scrisă, fixă. Nu înlocuim nimic fără acordul tău.', 'Получаете точную смету. Ничего не меняем без вашего согласия.') },
    { title: l('You drive away', 'Pleci la drum', 'Забираете машину'), text: l('Road-tested, washed and covered for 24 months. Old parts are yours to see.', 'Testată, spălată și cu garanție 24 de luni. Îți arătăm piesele vechi.', 'Проверена в поездке, вымыта, с гарантией 24 месяца. Старые детали покажем.') },
  ],
}

export const beforeAfter = {
  title: l('Drag to see a detailing day', 'Trage și vezi o zi de detailing', 'Сдвиньте и увидите день детейлинга'),
  text: l('Baked-on brake dust, road film and dull rubber, gone in one appointment.', 'Praf de frână, peliculă de drum și cauciuc mat, dispărute într-o singură vizită.', 'Въевшаяся тормозная пыль, дорожный налёт и тусклая резина исчезают за один визит.'),
  before: l('Before', 'Înainte', 'До'),
  after: l('After', 'După', 'После'),
  beforeImage: 'wheel-before',
  afterImage: 'wheel-after',
  beforeAlt: l('Wheel covered in brake dust and dried mud', 'Roată acoperită de praf de frână și noroi', 'Колесо в тормозной пыли и засохшей грязи'),
  afterAlt: l('The same wheel, clean and polished', 'Aceeași roată, curată și lustruită', 'То же колесо, чистое и отполированное'),
  slider: l('Compare before and after', 'Compară înainte și după', 'Сравнить до и после'),
  demoNote: l('Demo images', 'Imagini demo', 'Демо-изображения'),
  cta: l('Book detailing', 'Programează detailing', 'Записаться на детейлинг'),
}

export const calculator = {
  title: l('Work out your price', 'Calculează prețul', 'Рассчитайте стоимость'),
  text: l('Choose your car and what it needs. These are the same prices the front desk uses.', 'Alege mașina și ce are nevoie. Sunt aceleași prețuri ca la recepție.', 'Выберите машину и работы. Это те же цены, что и на стойке.'),
  carClass: l('Car class', 'Clasa mașinii', 'Класс автомобиля'),
  services: l('Services', 'Servicii', 'Услуги'),
  total: l('Estimated total', 'Total estimat', 'Предварительная сумма'),
  time: l('Time in the workshop', 'Timp în service', 'Время в сервисе'),
  empty: l('Pick at least one service to see a total.', 'Alege cel puțin un serviciu ca să vezi totalul.', 'Выберите хотя бы одну услугу, чтобы увидеть сумму.'),
  cta: l('Book with this estimate', 'Programează cu această estimare', 'Записаться с этой оценкой'),
  note: l('VAT included. The final quote follows the inspection.', 'TVA inclus. Oferta finală vine după verificare.', 'НДС включён. Точная смета после осмотра.'),
  carried: l('Estimate added to your booking', 'Estimarea a fost adăugată la programare', 'Оценка добавлена в запись'),
}

export const booking = {
  title: l('Book your service', 'Programează-te', 'Запишитесь на сервис'),
  text: l('Two minutes, no account, no payment now.', 'Două minute, fără cont, fără plată acum.', 'Две минуты, без регистрации и предоплаты.'),
  demoNote: l('Demo booking: nothing is sent or stored.', 'Programare demo: nu se trimite și nu se salvează nimic.', 'Демо-запись: данные не отправляются и не сохраняются.'),
  steps: [l('Service', 'Serviciu', 'Услуга'), l('Car', 'Mașină', 'Авто'), l('Time', 'Oră', 'Время'), l('Contact', 'Contact', 'Контакты'), l('Confirmed', 'Confirmat', 'Готово')],
  progress: l('Step {n} of {total}', 'Pasul {n} din {total}', 'Шаг {n} из {total}'),
  headings: [
    l('What does your car need?', 'De ce are nevoie mașina?', 'Что нужно вашей машине?'),
    l('Which car is it?', 'Ce mașină ai?', 'Какая у вас машина?'),
    l('When can you drop it off?', 'Când o poți aduce?', 'Когда сможете приехать?'),
    l('How do we reach you?', 'Cum te contactăm?', 'Как с вами связаться?'),
    l('You’re booked in', 'Programarea e făcută', 'Вы записаны'),
  ],
  next: l('Continue', 'Continuă', 'Далее'),
  back: l('Back', 'Înapoi', 'Назад'),
  confirm: l('Confirm booking', 'Confirmă programarea', 'Подтвердить запись'),
  sending: l('Confirming', 'Se confirmă', 'Подтверждаем'),
  make: l('Make', 'Marca', 'Марка'),
  model: l('Model', 'Modelul', 'Модель'),
  choose: l('Choose', 'Alege', 'Выберите'),
  otherMake: l('Another make', 'Altă marcă', 'Другая марка'),
  otherModel: l('Another model', 'Alt model', 'Другая модель'),
  carName: l('Make and model', 'Marca și modelul', 'Марка и модель'),
  carClass: l('Car class', 'Clasa mașinii', 'Класс автомобиля'),
  classNote: l('Priced as: {name}', 'Preț pentru: {name}', 'Цена для класса: {name}'),
  pickDate: l('Pick a day', 'Alege ziua', 'Выберите день'),
  pickTime: l('Free times on {date}', 'Ore libere, {date}', 'Свободное время, {date}'),
  pickDateFirst: l('Choose a day to see free drop-off times.', 'Alege o zi ca să vezi orele libere.', 'Выберите день, чтобы увидеть свободное время.'),
  noSlots: l('No slot long enough is left on this day. Try the next one.', 'Nu mai e niciun interval suficient în această zi. Încearcă următoarea.', 'В этот день нет подходящего окна. Попробуйте следующий.'),
  overnight: l('This much work needs an overnight stay. Drop the car off in the morning, collect it the next working day.', 'Lucrarea cere o noapte la noi. Aduci mașina dimineața și o iei în următoarea zi lucrătoare.', 'Работа займёт больше дня. Привезите машину утром и заберите на следующий рабочий день.'),
  prevMonth: l('Previous month', 'Luna anterioară', 'Предыдущий месяц'),
  nextMonth: l('Next month', 'Luna următoare', 'Следующий месяц'),
  unavailable: l('unavailable', 'indisponibil', 'недоступно'),
  loadingSlots: l('Loading free times', 'Se încarcă orele libere', 'Загружаем свободное время'),
  name: l('Full name', 'Nume complet', 'Имя и фамилия'),
  phone: l('Phone', 'Telefon', 'Телефон'),
  email: l('Email', 'Email', 'Эл. почта'),
  notes: l('Anything we should know? (optional)', 'Ceva ce ar trebui să știm? (opțional)', 'Что нам стоит знать? (необязательно)'),
  summary: l('Your booking', 'Programarea ta', 'Ваша запись'),
  summaryEmpty: l('Your choices will appear here.', 'Alegerile tale vor apărea aici.', 'Здесь появится ваш выбор.'),
  estimate: l('Estimate', 'Estimare', 'Оценка'),
  duration: l('Duration', 'Durată', 'Длительность'),
  dropOff: l('Drop-off', 'Predare', 'Приём'),
  ready: l('Ready by', 'Gata la', 'Готово к'),
  car: l('Car', 'Mașina', 'Машина'),
  reference: l('Reference', 'Referință', 'Номер'),
  confirmedText: l('Thanks, {name}. In the live version you would now get a confirmation by email.', 'Mulțumim, {name}. În versiunea reală ai primi acum confirmarea pe email.', 'Спасибо, {name}. В рабочей версии вам пришло бы подтверждение на почту.'),
  addToCalendar: l('Add to calendar', 'Adaugă în calendar', 'Добавить в календарь'),
  calendarAdded: l('Calendar file downloaded', 'Fișierul de calendar a fost descărcat', 'Файл календаря скачан'),
  calendarTitle: l('Car service at TORQUE (demo)', 'Service auto la TORQUE (demo)', 'Автосервис TORQUE (демо)'),
  again: l('Make another booking', 'Fă altă programare', 'Новая запись'),
  confirmedToast: l('Demo booking confirmed', 'Programare demo confirmată', 'Демо-запись подтверждена'),
  errors: {
    service: l('Choose at least one service.', 'Alege cel puțin un serviciu.', 'Выберите хотя бы одну услугу.'),
    make: l('Choose the make of your car.', 'Alege marca mașinii.', 'Выберите марку машины.'),
    model: l('Choose the model.', 'Alege modelul.', 'Выберите модель.'),
    carName: l('Enter the make and model, for example Fiat Tipo.', 'Scrie marca și modelul, de exemplu Fiat Tipo.', 'Укажите марку и модель, например Fiat Tipo.'),
    date: l('Pick a day in the calendar.', 'Alege o zi din calendar.', 'Выберите день в календаре.'),
    time: l('Pick a drop-off time.', 'Alege ora de predare.', 'Выберите время приёма.'),
    name: l('Enter your name so we know who is coming.', 'Scrie-ți numele, ca să știm cine vine.', 'Укажите имя, чтобы мы знали, кого ждать.'),
    phone: l('Enter a phone number with at least 7 digits.', 'Scrie un număr de telefon cu cel puțin 7 cifre.', 'Укажите номер телефона, минимум 7 цифр.'),
    email: l('Enter an email like name@example.com.', 'Scrie un email de forma nume@example.com.', 'Укажите почту в виде name@example.com.'),
  },
}

export const reviews = {
  title: l('What drivers say', 'Ce spun șoferii', 'Что говорят водители'),
  demoNote: l('Demo reviews', 'Recenzii demo', 'Демо-отзывы'),
  rating: l('{n} out of 5', '{n} din 5', '{n} из 5'),
  previous: l('Previous review', 'Recenzia anterioară', 'Предыдущий отзыв'),
  next: l('Next review', 'Recenzia următoare', 'Следующий отзыв'),
  items: [
    { name: l('Axel Crankshaft', 'Axel Crankshaft', 'Аксель Кранкшафт'), car: 'Skoda Octavia', rating: 5, text: l('They told me the discs were fine for another year. The last place wanted to change all four.', 'Mi-au spus că discurile mai țin un an. În altă parte voiau să le schimbe pe toate patru.', 'Сказали, что диски походят ещё год. В прошлом сервисе хотели менять все четыре.') },
    { name: l('Mira Gasket', 'Mira Gasket', 'Мира Гаскет'), car: 'Toyota Yaris', rating: 5, text: l('Booked at midnight, dropped the car at eight, had it back for the school run.', 'Am rezervat la miezul nopții, am lăsat mașina la opt și am avut-o înapoi la ieșirea de la școală.', 'Записалась в полночь, в восемь отдала машину, к концу уроков уже забрала.') },
    { name: l('Otto Camber', 'Otto Camber', 'Отто Камбер'), car: 'BMW X3', rating: 4, text: l('Parts took a day longer than planned, but they called before I had to ask.', 'Piesele au întârziat o zi, dar au sunat ei înainte să întreb eu.', 'Детали пришли на день позже, но они позвонили раньше, чем я спросил.') },
    { name: l('Vera Volant', 'Vera Volant', 'Вера Волант'), car: 'Volvo V60', rating: 5, text: l('The final bill matched the estimate to the euro. I kept both papers, I was that surprised.', 'Factura a fost exact cât estimarea. Am păstrat ambele hârtii, atât de surprinsă am fost.', 'Счёт совпал с оценкой до евро. Я даже сохранила обе бумаги.') },
    { name: l('Tobias Dipstick', 'Tobias Dipstick', 'Тобиас Дипстик'), car: 'Volkswagen Transporter', rating: 5, text: l('Eleven years of builder’s dust, gone. My crew thought I had bought a new van.', 'Unsprezece ani de praf de șantier, dispăruți. Echipa a crezut că am dubă nouă.', 'Одиннадцать лет строительной пыли как не бывало. Бригада решила, что фургон новый.') },
  ],
}

export const faq = {
  title: l('Before you book', 'Înainte să te programezi', 'Перед записью'),
  items: [
    { q: l('Is the online estimate the final price?', 'Estimarea online este prețul final?', 'Онлайн-оценка — это окончательная цена?'), a: l('It covers the standard job for your car class. After the inspection you get a fixed written quote, and we only start once you approve it.', 'Acoperă lucrarea standard pentru clasa mașinii. După verificare primești o ofertă scrisă, fixă, și începem doar după ce o aprobi.', 'Она покрывает стандартную работу для вашего класса. После осмотра вы получите точную смету, и начнём мы только с вашего согласия.') },
    { q: l('Will this affect my manufacturer warranty?', 'Îmi afectează garanția de la producător?', 'Повлияет ли это на заводскую гарантию?'), a: l('Servicing outside the dealer network is allowed as long as the manufacturer’s schedule and specifications are followed. We follow them and record the work.', 'Poți face service în afara rețelei dealerului dacă se respectă planul și specificațiile producătorului. Le respectăm și notăm lucrările.', 'Обслуживаться вне дилерской сети можно, если соблюдены регламент и допуски производителя. Мы их соблюдаем и фиксируем работы.') },
    { q: l('Can I bring my own parts?', 'Pot veni cu piesele mele?', 'Можно приехать со своими деталями?'), a: l('Yes. We fit them if they match your car. Our 24-month warranty then covers the labour, not the part.', 'Da. Le montăm dacă se potrivesc. Garanția noastră de 24 de luni acoperă atunci manopera, nu piesa.', 'Да, установим, если они подходят. Тогда наша гарантия 24 месяца распространяется на работу, но не на деталь.') },
    { q: l('What if I need to cancel?', 'Ce fac dacă trebuie să anulez?', 'Что, если нужно отменить запись?'), a: l('Call or message us up to the evening before. There is no fee.', 'Sună sau scrie-ne până în seara dinainte. Nu există nicio taxă.', 'Позвоните или напишите до вечера накануне. Это бесплатно.') },
    { q: l('Do you service electric and hybrid cars?', 'Lucrați și la mașini electrice sau hibride?', 'Обслуживаете электромобили и гибриды?'), a: l('Yes: brakes, suspension, tyres and detailing. We don’t repair high-voltage batteries and will point you to a specialist.', 'Da: frâne, suspensie, anvelope și detailing. Nu reparăm baterii de înaltă tensiune, dar te îndrumăm către un specialist.', 'Да: тормоза, подвеска, шины и детейлинг. Высоковольтные батареи не ремонтируем, но подскажем специалиста.') },
  ],
}

export const location = {
  title: l('Find the workshop', 'Unde ne găsești', 'Как нас найти'),
  open: l('Open now, until {time}', 'Deschis acum, până la {time}', 'Открыто до {time}'),
  closedToday: l('Closed now, opens today at {time}', 'Închis acum, deschidem azi la {time}', 'Закрыто, откроемся сегодня в {time}'),
  closed: l('Closed now, opens {day} at {time}', 'Închis acum, deschidem {day} la {time}', 'Закрыто, откроемся: {day}, {time}'),
  closedDay: l('Closed', 'Închis', 'Закрыто'),
  hours: l('Opening hours', 'Program', 'Часы работы'),
  checking: l('Checking opening hours', 'Verificăm programul', 'Проверяем часы работы'),
  map: l('Map of the area around the workshop (placeholder)', 'Harta zonei din jurul service-ului (exemplu)', 'Карта района вокруг сервиса (заглушка)'),
  mapNote: l('Demo map. A live map goes here.', 'Hartă demo. Aici vine harta reală.', 'Демо-карта. Здесь будет настоящая.'),
}

export const common = {
  demo: l('Demo', 'Demo', 'Демо'),
  book: l('Book a service', 'Programează-te', 'Записаться'),
  bookShort: l('Book', 'Rezervă', 'Запись'),
  call: l('Call now', 'Sună acum', 'Позвонить'),
  callShort: l('Call', 'Sună', 'Звонок'),
  whatsapp: 'WhatsApp',
  from: l('from {price}', 'de la {price}', 'от {price}'),
  hour: l('h', 'h', 'ч'),
  minute: l('min', 'min', 'мин'),
  details: l('Details', 'Detalii', 'Подробнее'),
  included: l('What’s included', 'Ce include', 'Что входит'),
  close: l('Close', 'Închide', 'Закрыть'),
  menu: l('Menu', 'Meniu', 'Меню'),
  language: l('Language', 'Limba', 'Язык'),
  skip: l('Skip to content', 'Sari la conținut', 'К содержанию'),
  mainNav: l('Main', 'Principal', 'Главная навигация'),
  quickActions: l('Quick actions', 'Acțiuni rapide', 'Быстрые действия'),
  notifications: l('Notifications', 'Notificări', 'Уведомления'),
  demoContact: l('Demo: on a live site this opens {channel}.', 'Demo: pe site-ul real se deschide {channel}.', 'Демо: на рабочем сайте откроется {channel}.'),
  phoneApp: l('the phone app', 'aplicația de telefon', 'приложение телефона'),
  emailApp: l('an email', 'un email', 'письмо'),
  allServices: l('Every service, with a price', 'Fiecare serviciu, cu preț', 'Все услуги с ценами'),
  allServicesText: l('Prices start at the smallest car class. Open a service to see what it covers.', 'Prețurile pornesc de la cea mai mică clasă. Deschide un serviciu ca să vezi ce include.', 'Цены указаны для самого компактного класса. Откройте услугу, чтобы увидеть состав.'),
  addToBooking: l('Book this service', 'Programează serviciul', 'Записаться на услугу'),
  missingTitle: l('This page took a wrong turn', 'Pagina asta a greșit drumul', 'Эта страница свернула не туда'),
  missingText: l('The address may be mistyped, or the page has moved.', 'Adresa poate fi scrisă greșit sau pagina a fost mutată.', 'Возможно, адрес введён с ошибкой или страница перемещена.'),
  backHome: l('Back to the home page', 'Înapoi la pagina principală', 'На главную'),
}

export const footer = {
  line: l('Next free slot is a few taps away.', 'Următorul interval liber e la câteva atingeri.', 'Ближайшее окно в паре касаний.'),
  contact: l('Contact', 'Contact', 'Контакты'),
  legal: l('Legal', 'Legal', 'Документы'),
  privacy: l('Privacy', 'Confidențialitate', 'Конфиденциальность'),
  terms: l('Terms', 'Termeni', 'Условия'),
  note: l('TORQUE is a fictional business. This site is a design demo.', 'TORQUE este o firmă fictivă. Site-ul este un demo de design.', 'TORQUE — вымышленная компания. Сайт является демонстрацией.'),
}

export const tour = {
  stop: l('Stop tour', 'Oprește turul', 'Остановить'),
  hero: l('A clear offer, one main action', 'O ofertă clară, o singură acțiune principală', 'Ясное предложение и одно главное действие'),
  calculator: l('Visitors price the job themselves', 'Vizitatorii își calculează singuri prețul', 'Посетитель сам считает стоимость'),
  service: l('The estimate carries into the booking', 'Estimarea trece direct în programare', 'Оценка переходит в запись'),
  car: l('The car model sets the right price', 'Modelul mașinii stabilește prețul corect', 'Модель определяет верную цену'),
  time: l('Only slots long enough for the job', 'Doar intervale suficiente pentru lucrare', 'Только окна, где хватит времени'),
  contact: l('Four fields, checked as you go', 'Patru câmpuri, verificate pe loc', 'Четыре поля с проверкой'),
  done: l('A visitor became an appointment', 'Vizitatorul a devenit programare', 'Посетитель стал клиентом'),
}

export const seo = {
  home: {
    title: l('TORQUE | Car repair and detailing in Valmere', 'TORQUE | Service auto și detailing în Valmere', 'TORQUE | Автосервис и детейлинг в Вальмере'),
    description: l('Diagnostics, brakes, suspension, tyres and detailing with clear prices. Get an estimate and book a free slot online in two minutes.', 'Diagnoză, frâne, suspensie, anvelope și detailing cu prețuri clare. Calculează estimarea și programează-te online în două minute.', 'Диагностика, тормоза, подвеска, шины и детейлинг с понятными ценами. Рассчитайте стоимость и запишитесь онлайн за две минуты.'),
  },
  privacy: {
    title: l('Privacy | TORQUE', 'Confidențialitate | TORQUE', 'Конфиденциальность | TORQUE'),
    description: l('How the TORQUE demo site treats your data: nothing you enter leaves your browser.', 'Cum tratează site-ul demo TORQUE datele tale: nimic nu părăsește browserul.', 'Как демо-сайт TORQUE обращается с данными: они не покидают ваш браузер.'),
  },
  missing: {
    title: l('Page not found | TORQUE', 'Pagină inexistentă | TORQUE', 'Страница не найдена | TORQUE'),
    description: l('This page does not exist.', 'Această pagină nu există.', 'Такой страницы нет.'),
  },
  terms: {
    title: l('Terms | TORQUE', 'Termeni | TORQUE', 'Условия | TORQUE'),
    description: l('Terms for using the TORQUE demo site, its prices and its booking form.', 'Termenii de utilizare a site-ului demo TORQUE, a prețurilor și a formularului.', 'Условия использования демо-сайта TORQUE, цен и формы записи.'),
  },
}

export const legal = {
  privacy: [
    { title: l('What you enter stays with you', 'Ce scrii rămâne la tine', 'Введённые данные остаются у вас'), text: l('This is a demonstration site. The booking form runs in your browser. Your name, phone, email and car are not sent anywhere and disappear when you close the page.', 'Acesta este un site demonstrativ. Formularul rulează în browserul tău. Numele, telefonul, emailul și mașina nu se trimit nicăieri și dispar când închizi pagina.', 'Это демонстрационный сайт. Форма работает в вашем браузере. Имя, телефон, почта и данные машины никуда не отправляются и исчезают при закрытии страницы.') },
    { title: l('No cookies, no tracking', 'Fără cookie-uri, fără urmărire', 'Без cookie и слежки'), text: l('We set no cookies and load no analytics or advertising scripts. Fonts and images come from this site.', 'Nu folosim cookie-uri și nu încărcăm scripturi de analiză sau publicitate. Fonturile și imaginile vin de pe acest site.', 'Мы не используем cookie, аналитику и рекламу. Шрифты и изображения загружаются с этого сайта.') },
    { title: l('Hosting', 'Găzduire', 'Хостинг'), text: l('The pages are served by GitHub Pages, which may log technical data such as IP addresses for security.', 'Paginile sunt servite de GitHub Pages, care poate înregistra date tehnice, precum adresa IP, din motive de securitate.', 'Страницы размещены на GitHub Pages, который может записывать технические данные, например IP-адрес, в целях безопасности.') },
    { title: l('On a live site', 'Pe un site real', 'На рабочем сайте'), text: l('A real workshop would replace this page with its own policy, reviewed for the country it operates in.', 'Un service real ar înlocui pagina cu propria politică, verificată pentru țara în care activează.', 'Реальный сервис заменит эту страницу собственной политикой, проверенной для своей страны.') },
  ],
  terms: [
    { title: l('A fictional workshop', 'Un service fictiv', 'Вымышленный сервис'), text: l('TORQUE does not exist. The address, phone number, reviews and figures are placeholders made for this demo.', 'TORQUE nu există. Adresa, telefonul, recenziile și cifrele sunt exemple create pentru acest demo.', 'TORQUE не существует. Адрес, телефон, отзывы и цифры придуманы для демонстрации.') },
    { title: l('Bookings', 'Programări', 'Записи'), text: l('A confirmed booking on this site is a simulation. No slot is reserved and no service will be carried out.', 'O programare confirmată aici este o simulare. Nu se rezervă niciun interval și nu se efectuează nicio lucrare.', 'Подтверждённая здесь запись — имитация. Время не резервируется, работы не выполняются.') },
    { title: l('Prices', 'Prețuri', 'Цены'), text: l('Prices show how the calculator works. They are not an offer.', 'Prețurile arată cum funcționează calculatorul. Nu reprezintă o ofertă.', 'Цены показывают работу калькулятора и не являются офертой.') },
  ],
}
