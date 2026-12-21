/*
 * Porch Pickup Laundry: site languages (English and Spanish).
 *
 * BUILT FILE: js/i18n.js is written by scripts/build-facts.mjs from templates/i18n.js, with the prices,
 * minimums and Linen Concierge share filled in from the app's settings (the double-brace tokens in the template). Edit the
 * template, then run "node scripts/build-facts.mjs".
 *
 * All visible text lives in the DICTIONARIES below, one dictionary per language, keyed by string id.
 * index.html keeps the English text in the page (so it works without JavaScript and for search engines)
 * and marks each piece of text with:
 *   data-i18n="key"              replaces the element's text
 *   data-i18n-html="key"         replaces the element's HTML (only for text that contains a link)
 *   data-i18n-placeholder="key"  replaces the placeholder
 *   data-i18n-attr="attr:key;attr2:key2"  replaces other attributes (alt, aria-label, content)
 *
 * To add a language: add one dictionary below (copy "es", translate every value, set "_name" to the
 * language's own name). The switch in the nav bar picks it up by itself; index.html does not change.
 * Run "node scripts/check-i18n.mjs" afterwards: it checks every key exists in every dictionary.
 *
 * The visitor's choice is saved in localStorage ("pplc_lang"). On a first visit the browser's language
 * decides (Spanish for "es", "es-MX", "es-US", ...), otherwise English.
 * Links to the app (https://app.porchpickuplaundry.com) get "?lang=xx" so the app opens in the same
 * language, and a form field named "language", if the page has one, carries the code.
 *
 * Channel tracking (app LAUNCH_PLAN.md section 13 B): a visit that arrives with ?src=tag (for example
 * ?src=nextdoor) keeps the tag for the visit in sessionStorage ("pplc_src"); a new ?src replaces it. Links to
 * the app get "&src=tag" too, and the page's forms send it as the field "src", so the app stores it on waitlist
 * sign-ups, applications and orders. The tag is cleaned the same way as in the app (src/lib/channel.ts):
 * lowercase letters, digits and hyphens, 30 characters at most. Only the tag ever goes in a URL.
 */
(function () {
  'use strict';

  var DICTIONARIES = {
    en: {
      _name: 'English',

      'meta.title': 'Laundry Pickup and Delivery in Las Vegas | Porch Pickup Laundry',
      'meta.description': 'Wash, dry and fold with free pickup and delivery in Las Vegas, Henderson, Summerlin and North Las Vegas. $17.99 a bag, usually back in 24 hours.',

      'nav.aria': 'Primary',
      'nav.homeAria': 'Porch Pickup Laundry Co. home',
      'nav.menuToggle': 'Toggle menu',
      'nav.langSwitch': 'Language',
      'nav.how': 'How It Works',
      'nav.pricing': 'Pricing',
      'nav.why': 'Why Us',
      'nav.commercial': 'Businesses',
      'nav.faq': 'FAQ',
      'nav.runner': 'Become a Linen Concierge',
      'nav.schedule': 'Schedule Pickup',

      'cta.schedule': 'Schedule a Pickup',

      'topbar.lead': 'Earn from home.',
      'topbar.link': 'Become a Linen Concierge \u2192',
      'topbar.myOrder': 'My order',

      'hero.logoAlt': 'Porch Pickup Laundry Co. logo, a navy front door with a laundry basket and plant on the porch',
      'hero.eyebrow': 'Fragrance-Free Wash & Fold',
      'hero.title': 'Laundry pickup and delivery in Las Vegas, washed, dried and folded, usually back in 24 hours',
      'hero.sub': 'We pick up your laundry from your porch, wash it with fragrance-free detergent, dry and fold it, and bring it back, usually within 24 hours. $17.99 per bag with a 2-bag minimum ($35.98). Pickup and delivery are free in Las Vegas, Henderson, Summerlin and North Las Vegas.',
      'hero.viewPricing': 'View Pricing',
      'hero.stat1Num': '24hr',
      'hero.stat1Label': 'Standard turnaround on most orders',
      'hero.stat2Num': 'Free',
      'hero.stat2Label': 'Pickup & delivery on every order',
      'hero.stat3Num': 'Pure',
      'hero.stat3Label': 'Fragrance-free detergent only, no dryer sheets',

      'how.title': 'How laundry pickup works',
      'how.sub': 'From porch to clean and folded, the process is built to be effortless.',
      'how.s1Title': 'Schedule Online',
      'how.s1Text': 'Pick your day and pickup window in under a minute.',
      'how.s2Title': 'We Pick Up',
      'how.s2Text': 'Leave bags on your porch. We collect at your scheduled time.',
      'how.s3Title': 'We Wash & Fold',
      'how.s3Text': 'Fragrance-free detergent, sorted, dried, and neatly folded.',
      'how.s4Title': 'Delivered Back',
      'how.s4Text': 'Returned to your door, usually within 24 hours.',

      'pricing.title': 'Laundry service prices',
      'pricing.sub': 'Flat per-bag pricing with no surprise add-ons. What you see is what you pay.',
      'pricing.ribbon': 'Most Popular',
      'pricing.stdName': 'Standard Wash & Fold',
      'pricing.perBag': ' / bag',
      'pricing.stdMeta': '$35.98 minimum, 2 bag minimum',
      'pricing.std1': 'Wash, dry, and fold',
      'pricing.std2': 'Fragrance-free detergent',
      'pricing.std3': 'No dryer sheets',
      'pricing.std4': 'Free pickup and delivery',
      'pricing.std5': 'Standard 24hr turnaround',
      'pricing.rushName': 'Rush Service',
      // Rush card as it reads on the live site today
      'pricing.rushMeta': 'Same day, priority processing',
      'pricing.rush1': 'Same-day completion',
      'pricing.rush2': 'Front-of-line processing',
      'pricing.rush3': 'All Standard inclusions',
      'pricing.rush4': 'Subject to daily availability',
      // Rush card once Rush means same day (morning pickup, back by 8 PM)
      'pricing.rushMetaSameDay': 'Same day',
      'pricing.rushMorning': 'Morning pickup (8am to 12pm)',
      'pricing.rushBackBy': 'Back by 8 PM the same day',
      'pricing.rushBookBy': 'Book by 8 PM the evening before',
      'pricing.rushRunners': 'Subject to Linen Concierge availability',
      'pricing.rushMin': '2 bag Rush minimum $71.96',
      'pricing.delName': 'Pickup & Delivery',
      'pricing.free': 'FREE',
      'pricing.delMeta': 'On every order',
      'pricing.del1': 'No delivery fee',
      'pricing.del2': 'Fewer than 2 bags is billed as the 2 bag minimum',
      'pricing.del3': 'Morning and evening windows',
      'pricing.del4': 'Contactless option available',
      'pricing.callout': 'Pickup and delivery are always free. Fewer than 2 bags is billed as the 2 bag minimum, $35.98.',
      'pricing.bagDef': 'One bag is a standard 13-gallon kitchen bag, tied closed.',
      'pricing.specTitle': 'Specialty Items',
      'pricing.spec1': 'Comforters $30 each',
      'pricing.spec2': 'Dog beds $20 each',
      'pricing.spec3': 'Large blankets $15 each',
      'pricing.specNote': 'Fixed price per item.',
      'pricing.comTitle': 'Hosts and Businesses',
      'pricing.comText': 'Short-term rental hosts and small businesses book online the same way and pay the same per-bag price.',
      'pricing.quote': 'See how it works',

      'banner.title': 'Ready for a pickup?',
      'banner.textText': 'Text us to schedule. Most pickups are confirmed within the hour during business times.',
      'banner.textEmail': 'Book online in under a minute. We email you a confirmation with a link to check your order status.',
      'banner.chipArea': 'Las Vegas Metro Area',
      'banner.chipWindows': 'Morning & Evening Windows',
      'banner.chipRecurring': 'Weekly Recurring Available',
      'banner.chipContactless': 'Contactless Pickup Option',

      'why.eyebrow': 'Why Porch Pickup',
      'why.title': 'Why Porch Pickup.',
      'why.sub': 'Premium residential laundry service, built around how Vegas families actually live.',
      'why.i1Title': 'Fragrance-Free Products',
      'why.i1Text': 'Sensitive-skin friendly detergent. No perfumes, no dryer sheets, no residue.',
      'why.i2Title': 'Reliable Turnaround',
      'why.i2Text': 'Most orders are picked up, washed, folded, and returned within 24 hours.',
      'why.i3Title': 'Neatly Folded Every Time',
      'why.i3Text': 'Consistent folds, sorted by type, ready to slide right into your drawers.',
      'why.i4Title': 'Easy Recurring Service',
      'why.i4Text': 'Set a weekly or biweekly schedule and never think about laundry again.',

      'com.title': 'Laundry for Airbnb hosts and small businesses.',
      'com.sub': 'The same wash, dry and fold service at the same per-bag price, for short-term rental hosts and for small businesses like salons, massage studios and small gyms.',
      'com.c1Title': 'Airbnb and Short-Term Rentals',
      'com.c1Text': 'Sheets and towels between guests, picked up at your door and usually back within 24 hours. Same-day Rush is available for morning pickups.',
      'com.c2Title': 'Salons, Spas and Small Gyms',
      'com.c2Text': 'Towels and linens washed with fragrance-free detergent, dried, folded and returned to your door.',
      'com.c3Title': 'Questions About Larger Orders?',
      'com.c3Text': 'Every order is priced per bag. If you have questions about larger or regular orders, email us at <a href="mailto:info@nraai.com">info@nraai.com</a>.',

      'faq.title': 'Laundry pickup questions, answered',
      'faq.subText': 'If you don\'t see your question here, just text us. We\'re happy to help.',
      'faq.subEmail': 'If you don\'t see your question here, just email us at <a href="mailto:info@nraai.com">info@nraai.com</a>. We\'re happy to help.',
      'faq.q1': 'What is the minimum order?',
      'faq.a1': 'Our minimum is 2 bags, which works out to a $35.98 minimum order ($71.96 with Rush). If you have fewer than 2 bags, the order is billed as the 2 bag minimum. One bag is a standard 13-gallon kitchen bag, tied closed.',
      'faq.q2': 'How does pickup and delivery work?',
      'faq.a2': 'You schedule a pickup window, leave your bags on the porch, and we collect them at the agreed time. Pickup and delivery are always free. Most orders are delivered back within 24 hours.',
      'faq.q7': 'How does payment work?',
      'faq.a7': 'When you book, we charge your card the 2 bag minimum, $35.98 ($71.96 with Rush), and save the card. At pickup, extra bags or specialty items are charged to the saved card. The price never goes down: fewer than 2 bags is still billed as the 2 bag minimum. We accept cards only. If the extra charge at pickup is declined, we try the card again once a day for 3 days, and new bookings are paused until the balance is paid. Outside our service area we do not charge your card; you can join our list to hear when we get there.',
      'faq.q8': 'What if I need to cancel?',
      'faq.a8': 'Cancel before a Linen Concierge accepts your order and you get a full refund. After a Linen Concierge accepts and before pickup, we refund everything except a $10 late cancel fee. Orders cannot be cancelled after pickup. If we arrive and there are no bags to pick up, we keep the $10 fee and refund the rest.',
      'faq.q3': 'What detergent do you use?',
      'faq.a3': 'We use a fragrance-free detergent across every order. No perfumes, no scents, and absolutely no dryer sheets. It\'s a friendlier choice for sensitive skin, babies, and anyone who simply prefers their clothes to smell like clothes.',
      'faq.q4': 'Do you wash delicates?',
      'faq.a4': 'Yes, with care. Anything labeled hand wash, dry clean only, or otherwise especially delicate should be separated in its own labeled bag with a note. We sort everything by color and fabric type and use the appropriate cycle.',
      'faq.q5': 'Do you handle comforters and oversized items?',
      'faq.a5': 'Absolutely. Comforters are $30 each, dog beds $20 each, and large blankets $15 each. These items are washed separately and dried thoroughly to keep them fluffy and fresh.',
      'faq.q6': 'What is your service area?',
      'faq.a6Text': 'We cover the greater Las Vegas metro, including Las Vegas, Henderson, Summerlin, and North Las Vegas. If you\'re nearby and not sure, send us your ZIP and we\'ll let you know right away.',
      'faq.a6Email': 'We cover the greater Las Vegas metro, including Las Vegas, Henderson, Summerlin, and North Las Vegas. If you\'re nearby and not sure, email your ZIP to <a href="mailto:info@nraai.com">info@nraai.com</a> and we\'ll let you know.',

      'book.title': 'Book a laundry pickup',
      'book.subText': 'Tell us a bit about your pickup and we\'ll text you back to confirm.',
      'book.subEmail': 'Tell us a bit about your pickup, then pay by card to confirm it. We email you a confirmation and a receipt.',

      'form.name': 'Name',
      'form.namePh': 'Jane Doe',
      'form.phone': 'Phone',
      'form.phonePh': 'Mobile number',
      'form.email': 'Email',
      'form.emailPh': 'jane@example.com',
      'form.street': 'Street Address',
      'form.city': 'City',
      'form.state': 'State',
      'form.stateAria': 'State, 2 letter abbreviation',
      'form.zip': 'ZIP Code',
      'form.date': 'Pickup Day/Date',
      'form.window': 'Preferred Pickup Window',
      'form.windowSelect': 'Select a window',
      'form.windowAm': 'AM (8am to 12pm)',
      'form.windowPm': 'PM (12pm to 8pm)',
      'form.bags': 'Number of Bags',
      'form.bagsSelect': 'Select bags',
      'form.bags2': '1 or 2 bags (2 bag minimum)',
      'form.bags3': '3 bags',
      'form.bags4': '4 bags',
      'form.bags5': '5 or more bags',
      'form.bagDef': 'One bag is a standard 13-gallon kitchen bag, tied closed.',
      'form.rushTitle': 'Rush service (double price)',
      'form.rushInfo': 'Same day: picked up in the morning (8am to 12pm) and back by 8 PM that day. Rush doubles the order total, subject to Linen Concierge availability.',
      'form.rushCutoff': 'Rush must be booked by 8 PM the evening before pickup.',
      'form.rushMorningOnly': 'Rush is available for morning pickups.',
      'form.details': 'Order Details',
      'form.detailsPhRecurring': 'Anything we should know? Delicates, oversized items, recurring schedule, special instructions, etc.',
      'form.detailsPh': 'Anything we should know? Delicates, oversized items, special instructions, etc.',
      'form.submit': 'Continue to payment',
      'form.payNote': 'Your card is charged $35.98 now ($71.96 with Rush). Extra bags or specialty items are charged to the same card at pickup.',
      'form.sending': 'Sending...',
      'form.redirecting': 'Opening payment...',
      'form.successText': 'Thanks, we got your request. We\'ll text you shortly to confirm your pickup.',
      'form.successEmail': 'Thanks, we got your request. We\'ll email you shortly to confirm your pickup.',
      'form.checkStatus': 'Check status',
      'form.errorText': 'Something went wrong. Please try again, or text us directly.',
      'form.errorEmail': 'Something went wrong. Please try again, or email us at <a href="mailto:info@nraai.com">info@nraai.com</a>.',
      'form.errPhone': 'Please enter a valid 10-digit phone number.',
      'form.errGeneric': 'Something went wrong. Please try again.',
      'form.errNetworkText': 'Network error. Please try again or text us directly.',
      'form.errNetworkEmail': 'Network error. Please try again or email us at info@nraai.com.',
      'area.title': 'We don\'t serve your area yet',
      'area.submit': 'Tell me when you expand',
      'area.thanks': 'You\'re on the list. We\'ll email you as soon as pickups start in your area. Thank you for your interest in Porch Pickup Laundry.',
      'launch.title': 'We\'re launching in your area soon.',
      'launch.body': 'Porch Pickup Laundry isn\'t picking up at your address just yet. Leave your name, email and ZIP code and we\'ll email you the day we open near you. No payment is taken today.',
      'launch.submit': 'Join the waitlist',
      'launch.thanks': 'You\'re on the list. We\'ll email you as soon as pickups start in your area. Thank you for your interest in Porch Pickup Laundry.',
      'launch.errZip': 'Please enter a 5 digit ZIP code.',
      'area.errEmail': 'Please enter a valid email address.',

      'runner.title': 'Earn money washing laundry from home.',
      'runner.text1': 'Pick up laundry near you, wash and fold it with your own washer and dryer, and bring it back. You keep 90 percent of each order, paid straight to your bank account.',
      'runner.tips': '<strong>Keep 100% of your tips.</strong> Every dollar a customer tips goes straight to your bank account.',
      'runner.text2': 'You need a car, car insurance, a washer and dryer, and a phone.',

      'nav.area': 'Service Area',
      'rush.eyebrow': 'Same-day Rush',
      'rush.title': 'Same-day Rush laundry',
      'rush.sub': 'Picked up in the morning, back by 8 PM the same day.',
      'rush.p1': 'Need it back the same day? Book Rush by 8 PM the evening before, leave your bags out for a morning pickup between 8 AM and 12 PM, and your laundry comes back washed, dried and folded by 8 PM that day.',
      'rush.p2': 'Rush is $35.98 per bag, with a 2-bag minimum of $71.96. It depends on a Linen Concierge being available that day.',
      'rush.more': 'More about same-day laundry',
      'area2.eyebrow': 'Service Area',
      'area2.title': 'Laundry pickup across the Las Vegas valley',
      'area2.sub': 'Free pickup and delivery in Las Vegas, Henderson, Summerlin and North Las Vegas, with morning (8 AM to 12 PM) and afternoon (12 PM to 8 PM) pickup windows.',
      'area2.zipLink': 'See every ZIP code we serve',
      'area2.zipLinkHref': '/las-vegas-laundry-pickup-and-delivery/',
      'com.c1Link': 'Laundry for rental hosts',
      'com.c2Link': 'Laundry for small businesses',
      'runner.more': 'How it works for Linen Concierges',
      'runner.moreHref': '/get-paid-to-do-laundry-from-home-las-vegas/',
      // Area cards and footer links (written by scripts/build-facts.mjs).
      'gen.area.lasVegas.name': 'Las Vegas',
      'gen.area.lasVegas.text': 'Apartments, condos and homes across the city and the communities around it, including Spring Valley, Enterprise, Paradise and Centennial Hills.',
      'gen.area.lasVegas.href': '/laundry-pickup-las-vegas-nv/',
      'gen.area.henderson.name': 'Henderson',
      'gen.area.henderson.text': 'Green Valley, Anthem and the rest of Henderson.',
      'gen.area.henderson.href': '/laundry-pickup-henderson-nv/',
      'gen.area.summerlin.name': 'Summerlin',
      'gen.area.summerlin.text': 'Summerlin and Summerlin South on the west side of the valley.',
      'gen.area.summerlin.href': '/laundry-pickup-summerlin/',
      'gen.area.northLasVegas.name': 'North Las Vegas',
      'gen.area.northLasVegas.text': 'North Las Vegas, including Aliante.',
      'gen.area.northLasVegas.href': '/laundry-pickup-north-las-vegas-nv/',
      'gen.col.areas': 'Service Areas',
      'gen.col.services': 'Services',
      'gen.col.guides': 'Guides',
      'gen.svc.washFold.text': 'Wash and fold',
      'gen.svc.washFold.href': '/wash-and-fold-las-vegas/',
      'gen.svc.sameDay.text': 'Same-day Rush laundry',
      'gen.svc.sameDay.href': '/same-day-laundry-las-vegas/',
      'gen.svc.comforter.text': 'Comforters and bedding',
      'gen.svc.comforter.href': '/comforter-cleaning-las-vegas/',
      'gen.svc.airbnb.text': 'Airbnb and rental hosts',
      'gen.svc.airbnb.href': '/airbnb-laundry-service-las-vegas/',
      'gen.svc.business.text': 'Small businesses',
      'gen.svc.business.href': '/laundry-service-for-small-businesses-las-vegas/',
      'gen.svc.concierge.text': 'Become a Linen Concierge',
      'gen.svc.concierge.href': '/get-paid-to-do-laundry-from-home-las-vegas/',
      'gen.guides.all': 'All guides',
      'gen.guide.1.text': 'How much does laundry pickup and delivery cost in Las Vegas?',
      'gen.guide.2.text': 'Wash and fold or dry cleaning: which do you need?',
      'gen.guide.3.text': 'How do you get laundry ready for pickup?',
      'gen.guide.4.text': 'What helps laundry in Las Vegas hard water?',
      'gen.guide.5.text': 'How do Airbnb hosts in Las Vegas handle laundry between guests?',
      'gen.guide.6.text': 'How can you earn from home doing laundry in Las Vegas?',
      'footer.tag': 'Fragrance-free wash and fold for Las Vegas homes and businesses.',
      'footer.explore': 'Explore',
      'footer.contact': 'Contact',
      'footer.serviceDetails': 'Service details',
      'footer.serviceDetailsHref': '/las-vegas-laundry-pickup-and-delivery/',
      'footer.copyright': '\u00a9 2025 Porch Pickup Laundry Co. Las Vegas, NV. Established 2024.'
    },

    es: {
      _name: 'Espa\u00f1ol',

      'meta.title': 'Lavander\u00eda a domicilio en Las Vegas | Porch Pickup Laundry',
      'meta.description': 'Lavado, secado y doblado con recogida y entrega gratis en Las Vegas, Henderson, Summerlin y North Las Vegas. $17.99 por bolsa, en unas 24 horas.',

      'nav.aria': 'Principal',
      'nav.homeAria': 'Porch Pickup Laundry Co., inicio',
      'nav.menuToggle': 'Abrir o cerrar el men\u00fa',
      'nav.langSwitch': 'Idioma',
      'nav.how': 'C\u00f3mo funciona',
      'nav.pricing': 'Precios',
      'nav.why': 'Por qu\u00e9 elegirnos',
      'nav.commercial': 'Negocios',
      'nav.faq': 'Preguntas',
      'nav.runner': 'H\u00e1gase Linen Concierge',
      'nav.schedule': 'Programar recogida',

      'cta.schedule': 'Programe una recogida',

      'topbar.lead': 'Gane dinero desde su casa.',
      'topbar.link': 'H\u00e1gase Linen Concierge \u2192',
      'topbar.myOrder': 'Mi pedido',

      'hero.logoAlt': 'Logotipo de Porch Pickup Laundry Co.: una puerta azul marino con una canasta de ropa y una planta en el porche',
      'hero.eyebrow': 'Lavado y doblado sin fragancia',
      'hero.title': 'Recogida y entrega de ropa en Las Vegas: lavada, secada y doblada, normalmente de regreso en 24 horas',
      'hero.sub': 'Recogemos su ropa en su porche, la lavamos con detergente sin fragancia, la secamos y la doblamos, y se la regresamos, normalmente en menos de 24 horas. $17.99 por bolsa, con un m\u00ednimo de 2 bolsas ($35.98). La recogida y la entrega son gratis en Las Vegas, Henderson, Summerlin y North Las Vegas.',
      'hero.viewPricing': 'Ver precios',
      'hero.stat1Num': '24 h',
      'hero.stat1Label': 'Tiempo de entrega normal en la mayor\u00eda de los pedidos',
      'hero.stat2Num': 'Gratis',
      'hero.stat2Label': 'Recogida y entrega en todos los pedidos',
      'hero.stat3Num': 'Sin fragancia',
      'hero.stat3Label': 'Detergente sin fragancia, sin toallitas para secadora',

      'how.title': 'C\u00f3mo funciona la recogida de ropa',
      'how.sub': 'Del porche a su ropa limpia y doblada: todo est\u00e1 pensado para que usted no tenga que preocuparse.',
      'how.s1Title': 'Programe en l\u00ednea',
      'how.s1Text': 'Elija el d\u00eda y el horario de recogida en menos de un minuto.',
      'how.s2Title': 'Pasamos por su ropa',
      'how.s2Text': 'Deje las bolsas en su porche. Pasamos por ellas a la hora programada.',
      'how.s3Title': 'Lavamos y doblamos',
      'how.s3Text': 'Detergente sin fragancia; separamos, secamos y doblamos todo con cuidado.',
      'how.s4Title': 'De vuelta en su puerta',
      'how.s4Text': 'Normalmente se la regresamos en menos de 24 horas.',

      'pricing.title': 'Precios del servicio de lavander\u00eda',
      'pricing.sub': 'Precio fijo por bolsa, sin cargos sorpresa. Lo que ve es lo que paga.',
      'pricing.ribbon': 'El m\u00e1s popular',
      'pricing.stdName': 'Lavado y doblado est\u00e1ndar',
      'pricing.perBag': ' / bolsa',
      'pricing.stdMeta': 'M\u00ednimo de $35.98, m\u00ednimo de 2 bolsas',
      'pricing.std1': 'Lavado, secado y doblado',
      'pricing.std2': 'Detergente sin fragancia',
      'pricing.std3': 'Sin toallitas para secadora',
      'pricing.std4': 'Recogida y entrega gratis',
      'pricing.std5': 'Entrega normal en 24 horas',
      'pricing.rushName': 'Servicio urgente',
      'pricing.rushMeta': 'El mismo d\u00eda, con prioridad',
      'pricing.rush1': 'Listo el mismo d\u00eda',
      'pricing.rush2': 'Su pedido pasa primero',
      'pricing.rush3': 'Todo lo que incluye el servicio est\u00e1ndar',
      'pricing.rush4': 'Sujeto a disponibilidad del d\u00eda',
      'pricing.rushMetaSameDay': 'El mismo d\u00eda',
      'pricing.rushMorning': 'Recogida en la ma\u00f1ana (8 a. m. a 12 p. m.)',
      'pricing.rushBackBy': 'De regreso antes de las 8 p. m. el mismo d\u00eda',
      'pricing.rushBookBy': 'Reserve antes de las 8 p. m. del d\u00eda anterior',
      'pricing.rushRunners': 'Sujeto a la disponibilidad de los Linen Concierges (las personas que recogen, lavan, doblan y le devuelven su ropa)',
      'pricing.rushMin': 'M\u00ednimo urgente de 2 bolsas: $71.96',
      'pricing.delName': 'Recogida y entrega',
      'pricing.free': 'GRATIS',
      'pricing.delMeta': 'En todos los pedidos',
      'pricing.del1': 'Sin cargo de entrega',
      'pricing.del2': 'Menos de 2 bolsas se cobra como el m\u00ednimo de 2 bolsas',
      'pricing.del3': 'Horarios de ma\u00f1ana y de tarde',
      'pricing.del4': 'Opci\u00f3n sin contacto disponible',
      'pricing.callout': 'La recogida y la entrega siempre son gratis. Menos de 2 bolsas se cobra como el m\u00ednimo de 2 bolsas, $35.98.',
      'pricing.bagDef': 'Una bolsa es una bolsa de cocina est\u00e1ndar de 13 galones, cerrada con un nudo.',
      'pricing.specTitle': 'Art\u00edculos especiales',
      'pricing.spec1': 'Edredones: $30 cada uno',
      'pricing.spec2': 'Camas para perro: $20 cada una',
      'pricing.spec3': 'Cobijas grandes: $15 cada una',
      'pricing.specNote': 'Precio fijo por art\u00edculo.',
      'pricing.comTitle': 'Anfitriones y negocios',
      'pricing.comText': 'Los anfitriones de rentas a corto plazo y los peque\u00f1os negocios reservan en l\u00ednea de la misma forma y pagan el mismo precio por bolsa.',
      'pricing.quote': 'Vea c\u00f3mo funciona',

      'banner.title': '\u00bfTodo listo para su recogida?',
      'banner.textText': 'Env\u00edenos un mensaje de texto para programarla. La mayor\u00eda de las recogidas se confirman en menos de una hora en horario de atenci\u00f3n.',
      'banner.textEmail': 'Reserve en l\u00ednea en menos de un minuto. Le enviamos por correo electr\u00f3nico una confirmaci\u00f3n con un enlace para ver el estado de su pedido.',
      'banner.chipArea': '\u00c1rea metropolitana de Las Vegas',
      'banner.chipWindows': 'Horarios de ma\u00f1ana y de tarde',
      'banner.chipRecurring': 'Servicio semanal recurrente disponible',
      'banner.chipContactless': 'Opci\u00f3n de recogida sin contacto',

      'why.eyebrow': 'Por qu\u00e9 Porch Pickup',
      'why.title': 'Por qu\u00e9 Porch Pickup.',
      'why.sub': 'Servicio de lavander\u00eda a domicilio de primera, pensado para la vida real de las familias de Las Vegas.',
      'why.i1Title': 'Productos sin fragancia',
      'why.i1Text': 'Detergente apto para piel sensible. Sin perfumes, sin toallitas para secadora, sin residuos.',
      'why.i2Title': 'Entrega puntual',
      'why.i2Text': 'La mayor\u00eda de los pedidos se recogen, se lavan, se doblan y se regresan en menos de 24 horas.',
      'why.i3Title': 'Bien doblada, siempre',
      'why.i3Text': 'Su ropa doblada pareja y separada por tipo de prenda, lista para guardar directo en sus cajones.',
      'why.i4Title': 'Servicio recurrente f\u00e1cil',
      'why.i4Text': 'Programe un servicio semanal o cada dos semanas y olv\u00eddese de la ropa sucia.',

      'com.title': 'Lavander\u00eda para anfitriones de Airbnb y peque\u00f1os negocios.',
      'com.sub': 'El mismo servicio de lavado, secado y doblado al mismo precio por bolsa, para anfitriones de rentas a corto plazo y para peque\u00f1os negocios como salones, estudios de masaje y gimnasios peque\u00f1os.',
      'com.c1Title': 'Airbnb y rentas a corto plazo',
      'com.c1Text': 'S\u00e1banas y toallas entre un hu\u00e9sped y otro, recogidas en su puerta y normalmente de regreso en menos de 24 horas. El servicio urgente el mismo d\u00eda est\u00e1 disponible para recogidas en la ma\u00f1ana.',
      'com.c2Title': 'Salones, spas y gimnasios peque\u00f1os',
      'com.c2Text': 'Toallas y blancos lavados con detergente sin fragancia, secados, doblados y regresados a su puerta.',
      'com.c3Title': '\u00bfPreguntas sobre pedidos m\u00e1s grandes?',
      'com.c3Text': 'Todos los pedidos se cobran por bolsa. Si tiene preguntas sobre pedidos m\u00e1s grandes o frecuentes, escr\u00edbanos a <a href="mailto:info@nraai.com">info@nraai.com</a>.',

      'faq.title': 'Preguntas sobre la recogida de ropa',
      'faq.subText': 'Si no encuentra su pregunta aqu\u00ed, env\u00edenos un mensaje de texto. Con gusto le ayudamos.',
      'faq.subEmail': 'Si no encuentra su pregunta aqu\u00ed, escr\u00edbanos a <a href="mailto:info@nraai.com">info@nraai.com</a>. Con gusto le ayudamos.',
      'faq.q1': '\u00bfCu\u00e1l es el pedido m\u00ednimo?',
      'faq.a1': 'El m\u00ednimo es de 2 bolsas, es decir, un pedido m\u00ednimo de $35.98 ($71.96 con servicio urgente). Si tiene menos de 2 bolsas, el pedido se cobra como el m\u00ednimo de 2 bolsas. Una bolsa es una bolsa de cocina est\u00e1ndar de 13 galones, cerrada con un nudo.',
      'faq.q2': '\u00bfC\u00f3mo funcionan la recogida y la entrega?',
      'faq.a2': 'Usted programa un horario de recogida, deja sus bolsas en el porche y pasamos por ellas a la hora acordada. La recogida y la entrega siempre son gratis. La mayor\u00eda de los pedidos se regresan en menos de 24 horas.',
      'faq.q7': '\u00bfC\u00f3mo funciona el pago?',
      'faq.a7': 'Al reservar, cobramos a su tarjeta el m\u00ednimo de 2 bolsas, $35.98 ($71.96 con servicio urgente), y guardamos la tarjeta. Al recoger su ropa, las bolsas adicionales o los art\u00edculos especiales se cobran a la tarjeta guardada. El precio nunca baja: menos de 2 bolsas se sigue cobrando como el m\u00ednimo de 2 bolsas. Solo aceptamos tarjeta. Si el cargo adicional al recoger su ropa es rechazado, volvemos a intentar con la tarjeta una vez al d\u00eda durante 3 d\u00edas, y no se pueden hacer nuevas reservas hasta que se pague el saldo. Fuera de nuestra zona de servicio no cobramos a su tarjeta; puede anotarse en nuestra lista para saber cu\u00e1ndo lleguemos.',
      'faq.q8': '\u00bfQu\u00e9 pasa si necesito cancelar?',
      'faq.a8': 'Si cancela antes de que un Linen Concierge acepte su pedido, le reembolsamos todo. Si cancela despu\u00e9s de que un Linen Concierge lo acepte y antes de la recogida, le reembolsamos todo menos un cargo de $10 por cancelaci\u00f3n tard\u00eda. Los pedidos no se pueden cancelar despu\u00e9s de la recogida. Si llegamos y no hay bolsas que recoger, nos quedamos con el cargo de $10 y le reembolsamos el resto.',
      'faq.q3': '\u00bfQu\u00e9 detergente usan?',
      'faq.a3': 'Usamos detergente sin fragancia en todos los pedidos. Sin perfumes, sin aromas y nada de toallitas para secadora. Es una mejor opci\u00f3n para la piel sensible, para los beb\u00e9s y para quien prefiere que su ropa huela simplemente a limpio.',
      'faq.q4': '\u00bfLavan prendas delicadas?',
      'faq.a4': 'S\u00ed, con cuidado. Todo lo que diga lavar a mano, solo lavado en seco o que sea especialmente delicado debe ir aparte, en su propia bolsa marcada y con una nota. Separamos todo por color y tipo de tela y usamos el ciclo adecuado.',
      'faq.q5': '\u00bfLavan edredones y art\u00edculos grandes?',
      'faq.a5': 'Claro que s\u00ed. Los edredones cuestan $30 cada uno, las camas para perro $20 cada una y las cobijas grandes $15 cada una. Estos art\u00edculos se lavan por separado y se secan bien para que queden esponjosos y frescos.',
      'faq.q6': '\u00bfEn qu\u00e9 zona dan servicio?',
      'faq.a6Text': 'Cubrimos el \u00e1rea metropolitana de Las Vegas, incluidos Las Vegas, Henderson, Summerlin y North Las Vegas. Si vive cerca y no est\u00e1 seguro, env\u00edenos su c\u00f3digo postal y le avisamos de inmediato.',
      'faq.a6Email': 'Cubrimos el \u00e1rea metropolitana de Las Vegas, incluidos Las Vegas, Henderson, Summerlin y North Las Vegas. Si vive cerca y no est\u00e1 seguro, env\u00ede su c\u00f3digo postal a <a href="mailto:info@nraai.com">info@nraai.com</a> y le avisamos.',

      'book.title': 'Reserve una recogida de ropa',
      'book.subText': 'Cu\u00e9ntenos un poco sobre su recogida y le enviaremos un mensaje de texto para confirmarla.',
      'book.subEmail': 'Cu\u00e9ntenos un poco sobre su recogida y despu\u00e9s pague con tarjeta para confirmarla. Le enviamos por correo electr\u00f3nico una confirmaci\u00f3n y un recibo.',

      'form.name': 'Nombre',
      'form.namePh': 'Mar\u00eda L\u00f3pez',
      'form.phone': 'Tel\u00e9fono',
      'form.phonePh': 'N\u00famero de celular',
      'form.email': 'Correo electr\u00f3nico',
      'form.emailPh': 'maria@ejemplo.com',
      'form.street': 'Direcci\u00f3n',
      'form.city': 'Ciudad',
      'form.state': 'Estado',
      'form.stateAria': 'Estado, abreviatura de 2 letras',
      'form.zip': 'C\u00f3digo postal',
      'form.date': 'D\u00eda y fecha de recogida',
      'form.window': 'Horario de recogida preferido',
      'form.windowSelect': 'Elija un horario',
      'form.windowAm': 'Ma\u00f1ana (8 a. m. a 12 p. m.)',
      'form.windowPm': 'Tarde (12 p. m. a 8 p. m.)',
      'form.bags': 'N\u00famero de bolsas',
      'form.bagsSelect': 'Elija cu\u00e1ntas bolsas',
      'form.bags2': '1 o 2 bolsas (m\u00ednimo de 2 bolsas)',
      'form.bags3': '3 bolsas',
      'form.bags4': '4 bolsas',
      'form.bags5': '5 bolsas o m\u00e1s',
      'form.bagDef': 'Una bolsa es una bolsa de cocina est\u00e1ndar de 13 galones, cerrada con un nudo.',
      'form.rushTitle': 'Servicio urgente (precio doble)',
      'form.rushInfo': 'El mismo d\u00eda: recogemos su ropa en la ma\u00f1ana (8 a. m. a 12 p. m.) y se la regresamos antes de las 8 p. m. de ese mismo d\u00eda. El servicio urgente duplica el total del pedido y est\u00e1 sujeto a la disponibilidad de los Linen Concierges.',
      'form.rushCutoff': 'El servicio urgente debe reservarse antes de las 8 p. m. del d\u00eda anterior a la recogida.',
      'form.rushMorningOnly': 'El servicio urgente solo est\u00e1 disponible para recogidas en la ma\u00f1ana.',
      'form.details': 'Detalles del pedido',
      'form.detailsPhRecurring': '\u00bfAlgo que debamos saber? Prendas delicadas, art\u00edculos grandes, servicio recurrente, instrucciones especiales, etc.',
      'form.detailsPh': '\u00bfAlgo que debamos saber? Prendas delicadas, art\u00edculos grandes, instrucciones especiales, etc.',
      'form.submit': 'Continuar al pago',
      'form.payNote': 'Se cobran $35.98 a su tarjeta ahora ($71.96 con servicio urgente). Las bolsas adicionales o los art\u00edculos especiales se cobran a la misma tarjeta al recoger su ropa.',
      'form.sending': 'Enviando...',
      'form.redirecting': 'Abriendo el pago...',
      'form.successText': 'Gracias, recibimos su solicitud. En breve le enviaremos un mensaje de texto para confirmar su recogida.',
      'form.successEmail': 'Gracias, recibimos su solicitud. En breve le enviaremos un correo electr\u00f3nico para confirmar su recogida.',
      'form.checkStatus': 'Ver estado',
      'form.errorText': 'Algo sali\u00f3 mal. Int\u00e9ntelo de nuevo o env\u00edenos un mensaje de texto.',
      'form.errorEmail': 'Algo sali\u00f3 mal. Int\u00e9ntelo de nuevo o escr\u00edbanos a <a href="mailto:info@nraai.com">info@nraai.com</a>.',
      'form.errPhone': 'Escriba un n\u00famero de tel\u00e9fono v\u00e1lido de 10 d\u00edgitos.',
      'form.errGeneric': 'Algo sali\u00f3 mal. Int\u00e9ntelo de nuevo.',
      'form.errNetworkText': 'Error de conexi\u00f3n. Int\u00e9ntelo de nuevo o env\u00edenos un mensaje de texto.',
      'form.errNetworkEmail': 'Error de conexi\u00f3n. Int\u00e9ntelo de nuevo o escr\u00edbanos a info@nraai.com.',
      'area.title': 'Todav\u00eda no damos servicio en su zona',
      'area.submit': 'Av\u00edsenme cuando lleguen',
      'area.thanks': 'Ya est\u00e1 en la lista. Le escribiremos en cuanto empecemos a recoger en su zona. Gracias por su inter\u00e9s en Porch Pickup Laundry.',
      'launch.title': 'Pronto llegaremos a su zona.',
      'launch.body': 'Porch Pickup Laundry todav\u00eda no recoge en su direcci\u00f3n. D\u00e9jenos su nombre, correo electr\u00f3nico y c\u00f3digo postal y le escribiremos el d\u00eda que abramos cerca de usted. Hoy no se cobra nada.',
      'launch.submit': 'Unirme a la lista',
      'launch.thanks': 'Ya est\u00e1 en la lista. Le escribiremos en cuanto empecemos a recoger en su zona. Gracias por su inter\u00e9s en Porch Pickup Laundry.',
      'launch.errZip': 'Escriba un c\u00f3digo postal de 5 d\u00edgitos.',
      'area.errEmail': 'Escriba un correo electr\u00f3nico v\u00e1lido.',

      'runner.title': 'Gane dinero lavando ropa desde su casa.',
      'runner.text1': 'Un Linen Concierge es la persona que recoge, lava, dobla y le devuelve la ropa a nuestros clientes. Usted recoge ropa cerca de su casa, la lava y la dobla con su propia lavadora y secadora, y la lleva de regreso. Usted se queda con el 90 por ciento de cada pedido, pagado directo a su cuenta bancaria.',
      'runner.tips': '<strong>Qu\u00e9dese con el 100% de sus propinas.</strong> Cada d\u00f3lar de propina que deja un cliente va directo a su cuenta bancaria.',
      'runner.text2': 'Necesita carro, seguro de auto, lavadora y secadora, y un tel\u00e9fono.',

      'nav.area': 'Zona de servicio',
      'rush.eyebrow': 'Servicio urgente',
      'rush.title': 'Lavander\u00eda urgente el mismo d\u00eda',
      'rush.sub': 'Recogida en la ma\u00f1ana y de regreso antes de las 8 p. m. el mismo d\u00eda.',
      'rush.p1': '\u00bfLa necesita el mismo d\u00eda? Reserve el servicio urgente antes de las 8 p. m. del d\u00eda anterior, deje sus bolsas afuera para la recogida de la ma\u00f1ana, entre las 8 a. m. y las 12 p. m., y su ropa regresa lavada, secada y doblada antes de las 8 p. m. de ese d\u00eda.',
      'rush.p2': 'El servicio urgente cuesta $35.98 por bolsa, con un m\u00ednimo de 2 bolsas ($71.96). Depende de que haya un Linen Concierge disponible ese d\u00eda.',
      'rush.more': 'M\u00e1s sobre la lavander\u00eda el mismo d\u00eda (en ingl\u00e9s)',
      'area2.eyebrow': 'Zona de servicio',
      'area2.title': 'Recogida de ropa en todo el valle de Las Vegas',
      'area2.sub': 'Recogida y entrega gratis en Las Vegas, Henderson, Summerlin y North Las Vegas, con horarios de recogida en la ma\u00f1ana (8 a. m. a 12 p. m.) y en la tarde (12 p. m. a 8 p. m.).',
      'area2.zipLink': 'Vea todos los c\u00f3digos postales donde damos servicio',
      'area2.zipLinkHref': '/es/lavanderia-con-recogida-y-entrega-en-las-vegas/',
      'com.c1Link': 'Lavander\u00eda para anfitriones (en ingl\u00e9s)',
      'com.c2Link': 'Lavander\u00eda para peque\u00f1os negocios (en ingl\u00e9s)',
      'runner.more': 'C\u00f3mo funciona para los Linen Concierges',
      'runner.moreHref': '/es/gane-dinero-lavando-ropa-desde-casa-las-vegas/',
      // Area cards and footer links (written by scripts/build-facts.mjs).
      'gen.area.lasVegas.name': 'Las Vegas',
      'gen.area.lasVegas.text': 'Apartamentos, condominios y casas en toda la ciudad y las comunidades a su alrededor, como Spring Valley, Enterprise, Paradise y Centennial Hills.',
      'gen.area.lasVegas.href': '/es/recogida-de-ropa-las-vegas-nv/',
      'gen.area.henderson.name': 'Henderson',
      'gen.area.henderson.text': 'Green Valley, Anthem y el resto de Henderson.',
      'gen.area.henderson.href': '/es/recogida-de-ropa-henderson-nv/',
      'gen.area.summerlin.name': 'Summerlin',
      'gen.area.summerlin.text': 'Summerlin y Summerlin South, en el lado oeste del valle.',
      'gen.area.summerlin.href': '/es/recogida-de-ropa-summerlin/',
      'gen.area.northLasVegas.name': 'North Las Vegas',
      'gen.area.northLasVegas.text': 'North Las Vegas, incluido Aliante.',
      'gen.area.northLasVegas.href': '/es/recogida-de-ropa-north-las-vegas-nv/',
      'gen.col.areas': 'Zonas de servicio',
      'gen.col.services': 'Servicios',
      'gen.col.guides': 'Gu\u00edas (en ingl\u00e9s)',
      'gen.svc.washFold.text': 'Lavado y doblado',
      'gen.svc.washFold.href': '/es/lavado-y-doblado-las-vegas/',
      'gen.svc.sameDay.text': 'Lavander\u00eda urgente el mismo d\u00eda (en ingl\u00e9s)',
      'gen.svc.sameDay.href': '/same-day-laundry-las-vegas/',
      'gen.svc.comforter.text': 'Edredones y ropa de cama (en ingl\u00e9s)',
      'gen.svc.comforter.href': '/comforter-cleaning-las-vegas/',
      'gen.svc.airbnb.text': 'Anfitriones de Airbnb (en ingl\u00e9s)',
      'gen.svc.airbnb.href': '/airbnb-laundry-service-las-vegas/',
      'gen.svc.business.text': 'Peque\u00f1os negocios (en ingl\u00e9s)',
      'gen.svc.business.href': '/laundry-service-for-small-businesses-las-vegas/',
      'gen.svc.concierge.text': 'H\u00e1gase Linen Concierge',
      'gen.svc.concierge.href': '/es/gane-dinero-lavando-ropa-desde-casa-las-vegas/',
      'gen.guides.all': 'Todas las gu\u00edas (en ingl\u00e9s)',
      'gen.guide.1.text': 'How much does laundry pickup and delivery cost in Las Vegas?',
      'gen.guide.2.text': 'Wash and fold or dry cleaning: which do you need?',
      'gen.guide.3.text': 'How do you get laundry ready for pickup?',
      'gen.guide.4.text': 'What helps laundry in Las Vegas hard water?',
      'gen.guide.5.text': 'How do Airbnb hosts in Las Vegas handle laundry between guests?',
      'gen.guide.6.text': 'How can you earn from home doing laundry in Las Vegas?',
      'footer.tag': 'Lavado y doblado sin fragancia para hogares y negocios de Las Vegas.',
      'footer.explore': 'Explorar',
      'footer.contact': 'Contacto',
      'footer.serviceDetails': 'Detalles del servicio',
      'footer.serviceDetailsHref': '/es/lavanderia-con-recogida-y-entrega-en-las-vegas/',
      'footer.copyright': '\u00a9 2025 Porch Pickup Laundry Co. Las Vegas, NV. Fundada en 2024.'
    }
  };

  var DEFAULT_LANG = 'en';
  var STORE_KEY = 'pplc_lang';
  var APP_ORIGIN = 'https://app.porchpickuplaundry.com';
  var current = DEFAULT_LANG;
  var SRC_KEY = 'pplc_src';

  function cleanSrc(v) {
    var s = String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
    return s || null;
  }

  // The visit's advertising tag: ?src= on this page, else the one kept earlier in this visit, else none.
  var visitSrc = (function () {
    var fromUrl = null;
    try { fromUrl = cleanSrc(new URL(window.location.href).searchParams.get('src')); } catch (e) { /* no URL support */ }
    try {
      if (fromUrl) { sessionStorage.setItem(SRC_KEY, fromUrl); return fromUrl; }
      return cleanSrc(sessionStorage.getItem(SRC_KEY));
    } catch (e) { return fromUrl; }
  })();

  function codes() { return Object.keys(DICTIONARIES); }

  function savedLang() {
    try {
      var v = localStorage.getItem(STORE_KEY);
      return v && DICTIONARIES[v] ? v : null;
    } catch (e) { return null; }
  }

  // First visit: the browser's preferred language, if we have it (e.g. "es-MX" starts with "es").
  function browserLang() {
    var prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    var first = String(prefs[0] || '').toLowerCase();
    var list = codes();
    for (var i = 0; i < list.length; i++) {
      if (first.indexOf(list[i]) === 0) return list[i];
    }
    return DEFAULT_LANG;
  }

  function t(key, lang) {
    var d = DICTIONARIES[lang || current] || DICTIONARIES[DEFAULT_LANG];
    if (Object.prototype.hasOwnProperty.call(d, key)) return d[key];
    var en = DICTIONARIES[DEFAULT_LANG];
    return Object.prototype.hasOwnProperty.call(en, key) ? en[key] : key;
  }

  // An app URL with ?lang=xx for the current language (and the visit's src tag); any other URL unchanged.
  function appUrl(href) {
    try {
      var u = new URL(href, window.location.href);
      if (u.origin !== APP_ORIGIN) return href;
      u.searchParams.set('lang', current);
      if (visitSrc && !u.searchParams.has('src')) u.searchParams.set('src', visitSrc);
      return u.toString();
    } catch (e) { return href; }
  }

  // Server messages that match an English string we have are shown in the visitor's language.
  function fromEnglish(message) {
    var en = DICTIONARIES[DEFAULT_LANG];
    for (var k in en) {
      if (k.charAt(0) !== '_' && en[k] === message) return t(k);
    }
    return message;
  }

  function each(selector, fn) {
    var list = document.querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) fn(list[i]);
  }

  function renderSwitch() {
    each('[data-lang-switch]', function (box) {
      var list = codes();
      // Add a button for any language that has a dictionary but no button yet.
      list.forEach(function (code) {
        if (box.querySelector('[data-lang="' + code + '"]')) return;
        var sep = document.createElement('span');
        sep.className = 'lang-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '|';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lang-btn';
        b.setAttribute('data-lang', code);
        b.setAttribute('lang', code);
        b.textContent = DICTIONARIES[code]._name;
        box.appendChild(sep);
        box.appendChild(b);
      });
      each('[data-lang-switch] [data-lang]', function (b) {
        if (b._pplBound) return;
        b._pplBound = true;
        b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
      });
    });
  }

  function apply(lang) {
    current = DICTIONARIES[lang] ? lang : DEFAULT_LANG;
    document.documentElement.setAttribute('lang', current);

    each('[data-i18n]', function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    each('[data-i18n-html]', function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    each('[data-i18n-placeholder]', function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    each('[data-i18n-attr]', function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':');
        if (i < 1) return;
        el.setAttribute(pair.slice(0, i).trim(), t(pair.slice(i + 1).trim()));
      });
    });

    // Links to the app open it in the same language.
    each('a[href^="' + APP_ORIGIN + '"]', function (a) { a.setAttribute('href', appUrl(a.getAttribute('href'))); });
    // A form field named "language" carries the choice to the app.
    each('input[name="language"]', function (el) { el.value = current; });

    each('[data-lang-switch] [data-lang]', function (b) {
      var on = b.getAttribute('data-lang') === current;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-active', on);
    });

    var ev;
    try { ev = new CustomEvent('ppl:langchange', { detail: { lang: current } }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('ppl:langchange', false, false, { lang: current }); }
    document.dispatchEvent(ev);
  }

  function setLang(lang) {
    if (!DICTIONARIES[lang]) return;
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* storage unavailable; still switch */ }
    apply(lang);
  }

  window.PPL_I18N = {
    dictionaries: DICTIONARIES,
    t: t,
    lang: function () { return current; },
    set: setLang,
    appUrl: appUrl,
    src: function () { return visitSrc; },
    fromEnglish: fromEnglish
  };

  // The page's own language (<html lang>): "/" is English, "/es/" is Spanish. A visitor's saved choice wins;
  // on the English page a first visit follows the browser's language (as before). The Spanish page stays
  // Spanish for a first visit, so search engines (which send English) read it in Spanish.
  function pageLang() {
    var l = String(document.documentElement.getAttribute('lang') || '').toLowerCase().slice(0, 2);
    return DICTIONARIES[l] ? l : DEFAULT_LANG;
  }

  renderSwitch();
  apply(savedLang() || (pageLang() === DEFAULT_LANG ? browserLang() : pageLang()));
})();
