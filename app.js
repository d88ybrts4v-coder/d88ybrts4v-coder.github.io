const surahs = [
  ["الفاتحة",7,"مكية"],["البقرة",286,"مدنية"],["آل عمران",200,"مدنية"],["النساء",176,"مدنية"],["المائدة",120,"مدنية"],["الأنعام",165,"مكية"],["الأعراف",206,"مكية"],["الأنفال",75,"مدنية"],["التوبة",129,"مدنية"],["يونس",109,"مكية"],["هود",123,"مكية"],["يوسف",111,"مكية"],["الرعد",43,"مدنية"],["إبراهيم",52,"مكية"],["الحجر",99,"مكية"],["النحل",128,"مكية"],["الإسراء",111,"مكية"],["الكهف",110,"مكية"],["مريم",98,"مكية"],["طه",135,"مكية"],["الأنبياء",112,"مكية"],["الحج",78,"مدنية"],["المؤمنون",118,"مكية"],["النور",64,"مدنية"],["الفرقان",77,"مكية"],["الشعراء",227,"مكية"],["النمل",93,"مكية"],["القصص",88,"مكية"],["العنكبوت",69,"مكية"],["الروم",60,"مكية"],["لقمان",34,"مكية"],["السجدة",30,"مكية"],["الأحزاب",73,"مدنية"],["سبأ",54,"مكية"],["فاطر",45,"مكية"],["يس",83,"مكية"],["الصافات",182,"مكية"],["ص",88,"مكية"],["الزمر",75,"مكية"],["غافر",85,"مكية"],["فصلت",54,"مكية"],["الشورى",53,"مكية"],["الزخرف",89,"مكية"],["الدخان",59,"مكية"],["الجاثية",37,"مكية"],["الأحقاف",35,"مكية"],["محمد",38,"مدنية"],["الفتح",29,"مدنية"],["الحجرات",18,"مدنية"],["ق",45,"مكية"],["الذاريات",60,"مكية"],["الطور",49,"مكية"],["النجم",62,"مكية"],["القمر",55,"مكية"],["الرحمن",78,"مدنية"],["الواقعة",96,"مكية"],["الحديد",29,"مدنية"],["المجادلة",22,"مدنية"],["الحشر",24,"مدنية"],["الممتحنة",13,"مدنية"],["الصف",14,"مدنية"],["الجمعة",11,"مدنية"],["المنافقون",11,"مدنية"],["التغابن",18,"مدنية"],["الطلاق",12,"مدنية"],["التحريم",12,"مدنية"],["الملك",30,"مكية"],["القلم",52,"مكية"],["الحاقة",52,"مكية"],["المعارج",44,"مكية"],["نوح",28,"مكية"],["الجن",28,"مكية"],["المزمل",20,"مكية"],["المدثر",56,"مكية"],["القيامة",40,"مكية"],["الإنسان",31,"مدنية"],["المرسلات",50,"مكية"],["النبأ",40,"مكية"],["النازعات",46,"مكية"],["عبس",42,"مكية"],["التكوير",29,"مكية"],["الانفطار",19,"مكية"],["المطففين",36,"مكية"],["الانشقاق",25,"مكية"],["البروج",22,"مكية"],["الطارق",17,"مكية"],["الأعلى",19,"مكية"],["الغاشية",26,"مكية"],["الفجر",30,"مكية"],["البلد",20,"مكية"],["الشمس",15,"مكية"],["الليل",21,"مكية"],["الضحى",11,"مكية"],["الشرح",8,"مكية"],["التين",8,"مكية"],["العلق",19,"مكية"],["القدر",5,"مكية"],["البينة",8,"مدنية"],["الزلزلة",8,"مدنية"],["العاديات",11,"مكية"],["القارعة",11,"مكية"],["التكاثر",8,"مكية"],["العصر",3,"مكية"],["الهمزة",9,"مكية"],["الفيل",5,"مكية"],["قريش",4,"مكية"],["الماعون",7,"مكية"],["الكوثر",3,"مكية"],["الكافرون",6,"مكية"],["النصر",3,"مدنية"],["المسد",5,"مكية"],["الإخلاص",4,"مكية"],["الفلق",5,"مكية"],["الناس",6,"مكية"]
];

function saveAppState(key, value) {
  localStorage.setItem(key, value);
  window.dispatchEvent(new CustomEvent("muath:state-change", { detail: { key } }));
}

const savedSurah = Number(localStorage.getItem("quran-last-surah"));
let currentSurah = Number.isInteger(savedSurah) && savedSurah >= 1 && savedSurah <= 114 ? savedSurah : 1;
let showTajweed = true;
let fontSize = 34;
let currentData = null;
let translationData = null;

const surahList = document.getElementById("surahList");
const quranPage = document.getElementById("quranPage");
const audio = document.getElementById("audioPlayer");

function renderSurahList(filter = "") {
  surahList.innerHTML = surahs.map((s, i) => {
    if (!s[0].includes(filter)) return "";
    const n = i + 1;
    return `<button class="surah-item ${n === currentSurah ? "active" : ""}" data-surah="${n}">
      <span class="surah-num">${n}</span>
      <span class="surah-name"><strong>${s[0]}</strong><small>${s[2]}</small></span>
      <span class="surah-badge">${s[1]} آية</span>
    </button>`;
  }).join("");
}

function arabicNumber(n) {
  return String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
}

function applyBasicTajweed(text) {
  if (!showTajweed) return text;
  text = text.replace(/(نّ|نِّ|نُّ|مّ|مِّ|مُّ)/g, '<span class="ghunnah">$1</span>');
  text = text.replace(/([مَنِس]ا|َا[ىن]|ۤٓ|ۤ)/g, '<span class="madd">$1</span>');
  text = text.replace(/([نم])ۡ/g, '<span class="ikhfa">$1ۡ</span>');
  text = text.replace(/([قطبجد])ْ/g, '<span class="qalqalah">$1ْ</span>');
  text = text.replace(/(نْ)([يومرلىن])/g, '<span class="idgham">$1</span>$2');
  return text;
}

async function loadSurah(n) {
  currentSurah = n;
  saveAppState("quran-last-surah", String(n));
  const requestedSurah = n;
  const s = surahs[n - 1];
  document.getElementById("surahTitle").textContent = s[0];
  document.getElementById("surahMeta").textContent = `${s[2]} · ${s[1]} آيات`;
  document.getElementById("playStatus").textContent = `تلاوة سورة ${s[0]}`;
  renderSurahList(document.getElementById("surahSearch").value);
  quranPage.innerHTML = '<div class="loading"><span class="spinner"></span><span>جارٍ تحميل السورة...</span></div>';

  try {
    const quranRes = await fetch(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`);
    if (!quranRes.ok) throw new Error("Quran service request failed");
    const quranJson = await quranRes.json();
    if (!quranJson.data?.ayahs) throw new Error("Surah data was not returned");
    if (currentSurah !== requestedSurah) return;
    currentData = quranJson.data;
    renderPage();
  } catch (error) {
    if (currentSurah !== requestedSurah) return;
    currentData = null;
    quranPage.innerHTML = '<div class="loading"><strong>تعذر تحميل السورة</strong><span>تحقق من اتصال الإنترنت وحاول مرة أخرى.</span><button class="card-action" data-retry-surah>إعادة المحاولة</button></div>';
  }
}

function renderPage() {
  if (!currentData) return;
  let html = "";
  if (currentSurah !== 1 && currentSurah !== 9) html += '<div class="bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
  html += '<div class="ayah">';
  currentData.ayahs.forEach((ayah, i) => {
    let text = ayah.text;
    if (i === 0 && currentSurah !== 1) text = text.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ/, "").trim();
    html += `<span class="ayah-text">${applyBasicTajweed(text)}</span><span class="ayah-mark">${arabicNumber(ayah.numberInSurah)}</span> `;
  });
  html += '</div>';
  quranPage.innerHTML = html;
}

surahList.addEventListener("click", e => {
  const item = e.target.closest(".surah-item");
  if (item) {
    loadSurah(Number(item.dataset.surah));
    document.getElementById("sidebar").classList.remove("open");
  }
});

document.getElementById("surahSearch").addEventListener("input", e => renderSurahList(e.target.value));
document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  saveAppState("quran-theme", document.body.classList.contains("dark") ? "dark" : "light");
});

document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll("[data-view]").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  document.getElementById("sidebar").classList.remove("open");
  const view = button.dataset.view;
  ["reader","learn","search","daily","prayer","adhkar","zakat","fiqh","bookmarks","settings"].forEach(name => {
    document.getElementById(name + "View").hidden = name !== view;
  });
  if (view === "bookmarks") renderBookmarks();
}));

document.addEventListener("click", event => {
  const switchButton = event.target.closest("[data-view-switch]");
  if (switchButton) {
    document.querySelector(`[data-view="${switchButton.dataset.viewSwitch}"]`)?.click();
  }
});

showTajweed = true;

const fullscreenButton = document.getElementById("fullscreenButton");

async function toggleReadingMode() {
  const entering = !document.body.classList.contains("reading-mode");
  document.body.classList.toggle("reading-mode", entering);
  fullscreenButton.textContent = entering ? "×" : "⛶";
  fullscreenButton.setAttribute("aria-label", entering ? "الخروج من وضع القراءة" : "تكبير شاشة القراءة");

  try {
    if (entering && !document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else if (!entering && document.fullscreenElement) {
      await document.exitFullscreen();
    }
  } catch {
    // Reading mode remains available even if browser fullscreen is blocked.
  }
}

fullscreenButton.addEventListener("click", toggleReadingMode);
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) {
    document.body.classList.remove("reading-mode");
    fullscreenButton.textContent = "⛶";
    fullscreenButton.setAttribute("aria-label", "تكبير شاشة القراءة");
  }
});

document.getElementById("reciterSelect").addEventListener("change", e => {
  document.getElementById("reciterName").textContent = e.target.options[e.target.selectedIndex].text;
});

document.getElementById("playButton").addEventListener("click", e => {
  if (!audio.paused) {
    audio.pause();
    e.currentTarget.textContent = "▶";
    return;
  }
  const reciter = document.getElementById("reciterSelect").value;
  audio.src = `https://cdn.islamic.network/quran/audio-surah/128/${reciter}/${currentSurah}.mp3`;
  audio.play().then(() => {
    e.currentTarget.textContent = "Ⅱ";
  }).catch(() => showToast("تعذر تشغيل التلاوة"));
});
audio.addEventListener("ended", () => document.getElementById("playButton").textContent = "▶");

document.getElementById("repeatButton").addEventListener("click", e => {
  audio.loop = !audio.loop;
  e.currentTarget.style.background = audio.loop ? "var(--green-soft)" : "";
  showToast(audio.loop ? "تم تفعيل التكرار" : "تم إيقاف التكرار");
});

document.getElementById("bookmarkTopButton").addEventListener("click", () => {
  if (!currentData) return;
  const first = currentData.ayahs[0];
  const key = `${currentSurah}:${first.numberInSurah}`;
  const bookmarks = JSON.parse(localStorage.getItem("quran-bookmarks") || "[]");
  if (!bookmarks.find(b => b.key === key)) {
    bookmarks.unshift({ key, surah: currentSurah, surahName: surahs[currentSurah - 1][0], text: first.text });
    saveAppState("quran-bookmarks", JSON.stringify(bookmarks));
  }
  showToast("تم حفظ السورة في المفضلة");
});

function renderBookmarks() {
  const bookmarks = JSON.parse(localStorage.getItem("quran-bookmarks") || "[]");
  document.getElementById("bookmarksList").innerHTML = bookmarks.length
    ? bookmarks.map((b, i) => `<article class="bookmark-card"><small>${b.surahName}</small><p>${b.text}</p><button class="icon-btn" data-remove="${i}" style="position:absolute;left:12px;top:12px">×</button></article>`).join("")
    : '<div class="empty-state"><span class="empty-symbol">♧</span><strong>لم تحفظ شيئًا بعد</strong><p>احفظ السورة الحالية من زر العلامة أعلى الصفحة لتصل إليها بسهولة.</p><button class="card-action" data-view-switch="reader">العودة إلى المصحف</button></div>';
}
document.getElementById("quranPage").addEventListener("click", event => {
  if (event.target.closest("[data-retry-surah]")) loadSurah(currentSurah);
});
document.getElementById("bookmarksList").addEventListener("click", e => {
  const button = e.target.closest("[data-remove]");
  if (!button) return;
  const bookmarks = JSON.parse(localStorage.getItem("quran-bookmarks") || "[]");
  bookmarks.splice(Number(button.dataset.remove), 1);
  saveAppState("quran-bookmarks", JSON.stringify(bookmarks));
  renderBookmarks();
});

document.getElementById("quranSearch").addEventListener("input", async e => {
  const q = e.target.value.trim();
  const box = document.getElementById("searchResults");
  const empty = document.getElementById("searchEmpty");
  if (q.length < 2) { box.innerHTML = ""; empty.hidden = false; return; }
  empty.hidden = true;
  box.innerHTML = '<div class="loading"><span class="spinner"></span></div>';
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/ar.muyassar`);
    const json = await res.json();
    const matches = json.data?.matches || [];
    box.innerHTML = matches.length ? matches.slice(0, 20).map(m =>
      `<article class="search-result"><small>${surahs[m.surah.number - 1][0]} · آية ${m.numberInSurah}</small>
       <p>${m.text}</p><button data-open="${m.surah.number}">فتح السورة</button></article>`
    ).join("") : '<div class="search-result">لا توجد نتائج مطابقة.</div>';
  } catch {
    box.innerHTML = '<div class="search-result">تعذر إجراء البحث.</div>';
  }
});
document.getElementById("searchResults").addEventListener("click", e => {
  const button = e.target.closest("[data-open]");
  if (!button) return;
  loadSurah(Number(button.dataset.open));
  document.querySelector('[data-view="reader"]').click();
});

document.getElementById("brandButton").addEventListener("click", () => {
  document.querySelector('[data-view="reader"]').click();
  loadSurah(1);
});
document.getElementById("topBrandButton").addEventListener("click", () => {
  document.querySelector('[data-view="reader"]').click();
  loadSurah(1);
});

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

if (localStorage.getItem("quran-theme") === "dark") document.body.classList.add("dark");
renderSurahList();
loadSurah(1);

const dhikrContent = {
  istighfar: {
    type: "سيد الاستغفار",
    text: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي؛ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
    source: "صحيح البخاري، حديث 6306 · يُقال صباحًا ومساءً."
  },
  tasbeeh: {
    type: "التسبيح",
    text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.",
    source: "صحيح البخاري، حديث 6405 · من قالها مئة مرة في يومه."
  }
};
let activeDhikr = "istighfar";

function renderDhikr() {
  const dhikr = dhikrContent[activeDhikr];
  document.getElementById("dhikrType").textContent = dhikr.type;
  document.getElementById("dhikrText").textContent = dhikr.text;
  document.getElementById("dhikrSource").textContent = dhikr.source;
  document.getElementById("dhikrCounter").textContent = "تم";
  document.getElementById("dhikrCounter").classList.remove("completed");
}

document.querySelectorAll("[data-dhikr]").forEach(button => button.addEventListener("click", () => {
  activeDhikr = button.dataset.dhikr;
  document.querySelectorAll("[data-dhikr]").forEach(item => item.classList.toggle("active", item === button));
  renderDhikr();
}));

document.getElementById("dhikrCounter").addEventListener("click", event => {
  event.currentTarget.classList.add("completed");
  event.currentTarget.textContent = "✓";
  showToast("بارك الله فيك");
});
renderDhikr();

let tasbeehCount = Number(localStorage.getItem("muath-tasbeeh") || 0);
const tasbeehCountEl = document.getElementById("tasbeehCount");
tasbeehCountEl.textContent = tasbeehCount;
document.getElementById("dailyTasbeeh").textContent = `${tasbeehCount} تسبيحة`;
document.getElementById("tasbeehButton").addEventListener("click", () => {
  tasbeehCount++;
  tasbeehCountEl.textContent = tasbeehCount;
  document.getElementById("dailyTasbeeh").textContent = `${tasbeehCount} تسبيحة`;
  saveAppState("muath-tasbeeh", String(tasbeehCount));
});
document.getElementById("tasbeehReset").addEventListener("click", () => {
  tasbeehCount = 0;
  tasbeehCountEl.textContent = "0";
  document.getElementById("dailyTasbeeh").textContent = "0 تسبيحة";
  saveAppState("muath-tasbeeh", "0");
});

document.getElementById("calculateZakat").addEventListener("click", () => {
  const money = Number(document.getElementById("zakatMoney").value) || 0;
  const gold = Number(document.getElementById("zakatGold").value) || 0;
  const debt = Number(document.getElementById("zakatDebt").value) || 0;
  const nisab = Number(document.getElementById("zakatNisab").value) || 0;
  const net = Math.max(0, money + gold - debt);
  const result = document.getElementById("zakatResult");
  if (![money, gold, debt, nisab].every(Number.isFinite) || [money, gold, debt, nisab].some(value => value < 0)) {
    result.textContent = "يرجى إدخال مبالغ صحيحة وغير سالبة.";
    return;
  }
  if (nisab <= 0) {
    result.textContent = "أدخل قيمة النصاب بعملتك أولًا.";
    return;
  }
  if (!document.getElementById("zakatHaul").checked) {
    result.textContent = "تحقق من مرور حول قمري كامل قبل حساب الزكاة.";
    return;
  }
  if (net < nisab) {
    result.textContent = "صافي المال أقل من النصاب المدخل؛ لا تظهر زكاة نقدية وفق هذه الحسبة.";
    return;
  }
  result.textContent = `التقدير المبدئي: ${ (net * 0.025).toLocaleString("ar-EG", { maximumFractionDigits: 2 }) }`;
});

function qiblaBearing(latitude, longitude) {
  const lat1 = latitude * Math.PI / 180;
  const lat2 = 21.4225 * Math.PI / 180;
  const lonDiff = (39.8262 - longitude) * Math.PI / 180;
  const y = Math.sin(lonDiff) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lonDiff);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

function compassDirection(bearing) {
  const directions = ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"];
  return directions[Math.round(bearing / 45) % directions.length];
}

function renderPrayerTimes(timings, timeZone) {
  const labels = { Fajr:"الفجر", Sunrise:"الشروق", Dhuhr:"الظهر", Asr:"العصر", Maghrib:"المغرب", Isha:"العشاء" };
  const prayerKeys = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const now = timeZone ? new Date(new Date().toLocaleString("en-US", { timeZone })) : new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  let nextPrayer = "Fajr";
  for (const key of prayerKeys) {
    const [hours, minutes] = timings[key].split(":").map(Number);
    if (hours * 60 + minutes > currentMinutes) {
      nextPrayer = key;
      break;
    }
  }
  document.getElementById("prayerTimes").innerHTML = Object.entries(labels).map(([key, label]) => {
    const nextClass = key === nextPrayer ? " next-prayer" : "";
    const nextLabel = key === nextPrayer ? `الصلاة القادمة${key === "Fajr" && currentMinutes >= 18 * 60 ? " غدًا" : ""}` : "";
    return `<div class="prayer-time${nextClass}"><span>${label}</span><strong>${timings[key]}</strong>${nextLabel ? `<small>${nextLabel}</small>` : ""}</div>`;
  }).join("");
  document.getElementById("prayerDate").textContent = new Intl.DateTimeFormat("ar-EG", { weekday:"long", day:"numeric", month:"long", ...(timeZone ? { timeZone } : {}) }).format(new Date());
}

async function loadPrayerData({ latitude, longitude, city, country, name }) {
  const status = document.getElementById("locationStatus");
  status.textContent = "جارٍ تحميل المواقيت...";
  try {
    const url = latitude !== undefined
      ? `https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=5`
      : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=5`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Prayer service request failed");
    const json = await response.json();
    const timings = json.data?.timings;
    if (!timings) throw new Error("Prayer timings were not returned");
    const timeZone = json.data.meta?.timezone;
    renderPrayerTimes(timings, timeZone);
    document.getElementById("prayerLocationName").textContent = name;
    status.textContent = "مواقيت إرشادية وفق طريقة الهيئة المصرية العامة للمساحة. قارنها بتقويم مسجدك المحلي.";
    const qiblaLatitude = latitude ?? json.data.meta?.method?.location?.latitude ?? json.data.meta?.latitude;
    const qiblaLongitude = longitude ?? json.data.meta?.method?.location?.longitude ?? json.data.meta?.longitude;
    if (Number.isFinite(qiblaLatitude) && Number.isFinite(qiblaLongitude)) {
      const bearing = qiblaBearing(qiblaLatitude, qiblaLongitude);
      document.getElementById("qiblaDirection").textContent = `${Math.round(bearing)}° · ${compassDirection(bearing)}${latitude === undefined ? " (تقريبي)" : ""}`;
      document.getElementById("qiblaArrow").style.transform = `rotate(${bearing}deg)`;
    } else {
      document.getElementById("qiblaDirection").textContent = "حدد موقعك الدقيق لاتجاه القبلة";
    }
  } catch {
    status.textContent = "تعذر تحميل المواقيت. تحقق من اتصال الإنترنت وحاول مجددًا.";
  }
}

document.getElementById("citySelect").addEventListener("change", event => {
  if (!event.target.value) return;
  const [city, country] = event.target.value.split(",");
  const displayName = event.target.selectedOptions[0].textContent;
  loadPrayerData({ city, country, name: displayName });
});

document.getElementById("locatePrayer").addEventListener("click", () => {
  if (!navigator.geolocation) {
    document.getElementById("locationStatus").textContent = "المتصفح لا يدعم تحديد الموقع.";
    return;
  }
  navigator.geolocation.getCurrentPosition(async position => {
    const { latitude, longitude } = position.coords;
    loadPrayerData({ latitude, longitude, name: "موقعي الحالي" });
  }, () => {
    document.getElementById("locationStatus").textContent = "يرجى السماح للموقع لعرض المواقيت والقبلة.";
  }, { enableHighAccuracy: true, timeout: 10000 });
});

const today = new Intl.DateTimeFormat("ar-EG", { weekday:"long", day:"numeric", month:"long" }).format(new Date());
document.getElementById("todayTitle").textContent = `ورد اليوم · ${today}`;

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

const tajweedLessons = {
  "أساسيات التجويد": {
    title: "أساسيات التجويد",
    intro: "التجويد هو قراءة القرآن على وجه صحيح، مع إعطاء الحروف مخارجها وصفاتها، والتلقي والمشافهة هما طريق التعلم والإتقان.",
    sections: [
      ["ابدأ بالاستماع", "اختر قارئًا متقنًا، واستمع إلى آيات قصيرة ثم اقرأ خلفه بهدوء."],
      ["تعلم تدريجيًا", "ابدأ بمخارج الحروف، ثم صفاتها، ثم الأحكام التي تظهر أثناء التلاوة."],
      ["تدرّب مع معلّم", "التطبيق العملي والتصحيح المباشر مهمان؛ لا تعتمد على تلوين الشاشة وحده."]
    ]
  },
  "نون وميم": {
    title: "أحكام النون الساكنة والتنوين",
    intro: "الأحكام المشهورة أربعة: الإظهار، والإدغام، والإقلاب، والإخفاء. يُحدد الحكم بحسب الحرف الذي يأتي بعد النون الساكنة أو التنوين.",
    sections: [
      ["الإظهار", "حروفه: ء هـ ع ح غ خ. مثال: مِنْ هَادٍ."],
      ["الإدغام", "حروفه مجموعة في (يرملون)، ويكون بغنة في (ينمو) وبغير غنة في (ل، ر). مثال: مَن يَقُول."],
      ["الإقلاب", "يكون عند الباء، وتُقلب النون أو التنوين ميمًا مخفاة مع الغنة. مثال: مِنْ بَعْدِ."],
      ["الإخفاء", "حروفه خمسة عشر حرفًا، ومن أمثلته: مِنْ شَرِّ."]
    ]
  },
  "مد": {
    title: "مدخل إلى أحكام المد",
    intro: "المد إطالة الصوت بحرف من حروف المد. مقدار المد وأوجهه مرتبطان بالرواية وطريق القراءة، لذلك اعتمد في التطبيق على معلّم متقن.",
    sections: [
      ["حروف المد", "الألف الساكنة المفتوح ما قبلها، والواو الساكنة المضموم ما قبلها، والياء الساكنة المكسور ما قبلها."],
      ["المد الطبيعي", "لا يتوقف على همز أو سكون بعد حرف المد، ومقداره حركتان في رواية حفص من طريق الشاطبية."],
      ["تدريب", "استمع إلى الفاتحة من قارئ متقن، ولا تزد مقدار المدود اعتمادًا على التخمين."]
    ]
  },
  "غنة": {
    title: "الغنة والقلقلة",
    intro: "الغنة صوت يخرج من الخيشوم، وتظهر في أحكام النون والميم. والقلقلة صفة لحروف (قطب جد) عند سكونها.",
    sections: [
      ["الغنة", "تكون ظاهرة في النون والميم المشددتين، ولها أحكام ومقادير بحسب موضعها."],
      ["القلقلة", "حروفها: ق ط ب ج د. تظهر عند سكون الحرف، مع المحافظة على مخرجه دون إضافة حركة."],
      ["تدريب", "استمع إلى الأداء بوضوح، ثم اعرض قراءتك على معلّم؛ اللون في الشاشة وسيلة مساعدة فقط."]
    ]
  }
};

const knowledgeTopics = {
  "فتوى": ["الفتوى الموثقة", "المسألة الشرعية قد تختلف باختلاف الوقائع والمذهب والسياق. لهذا لا يصدر التطبيق فتوى آلية.", ["اعرض السؤال بوضوح دون بيانات شخصية.", "اعتمد على جهة إفتاء رسمية أو عالم مؤهل.", "تحقق من وجود مصدر وتاريخ واسم الجهة في أي جواب منشور."]],
  "السيرة": ["محاور السيرة النبوية", "يمكن دراسة السيرة في سياق زمني، مع التمييز بين الروايات وبيان مصادرها.", ["مرحلة مكة: الدعوة وبناء المجتمع الأول.", "الهجرة وتأسيس المجتمع في المدينة.", "الشمائل والأخلاق والتعامل مع الناس."]],
  "الحديث": ["كيف يُدرس الحديث؟", "دراسة الحديث تشمل معرفة مصدره وإسناده ودرجته، ولا يكفي تداول نص بلا عزو.", ["تحقق من الكتاب ورقم الحديث.", "انقل حكم المحدّث كما ورد، مع اسم قائله.", "فرّق بين صحة الحديث وفهم دلالته الفقهية."]],
  "العقيدة": ["محاور الإيمان", "يعرض القرآن الكريم أصول الإيمان، ويُدرس العلم الشرعي بتدرج وعلى يد أهل الاختصاص.", ["الإيمان بالله وملائكته وكتبه ورسله.", "الإيمان باليوم الآخر.", "الإيمان بالقدر خيره وشره."]]
};

function renderDetailPanel(panel, title, intro, sections) {
  panel.innerHTML = `<button class="detail-close" aria-label="إغلاق">×</button><span class="eyebrow">مادة تعليمية</span><h2>${title}</h2><p>${intro}</p><div class="detail-sections">${sections.map(([heading, body]) => `<section><strong>${heading}</strong><p>${body}</p></section>`).join("")}</div><small class="detail-disclaimer">محتوى تعريفي للتعلم، وليس بديلًا عن التلقي أو الفتوى المتخصصة.</small>`;
  panel.hidden = false;
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.querySelectorAll("[data-lesson]").forEach(button => button.addEventListener("click", () => {
  const lesson = tajweedLessons[button.dataset.lesson];
  if (lesson) renderDetailPanel(document.getElementById("lessonDetail"), lesson.title, lesson.intro, lesson.sections);
}));

document.querySelectorAll("[data-topic]").forEach(button => button.addEventListener("click", () => {
  const [title, intro, points] = knowledgeTopics[button.dataset.topic];
  const panel = document.getElementById("knowledgeDetail");
  renderDetailPanel(panel, title, intro, points.map((point, index) => [`نقطة ${index + 1}`, point]));
}));

document.addEventListener("click", event => {
  if (event.target.closest(".detail-close")) event.target.closest(".detail-panel").hidden = true;
});

const localDay = [new Date().getFullYear(), String(new Date().getMonth() + 1).padStart(2, "0"), String(new Date().getDate()).padStart(2, "0")].join("-");
const taskStorageKey = `muath-tasks-${localDay}`;
function updateDailyTasks() {
  const doneTasks = JSON.parse(localStorage.getItem(taskStorageKey) || "[]");
  document.querySelectorAll("[data-task]").forEach(button => {
    const isDone = doneTasks.includes(button.dataset.task);
    button.classList.toggle("done", isDone);
    button.setAttribute("aria-pressed", String(isDone));
  });
  document.getElementById("dailyProgress").textContent = `${doneTasks.length} من ٣ مكتمل`;
}
document.querySelectorAll("[data-task]").forEach(button => button.addEventListener("click", () => {
  const doneTasks = JSON.parse(localStorage.getItem(taskStorageKey) || "[]");
  const task = button.dataset.task;
  const next = doneTasks.includes(task) ? doneTasks.filter(item => item !== task) : [...doneTasks, task];
  saveAppState(taskStorageKey, JSON.stringify(next));
  updateDailyTasks();
}));
updateDailyTasks();

document.getElementById("settingsThemeButton").addEventListener("click", () => {
  document.getElementById("themeButton").click();
});

let installPrompt = null; if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true) document.getElementById("authInstallButton").hidden = true;
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  document.getElementById("installButton").hidden = false;
});
document.getElementById("installButton").addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  document.getElementById("installButton").hidden = true;
});

document.getElementById("authInstallButton").addEventListener("click", () => { if (installPrompt) document.getElementById("installButton").click(); else { const hint = document.getElementById("authInstallHint"); hint.hidden = !hint.hidden; } }); window.addEventListener("appinstalled", () => { document.getElementById("authInstallButton").hidden = true; }); window.addEventListener("muath:remote-restore", () => {
  document.body.classList.toggle("dark", localStorage.getItem("quran-theme") === "dark");
  const restoredSurah = Number(localStorage.getItem("quran-last-surah"));
  const nextSurah = Number.isInteger(restoredSurah) && restoredSurah >= 1 && restoredSurah <= 114 ? restoredSurah : 1;
  if (currentSurah !== nextSurah) loadSurah(nextSurah);
  tasbeehCount = Number(localStorage.getItem("muath-tasbeeh") || 0);
  tasbeehCountEl.textContent = String(tasbeehCount);
  document.getElementById("dailyTasbeeh").textContent = `${tasbeehCount} تسبيحة`;
  updateDailyTasks();
  renderBookmarks();
});
