(() => {
  // Mobile navigation
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', (event) => {
      if (event.target instanceof HTMLAnchorElement) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    const wideScreen = window.matchMedia('(min-width: 761px)');
    wideScreen.addEventListener('change', (event) => { if (event.matches) setOpen(false); });
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveals (content stays visible without JavaScript or with reduced motion)
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  if (revealElements.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((element) => element.classList.add('is-visible'));
    } else {
      document.documentElement.classList.add('js');
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      revealElements.forEach((element) => revealObserver.observe(element));
    }
  }

  // Highlight the navigation link for the section in view
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const navSections = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter((pair) => pair.section);
  if (navSections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navSections.forEach((pair) => pair.link.removeAttribute('aria-current'));
        const active = navSections.find((pair) => pair.section === entry.target);
        if (active) active.link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    navSections.forEach((pair) => sectionObserver.observe(pair.section));
  }

  // Gallery photo viewer
  const lightbox = document.querySelector('#gallery-lightbox');
  const galleryOpeners = Array.from(document.querySelectorAll('.gallery-open'));
  if (lightbox && galleryOpeners.length) {
    const lightboxImage = lightbox.querySelector('#lightbox-image');
    const lightboxCaption = lightbox.querySelector('#lightbox-caption');
    const photos = galleryOpeners.map((button) => {
      const image = button.querySelector('img');
      return {
        src: image?.getAttribute('src') || '',
        alt: image?.getAttribute('alt') || '',
        width: image?.getAttribute('width') || '',
        height: image?.getAttribute('height') || '',
        caption: button.closest('figure')?.querySelector('figcaption')?.textContent || '',
      };
    });
    let currentIndex = 0;
    let opener = null;
    const showPhoto = (index) => {
      currentIndex = (index + photos.length) % photos.length;
      const photo = photos[currentIndex];
      lightboxImage.src = photo.src;
      lightboxImage.alt = photo.alt;
      lightboxImage.setAttribute('width', photo.width);
      lightboxImage.setAttribute('height', photo.height);
      lightboxCaption.textContent = `${photo.caption} · ${currentIndex + 1} / ${photos.length}`;
    };
    galleryOpeners.forEach((button, index) => {
      button.addEventListener('click', () => {
        opener = button;
        showPhoto(index);
        lightbox.showModal();
      });
    });
    lightbox.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.close());
    lightbox.querySelector('.lightbox-prev')?.addEventListener('click', () => showPhoto(currentIndex - 1));
    lightbox.querySelector('.lightbox-next')?.addEventListener('click', () => showPhoto(currentIndex + 1));
    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(currentIndex - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(currentIndex + 1); }
    });
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox) lightbox.close(); });
    lightbox.addEventListener('close', () => { opener?.focus(); opener = null; });
  }

  // Mobile quick actions appear after the hero
  const mobileActions = document.querySelector('.mobile-actions');
  const hero = document.querySelector('.hero');
  if (mobileActions && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => mobileActions.classList.toggle('is-visible', !entry.isIntersecting));
    }, { threshold: 0 }).observe(hero);
  }

  // Hero opening: falling marigold petals and pointer depth
  const heroSection = document.querySelector('.hero');
  const petalsCanvas = document.querySelector('.hero-petals');
  if (heroSection && petalsCanvas && !prefersReducedMotion) {
    const context = petalsCanvas.getContext('2d');
    const colors = ['#f59e0b', '#ea580c', '#dc2626', '#fbbf24', '#e11d48'];
    const petalCount = window.matchMedia('(max-width: 760px)').matches ? 16 : 28;
    let width = 0;
    let height = 0;
    let petals = [];
    let running = false;
    let frame = null;
    let lastTime = 0;

    const spawnPetal = (initial) => ({
      x: Math.random() * (width || 1),
      y: initial ? Math.random() * (height || 1) : -20 - Math.random() * 60,
      size: 4 + Math.random() * 6,
      speedY: 0.25 + Math.random() * 0.55,
      sway: 12 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.004 + Math.random() * 0.008,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.35 + Math.random() * 0.4,
    });

    const resizePetals = () => {
      const rect = heroSection.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      petalsCanvas.width = Math.round(width * ratio);
      petalsCanvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (!petals.length) petals = Array.from({ length: petalCount }, () => spawnPetal(true));
    };

    const drawPetals = (time) => {
      if (!running) return;
      const delta = Math.min(time - lastTime || 16, 48);
      lastTime = time;
      context.clearRect(0, 0, width, height);
      petals.forEach((petal) => {
        petal.y += petal.speedY * delta * 0.06;
        petal.phase += petal.phaseSpeed * delta * 0.06;
        petal.angle += petal.spin * delta * 0.06;
        if (petal.y > height + 24) Object.assign(petal, spawnPetal(false));
        const x = petal.x + Math.sin(petal.phase) * petal.sway;
        context.save();
        context.translate(x, petal.y);
        context.rotate(petal.angle);
        context.globalAlpha = petal.alpha;
        context.fillStyle = petal.color;
        context.beginPath();
        context.ellipse(0, 0, petal.size, petal.size * 0.55, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
      });
      context.globalAlpha = 1;
      frame = window.requestAnimationFrame(drawPetals);
    };

    const startPetals = () => {
      if (running || document.hidden) return;
      running = true;
      lastTime = 0;
      frame = window.requestAnimationFrame(drawPetals);
    };
    const stopPetals = () => {
      running = false;
      if (frame) window.cancelAnimationFrame(frame);
      frame = null;
    };

    resizePetals();
    window.addEventListener('resize', resizePetals, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? startPetals() : stopPetals()));
      }, { threshold: 0 }).observe(heroSection);
    } else {
      startPetals();
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stopPetals() : startPetals()));

    // Depth: layers drift with the pointer on precise-pointer devices.
    if (window.matchMedia('(pointer: fine)').matches) {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let depthFrame = null;
      const settleDepth = () => {
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        heroSection.style.setProperty('--hero-px', currentX.toFixed(3));
        heroSection.style.setProperty('--hero-py', currentY.toFixed(3));
        depthFrame = Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002
          ? window.requestAnimationFrame(settleDepth)
          : null;
      };
      const aimDepth = (x, y) => {
        targetX = x;
        targetY = y;
        if (!depthFrame) depthFrame = window.requestAnimationFrame(settleDepth);
      };
      heroSection.addEventListener('pointermove', (event) => {
        const rect = heroSection.getBoundingClientRect();
        aimDepth(((event.clientX - rect.left) / rect.width) * 2 - 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
      });
      heroSection.addEventListener('pointerleave', () => aimDepth(0, 0));
    }
  }

  // English / Hindi language switching. Original English remains available and is never lost.
  const languageButton = document.querySelector('#language-toggle');
  if (!languageButton) return;

  const hi = {
    skip: 'सामग्री पर जाएँ',
    'nav.spaces': 'स्थान',
    'nav.events': 'आयोजन',
    'nav.gallery': 'गैलरी',
    'nav.inspired': 'प्रेरणा',
    'nav.reviews': 'समीक्षाएँ',
    'nav.visit': 'आना',
    'nav.contact': 'संपर्क',
    'action.call': 'कॉल',
    'action.book': 'स्थान बुक करें',
    'hero.eyebrow': 'स्वागत · भारतीय शादियाँ · विवाह समारोह · शाहपुर, गाज़ियाबाद',
    'hero.title': 'स्वागत है।<br><em>सबके लिए जगह के साथ अपनी भारतीय शादी मनाएँ।</em>',
    'hero.copy': 'एक विस्तृत शादी स्थल और बैंक्वेट हॉल में आएँ, जहाँ परिवार, समारोह, संगीत, भोज और प्यारी यादें दिन साझा कर सकें। विस्तृत लॉन, बड़े आयोजनों के लिए कैटरिंग और विचारशील व्यवस्था बड़े जश्न को स्वागत जैसा बनाती है।',
    'hero.call': 'उपलब्धता जाँचें',
    'hero.directions': 'दिशा-निर्देश',
    'hero.trust': 'स्पष्ट सवाल · असली स्थल तस्वीरें · विवरण स्थल से पुष्टि करें',
    'facts.reviews': '450 Google समीक्षाएँ',
    'facts.openStrong': '24 घं',
    'facts.open': '24 घंटे खुला',
    'facts.lawnsStrong': 'लॉन',
    'facts.lawns': 'विस्तृत स्थान',
    'facts.cateringStrong': 'कैटरिंग',
    'facts.catering': 'बड़े आयोजनों के लिए',
    'about.kicker': 'पूरे परिवार के लिए स्थान',
    'about.title': 'स्थान विस्तृत है। समारोह आपका ही रह सकता है।',
    'about.p1': 'क्रिस्टल बैंक्वेट एंड फार्म हाउस एक भव्य शादी स्थल और बैंक्वेट हॉल है, जहाँ बड़े आयोजनों के लिए विस्तृत लॉन और कैटरिंग सेवाएँ हैं।',
    'about.p2': 'एक भारतीय शादी के लिए, अपने परिवार समारोहों, अनुष्ठानों, भोज, संगीत, सजावट और मेहमानों की सूची लाएँ। NH-24, शाहपुर, गाज़ियाबाद में, शाहपुर बम्हेटा में Pawan Hundai के सामने, पूछें कि कौन से हिस्से एक स्थान साझा कर सकते हैं और किन्हें अलग व्यवस्था चाहिए।',
    'about.p3': 'यह पृष्ठ सार्वजनिक सूची से है। क्षमता, मेन्यू, आहार विकल्प, कीमत, सजावट, पार्किंग, समय-सारणी और आयोजन समय चुनने से पहले स्थल से बातचीत करने लायक हैं।',
    'about.glance': 'एक नज़र में',
    'about.venue': 'स्थल',
    'about.venueValue': 'बैंक्वेट हॉल',
    'about.rating': 'रेटिंग',
    'about.reviews': '450 समीक्षाएँ',
    'about.photos': 'तस्वीरें',
    'about.photosValue': 'Google Maps पर 316',
    'about.access': 'प्रवेश',
    'about.accessValue': '24 घंटे खुला',
    'about.source': 'स्रोत: सार्वजनिक Google Maps सूची, 2026-12-10 को जाँची गई। वर्तमान आयोजन विवरण सीधे स्थल से पुष्टि करें।',
    'spaces.kicker': 'स्थान और सेवाएँ',
    'spaces.title': 'किस के लिए जगह बनाएँ.',
    'spaces.intro': 'एक विस्तृत स्थान आपको जो मायने रखता है उसे चुनने देता है, फिर जो व्यवस्था बाकी है उसे जाँचने देता है। यहाँ सार्वजनिक सूची जो पुष्टि करती है।',
    'space1.title': 'विस्तृत लॉन',
    'space1.copy': 'शादियों, विवाह समारोहों, सरल समारोहों, परिवार समारोहों और चलने-फिरने के लिए जगह वाले बड़े आयोजनों के लिए हरा बाहरी स्थान। समीक्षक पर्याप्त लॉन स्थान बताते हैं; लेआउट बदलते हैं।',
    'space2.title': 'बैंक्वेट हॉल',
    'space2.copy': 'समारोहों, अनुष्ठानों, जश्न और आयोजित आयोजनों के लिए विस्तृत स्थान। कवर्ड-एरिया विकल्प, लेआउट और सटीक कमरों की पुष्टि चाहिए।',
    'space3.title': 'कैटरिंग',
    'space3.copy': 'बड़े आयोजनों के लिए कैटरिंग सेवाएँ सूचीबद्ध हैं। विवाह भोज, सीटें या स्टैंडिंग सेवा, शाकाहारी और अन्य आहार जरूरतें, कीमत, खाने की शैली और बाहरी कैटरिंग नियम पूछने लायक हैं।',
    'space4.title': 'सजावट और सेटअप',
    'space4.copy': 'सार्वजनिक समीक्षाओं में कर्मचारियों द्वारा सजावट और व्यवस्था का ज़िक्र है। फूल, रंग, मंडप, प्रवेश, टेबल, लाइटिंग, साउंड, सजावट पैकेज और सेटअप जाँचें।',
    'events.kicker': 'आयोजन',
    'events.title': 'एक भारतीय शादी के कई क्षण हो सकते हैं। यह स्थान उन्हें समेटने में मदद कर सकता है।',
    'events.intro': 'कई परिवार एक से ज़्यादा आयोजनों में जश्न मनाते हैं। जो आपके लिए मायने रखता है लाएँ; पहली बातचीत हर क्षण को स्थान, समय-सारणी और पुष्टि सेवा से जोड़ सकती है।',
    'event1.title': 'मेहंदी और हल्दी',
    'event1.copy': 'सरल पारिवारिक आयोजन; स्थान, छाया, पानी और सेटअप की पुष्टि करें',
    'event2.title': 'संगीत',
    'event2.copy': 'संगीत और पारिवारिक प्रस्तुतियाँ; समय, साउंड और लेआउट की पुष्टि करें',
    'event3.title': 'विवाह अनुष्ठान',
    'event3.copy': 'अनुष्ठान और समारोह संभावनाएँ; हर स्थान की क्षमता पुष्टि करें',
    'event4.title': 'विवाह भोज',
    'event4.copy': 'सीटिंग या स्टैंडिंग बैंक्वेट विकल्प; मेन्यू और क्षमता पुष्टि करें',
    'gallery.kicker': 'स्थल की तस्वीरें',
    'gallery.title': 'अपना दिन कल्पित करने से पहले स्थान देखें।',
    'gallery.intro': 'सार्वजनिक Google Maps सूची की असली तस्वीरें, स्टॉक नहीं। Google Maps पर सभी 316 देखें; व्यावसायिक उपयोग से पहले इमेज अनुमति जाँचें।',
    'gallery.viewAll': 'Google Maps पर सभी तस्वीरें देखें',
    'gallery.photoCaption': 'स्थल तस्वीर · Google Maps',
    'inspired.caption': 'स्थल का दृश्य · Google Maps की असली तस्वीर',
    'inspired.kicker': 'एक नज़दीकी दृश्य',
    'inspired.title': 'स्थान देखें। आगे क्या हो सकता है, कल्पित करें।',
    'inspired.p1': 'यह असली स्थल की तस्वीर आपको सेटिंग का स्पष्ट अनुभव देती है। यहाँ तस्वीरें जो मौजूद है दिखाती हैं; सटीक लेआउट, सजावट, क्षमता और उपलब्ध स्थान पुष्टि करने होंगे।',
    'inspired.p2': 'पूछें क्या व्यवस्थित किया जा सकता है—मंडप, फूल, लाइटिंग, सीटिंग, प्रवेश, साउंड, स्क्रीन, टेबल, ड्रैपिंग और सजावट—और क्या आपके आयोजन टीम के साथ आएगा।',
    'cloudflare.caption': 'मूल जनित कलाकृति · Cloudflare FLUX.1-schnell · स्थल की तस्वीर नहीं',
    'cloudflare.kicker': 'रचनात्मक दिशा',
    'cloudflare.title': 'आपके दिन के लिए फूलों का माहौल।',
    'cloudflare.intro': 'भारतीय शादी की शैली से प्रेरित मूल AI-जनित फूलों की मंडला कलाकृति। यह रचनात्मक चित्र है, इस स्थल की तस्वीर नहीं; फूल, सजावट, लाइटिंग, लेआउट और उपलब्धता स्थल से पुष्टि करें।',
    'poster.caption': 'मूल न्यूनतम पोस्टर · केवल डिज़ाइन · कोई असत्यापित आयोजन विवरण नहीं',
    'poster.kicker': 'रचनात्मक पोस्टर',
    'poster.title': 'आमंत्रणों के लिए हिन्दी + अंग्रेज़ी शादी मूड।',
    'poster.intro': 'एक साफ़, प्रिंट करने योग्य पोस्टर डाउनलोड करें। केवल पुष्टि स्थल सेवाएँ हैं; क्षमता, मेन्यू, सजावट समावेश, कीमत, समय-सारणी और तारीख जानबूझकर दावा नहीं की गई है।',
    'poster.download': 'पोस्टर डाउनलोड करें',
    'reviews.kicker': 'उनके शब्दों में',
    'reviews.title': 'अच्छा स्थान। अच्छी व्यवस्था। विवरण बदलते हैं।',
    'reviews.outOf5': '5 में से',
    'reviews.meta': '450 समीक्षाएँ · 316 तस्वीरें',
    'reviews.source': 'Google समीक्षा अंश',
    'review1.quote': '“अच्छा स्थान, शानदार सजावट और कर्मचारियों द्वारा व्यवस्था।”',
    'review2.quote': '“बड़े आयोजन के लिए बड़ा स्थान उपलब्ध, अच्छी व्यवस्था।”',
    'review3.quote': '“लॉन में जगह पर्याप्त है, 500+ लोगों के लिए।”',
    'review4.quote': '“अच्छा स्थान, खाना और सेवा।”',
    'reviews.positive': '<strong>बार-बार जो मिलता है:</strong> जगह, व्यवस्था, सजावट, लॉन, खाना और सेवा।',
    'reviews.check': '<strong>और, निष्पक्ष रूप से, जो जाँचना चाहिए:</strong> कुछ मेहमान पार्किंग या ढलान पहुँच की कठिनाई बताते हैं। पार्किंग, शटल और आगमन मार्ग पूछें। एक समीक्षक लॉन में 500+ का ज़िक्र करता है; स्थान-वार सटीक क्षमता पुष्टि करनी होगी।',
    'reviews.all': 'सभी Google समीक्षाएँ पढ़ें',
    'visit.kicker': 'अपना आयोजन योजना बनाएँ',
    'visit.title': 'देखने आएँ। अपने दिन के बारे में कॉल करें।',
    'visit.intro': 'एक संक्षिप्त बातचीत शादी समय-सारणी, कौन से समारोहों को स्थान चाहिए, मेहमान संख्या और आपने क्या सोचा है, से शुरू हो सकती है। उपयोगी जानकारी: आरंभ/समाप्ति समय, मेन्यू, आहार, सजावट, पार्किंग, सुलभता और सेटअप।',
    'visit.call': '088600 78231 पर कॉल करें',
    'visit.directions': 'दिशा-निर्देश',
    'address.label': 'पता',
    'address.value': 'JFX9+QXM, NH-24, opp. Pawan hundai, Shahpur, Shahpur Bamheta, Ghaziabad, Uttar Pradesh 201002',
    'address.phone': 'फ़ोन',
    'address.hours': 'समय',
    'address.hoursValue': '24 घंटे खुला',
    'address.location': 'स्थान',
    'address.locationValue': 'NH-24, शाहपुर, गाज़ियाबाद। Pawan hundai के सामने।',
    'checklist.title': 'एक उपयोगी पहली कॉल',
    'checklist.1': 'तारीख और आयोजन समय की उपलब्धता',
    'checklist.2': 'मेहमान संख्या और पसंदीदा स्थान की क्षमता',
    'checklist.3': 'कैटरिंग मेन्यू, कीमत, आहार विकल्प और सेवा शैली',
    'checklist.4': 'सजावट, लाइटिंग, साउंड, टेबल, लेआउट और सेटअप',
    'checklist.5': 'पार्किंग, शटल, ढलान पहुँच और आगमन निर्देश',
    'faq.kicker': 'पूछने लायक सवाल',
    'faq.title': 'कोई अंदाज़ा नहीं। बस स्पष्ट अगली कॉल।',
    'faq1.q': 'क्या स्थल 24 घंटे खुला है?',
    'faq1.a': 'Google Maps सूची “24 घंटे खुला” कहती है। बुकिंग के लिए आयोजन आरंभ, समाप्ति, सेटअप और सफ़ाई समय पुष्टि करें।',
    'faq2.q': 'कितने मेहमान आ सकते हैं?',
    'faq2.a': 'सूची “बड़े आयोजन” कहती है, और समीक्षक विस्तृत लॉन स्थान, लॉन में 500+ का ज़िक्र सहित, बताते हैं। हर स्थान की सटीक क्षमता, लेआउट और कवर्ड-एरिया विकल्प पुष्टि करने होंगे।',
    'faq3.q': 'क्या कैटरिंग भारतीय शादी मेन्यू के लिए ठीक है?',
    'faq3.a': 'कैटरिंग सेवाएँ सूचीबद्ध हैं। शाकाहारी और अन्य आहार, क्षेत्रीय मेन्यू, विवाह भोज, कीमत, खाने की गुणवत्ता और बाहरी कैटरिंग की अनुमति सार्वजनिक सूची में नहीं बताई गई है।',
    'faq4.q': 'क्या मेहंदी, संगीत, अनुष्ठान और समारोह एक स्थल साझा कर सकते हैं?',
    'faq4.a': 'एक भारतीय शादी में कई आयोजन होते हैं। पुष्टि करें कि कौन से समारोह लॉन या बैंक्वेट हॉल साझा कर सकते हैं, स्थान कैसे बाँटे जाएँ, समय बदलाव और अलग सेटअप/सेवा।',
    'faq5.q': 'क्या पार्किंग उपलब्ध है?',
    'faq5.a': 'पार्किंग विवरण पूरी तरह पुष्टि नहीं। कुछ समीक्षक पार्किंग या ढलान पहुँच की कठिनाई बताते हैं। आयोजन से पहले पार्किंग, शटल और आगमन निर्देश पुष्टि करें।',
    'faq6.q': 'पता क्या है?',
    'faq6.a': 'JFX9+QXM, NH-24, opp. Pawan hundai, Shahpur, Shahpur Bamheta, Ghaziabad, Uttar Pradesh 201002.',
    'footer.copy': 'सार्वजनिक Google Maps सूची पर आधारित मिलान विषय डेमो वेबसाइट। जो पुष्टि है उसे चिह्नित किया गया है; वर्तमान आयोजन विवरण सीधे स्थल से पुष्टि करें।',
  };

  const i18nElements = Array.from(document.querySelectorAll('[data-i18n]'));
  const originals = new Map();
  i18nElements.forEach((element) => originals.set(element, element.innerHTML));
  const originalTitle = document.title;
  const originalMetaDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  const originalNavLabel = nav?.getAttribute('aria-label') || 'Primary';
  const originalToggleLabel = toggle?.getAttribute('aria-label') || 'Open navigation';
  const originalSkipLabel = document.querySelector('.skip-link')?.getAttribute('href') || '#main';

  function applyLanguage(language) {
    const hindi = language === 'hi';
    document.documentElement.lang = hindi ? 'hi' : 'en';
    document.title = hindi ? 'क्रिस्टल फार्म | गाज़ियाबाद में भारतीय शादियाँ' : originalTitle;

    i18nElements.forEach((element) => {
      const key = element.getAttribute('data-i18n');
      const translation = key && hindi ? hi[key] : null;
      element.innerHTML = translation || originals.get(element) || '';
    });

    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', hindi
        ? 'शाहपुर, गाज़ियाबाद में विस्तृत भारतीय शादी स्थल और बैंक्वेट हॉल। विस्तृत लॉन, बड़े आयोजनों के लिए कैटरिंग, 24 घंटे प्रवेश। कॉल करें।'
        : originalMetaDescription);
    }
    if (nav) nav.setAttribute('aria-label', hindi ? 'मुख्य' : originalNavLabel);
    if (toggle) {
      const navOpen = toggle.getAttribute('aria-expanded') === 'true';
      const base = hindi ? (navOpen ? 'नेविगेशन बंद करें' : 'नेविगेशन खोलें') : (navOpen ? 'Close navigation' : originalToggleLabel);
      toggle.setAttribute('aria-label', base);
    }
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) skipLink.setAttribute('href', originalSkipLabel);

    languageButton.textContent = hindi ? 'English' : 'हिन्दी';
    languageButton.setAttribute('aria-pressed', String(hindi));
    languageButton.setAttribute('aria-label', hindi ? 'Switch to English' : 'Switch to Hindi');
    try { window.localStorage.setItem('crystal-farm-language', hindi ? 'hi' : 'en'); } catch { /* storage can be unavailable */ }
  }

  languageButton.addEventListener('click', () => {
    const nextLanguage = document.documentElement.lang === 'hi' ? 'en' : 'hi';
    applyLanguage(nextLanguage);
  });

  let savedLanguage = 'en';
  try { savedLanguage = window.localStorage.getItem('crystal-farm-language') === 'hi' ? 'hi' : 'en'; } catch { /* storage can be unavailable */ }
  applyLanguage(savedLanguage);
})();
