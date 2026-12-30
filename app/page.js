import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { words } from "./home-text";

// ===== Madrasa ki info yahan badlein =====
const info = {
  // Likhne wale words "home-text.js" file mein hain
  arabic: "مدرسة أنس بن النضر",
  address: ["Madrasa Anas bin Nazar, Ayesha Masjid, Ahmed Town, Bhara Kahu, Islamabad ", "مدرسہ انس بن النضر، عائشہ مسجد، احمد ٹاؤن، بھارہ کہو، اسلام آباد"], // [English, Urdu]
  year: ["Saal likhein", "سال لکھیں"],
  registration: "464840141",
  phones: ["0346-5944941", "0346-4840141", "0315-5308433"],
  email: "anasbinnazar61333@gmail.com",
  whatsapp: "923464840141", // 92 se shuru, + aur 0 ke baghair
  logo: "/logo.jpeg",       // public folder
  photo: "/main.jpeg",    // public folder mein building ki tasveer
  // [name, detail]
  departments: [
    ["maktab", "maktabText"],
    ["nazra", "nazraText"],
    ["hifzQuran", "hifzText"],
    ["school", "schoolText"],
    ["spokenEnglish", "spokenEnglishText"],
    ["onlineClasses", "onlineText"],
    ["adultEducation", "adultText"],
  ],
  // [department, requirement ya null, abhi khula?]
  admissions: [
    ["maktab", null, true],
    ["nazra", null, true],
    ["hifzQuran", "primaryEducation", false],
    ["school", null, false],
    ["spokenEnglish", "hifzStudents", false],
    ["onlineClasses", null, true],
    ["adultEducation", null, true],
  ],
};

const menu = ["about", "education", "admissions", "contact"];
const title = "mb-6 text-3xl font-extrabold text-slate-900";

const css = `
html { scroll-behavior: smooth; }
section[id] { scroll-margin-top: 80px; }
@media (max-width: 639px) { section[id] { scroll-margin-top: 95px; } }
@keyframes down { from { opacity: 0; transform: translateY(-100%); } }
@keyframes up { from { opacity: 0; transform: translateY(40px); } }
@keyframes pop { from { opacity: 0; transform: scale(.85); } }
@keyframes swing { 0%, 100% { transform: rotate(5deg); } 50% { transform: rotate(-5deg); } }
@keyframes float { 50% { transform: translateY(-14px); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes glow { 50% { opacity: .35; transform: scale(1.25); } }
@keyframes ring { from { box-shadow: 0 0 0 0 rgba(249,115,22,.55); } to { box-shadow: 0 0 0 18px rgba(249,115,22,0); } }
@keyframes shine { 0% { transform: translateX(-150%) skewX(-20deg); } 40%, 100% { transform: translateX(350%) skewX(-20deg); } }
@keyframes grow { from { transform: scaleX(0); } }

.a-down { animation: down .7s ease both; }
.a-up { animation: up .8s cubic-bezier(.2,.7,.2,1) both; }
.a-pop { animation: pop 1s cubic-bezier(.2,.7,.2,1) .2s both; }
.a-swing { transform-origin: top center; animation: swing 4s ease-in-out infinite; }
.a-float { animation: float 6s ease-in-out infinite; }
.a-spin { animation: spin 18s linear infinite; }
.a-glow { animation: glow 6s ease-in-out infinite; }
.a-ring { animation: ring 1.8s ease-out infinite; }

.shine { position: relative; overflow: hidden; }
.shine::after { content: ""; position: absolute; inset: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent); animation: shine 3.5s ease-in-out infinite; }

.navlink { position: relative; }
.navlink::after { content: ""; position: absolute; left: 0; right: 0; bottom: -4px; height: 2px; background: #f97316; transform: scaleX(0); transform-origin: left; transition: transform .3s; }
.navlink:hover::after { transform: scaleX(1); }

.line { display: block; width: 64px; height: 4px; margin-top: 8px; border-radius: 9px; background: #f97316; transform-origin: left; animation: grow 1s ease both; }

@keyframes zoom { from { transform: scale(1); } to { transform: scale(1.14); } }
@keyframes bob { 50% { transform: translate(-50%, 10px); } }
.a-zoom { animation: zoom 18s ease-in-out infinite alternate; }
.a-bob { animation: bob 2s ease-in-out infinite; }
[dir="rtl"] * { letter-spacing: 0 !important; }
[dir="rtl"] h1, [dir="rtl"] h2, [dir="rtl"] h3 { line-height: 1.7; }
.pattern { background-image: radial-gradient(rgba(249,115,22,.22) 1.5px, transparent 1.5px); background-size: 22px 22px; }

/* Scroll karne par sections aate hain (jo browser support kare) */
@supports (animation-timeline: view()) {
  .reveal { animation: up linear both; animation-timeline: view(); animation-range: entry 0% entry 70%; }
  .line { animation-timeline: view(); animation-range: entry 0% cover 30%; }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::after { animation: none !important; transition: none !important; }
}
`;

const delay = (s) => ({ animationDelay: `${s}s` });

function Lantern({ className, wait = 0 }) {
  return (
    <svg viewBox="0 0 40 130" className={`a-swing ${className}`} style={delay(wait)} aria-hidden="true">
      <path d="M20 0V55" stroke="#f97316" strokeWidth="1.5" />
      <path d="M10 68 20 55 30 68Z" fill="#f97316" />
      <rect x="9" y="68" width="22" height="34" rx="4" fill="#fff7ed" stroke="#f97316" strokeWidth="3" />
      <path d="M20 68v34" stroke="#f97316" strokeWidth="2" />
      <path d="M11 102h18l-9 14Z" fill="#f97316" />
    </svg>
  );
}

export default async function Home({ searchParams }) {
  const ur = (await searchParams)?.lang === "ur";
  const t = (key) => words[key]?.[ur ? 1 : 0] ?? key;
  const user = await getSessionUser();
  const panel = !user ? "/login" : user.role === "superadmin" ? "/superadmin" : "/dashboard";
  const wa = `https://wa.me/${info.whatsapp}`;

  return (
    <div dir={ur ? "rtl" : "ltr"} lang={ur ? "ur" : "en"} className="min-h-screen bg-white text-slate-700">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <header className="a-down sticky top-0 z-20 border-b border-orange-500/30 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:gap-3 sm:px-5 sm:py-3">
          <a href="#" className="flex items-center gap-3 font-extrabold text-slate-900">
            <span className="h-10 w-10 rounded-full border-2 sm:h-12 sm:w-12 border-orange-500 bg-cover bg-center" style={{ backgroundImage: `url(${info.logo})` }} />
            {t("siteShort")}
          </a>
          <nav className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[13px] sm:w-auto sm:justify-start sm:gap-5 sm:text-sm font-semibold text-slate-900">
            {menu.map((id) => <a key={id} href={`#${id}`} className="navlink transition-colors hover:text-orange-500">{t(id)}</a>)}
            <div className={`absolute top-3 flex items-center gap-2 sm:static ${ur ? "left-4" : "right-4"}`}>
              <Link href={ur ? "?lang=en" : "?lang=ur"} scroll={false} className="rounded-full border-2 border-orange-500 px-3 py-1 text-orange-500 transition hover:bg-orange-50">{ur ? "English" : "اردو"}</Link>
              <Link href={panel} className="rounded-full bg-orange-500 px-4 py-1.5 text-white transition hover:scale-105 hover:bg-orange-600">{user ? t("dashboardLink") : t("login")}</Link>
            </div>
          </nav>
        </div>
      </header>

      {/* ===== Hero: tasveer background mein ===== */}
      <section className="relative flex lg:min-h-[calc(100vh-76px)] items-center overflow-hidden bg-slate-900 text-white">
        <div className="a-zoom absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${info.photo})` }} />
        <div className={`absolute inset-0 from-slate-950/95 via-slate-950/75 to-slate-950/40 ${ur ? "bg-gradient-to-l" : "bg-gradient-to-r"}`} />
        <div className="a-glow pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-orange-500/30 blur-3xl" />
        <div className={`pointer-events-none absolute top-0 hidden gap-4 md:flex ${ur ? "left-8" : "right-8"}`}>
          <Lantern className="h-24" /><Lantern className="h-32" wait={-1.3} /><Lantern className="h-44" wait={-2.6} />
        </div>

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-24 pt-10 sm:px-5 lg:grid-cols-5 lg:pb-32 lg:pt-16">
          <div className="min-w-0 lg:col-span-3">
            <p dir="rtl" className={`a-up text-2xl sm:text-4xl leading-loose text-orange-500 ${ur ? "text-right" : "text-left"}`}>{info.arabic}</p>
            <h1 style={delay(0.15)} className="a-up text-3xl font-extrabold leading-tight drop-shadow-lg sm:text-5xl lg:text-6xl">{t("siteName")}</h1>
            <p style={delay(0.3)} className="a-up mt-5 inline-block rounded-full border border-orange-500/60 bg-orange-500/15 px-4 py-2 text-sm font-bold backdrop-blur">{t("affiliation")}</p>
            <p style={delay(0.45)} className="a-up mt-5 text-base leading-7 sm:text-lg sm:leading-8 text-slate-200">{t("intro")}</p>
            <div style={delay(0.6)} className="a-up mt-8 flex flex-col gap-3 text-center text-sm font-bold sm:flex-row sm:gap-4">
              <a href="#admissions" className="shine rounded-full bg-orange-500 px-8 py-4 text-white shadow-xl shadow-orange-500/40 transition hover:-translate-y-1 hover:bg-orange-600">{t("applyAdmission")}</a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-white/70 bg-white/10 px-8 py-4 text-white backdrop-blur transition hover:-translate-y-1 hover:bg-white hover:text-orange-500">{t("askWhatsapp")}</a>
            </div>
          </div>

          <div className="a-pop hidden lg:col-span-2 lg:block">
            <div className="a-float mx-auto max-w-sm rounded-3xl border border-white/20 bg-white/10 p-8 text-center shadow-2xl backdrop-blur-md">
              <div className="relative mx-auto h-40 w-40">
                <div className="a-spin absolute -inset-3 rounded-full border-2 border-dashed border-orange-500" />
                <div className="relative h-full w-full rounded-full border-4 border-white bg-white bg-cover bg-center" style={{ backgroundImage: `url(${info.logo})` }} />
              </div>
              <p dir="rtl" className="mt-8 text-2xl font-bold leading-loose">أنس بن النضر</p>
              <ul className="mt-4 grid grid-cols-2 gap-3 text-sm font-semibold">
                {info.departments.map(([name]) => (
                  <li key={name} className="rounded-xl border border-white/15 bg-white/10 py-3 transition hover:border-orange-500 hover:bg-orange-500">{t(name)}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <a href="#about" aria-label={t("scrollDown")} className="a-bob absolute bottom-20 left-1/2 hidden -translate-x-1/2 text-3xl text-orange-500 md:block">↓</a>
      </section>

      {/* ===== Facts: hero ke upar charhe hue cards ===== */}
      <dl className="relative z-10 mx-auto -mt-14 grid max-w-6xl gap-3 px-4 sm:grid-cols-3 sm:gap-4 sm:px-5">
        {[[t("established"), info.year[ur ? 1 : 0]], [t("classesOffered"), t("classesList")], [t("registration"), info.registration]].map(([k, v], i) => (
          <div key={k} className="a-up" style={delay(0.75 + i * 0.12)}>
            <div className="h-full rounded-2xl border-b-4 border-orange-500 bg-white p-4 text-center shadow-xl sm:p-6 transition hover:-translate-y-2">
              <dt className="text-xs font-bold uppercase tracking-widest text-orange-500">{k}</dt>
              <dd className="mt-2 break-words text-base font-extrabold sm:text-lg text-slate-900">{v}</dd>
            </div>
          </div>
        ))}
      </dl>

      <main>
        <section id="about" className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-20">
          <div className="reveal grid items-center gap-12 md:grid-cols-2">
            <div className="relative">
              <div className="relative aspect-video rounded-3xl bg-cover bg-center shadow-2xl" style={{ backgroundImage: `url(${info.photo}), linear-gradient(135deg,#ffedd5,#ffffff)` }} />
            </div>
            <div>
              <h2 className={title}>{t("about")}<span className="line" /></h2>
              <p className="leading-8">{t("aboutText")}</p>
            </div>
          </div>
        </section>

        <section id="education" className="pattern py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-5">
            <h2 className={title}>{t("education")}<span className="line" /></h2>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
              {info.departments.map(([name, text], i) => (
                <div key={name} className="reveal w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
                  <div className="group relative h-full overflow-hidden rounded-3xl bg-white p-6 shadow-lg sm:p-8 transition duration-300 hover:-translate-y-3 hover:shadow-2xl hover:shadow-orange-500/30">
                    <span className="absolute inset-x-0 top-0 h-1.5 origin-left scale-x-0 bg-orange-500 transition-transform duration-500 group-hover:scale-x-100" />
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-xl font-extrabold text-white transition duration-500 group-hover:rotate-12">{i + 1}</span>
                    <h3 className="mt-5 text-xl font-bold text-slate-900 transition-colors group-hover:text-orange-500">{t(name)}</h3>
                    <p className="mt-2 leading-7">{t(text)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="admissions" className="bg-orange-50/60 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-5">
            <div className="reveal text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-500">{t("joinUs")}</p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">{t("admissions")}</h2>
              <p className="mt-3">{t("chooseDepartment")}</p>
            </div>

            <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
              {[["openNow", "openNowSub", true], ["fromShawwal", "fromShawwalSub", false]].map(([heading, sub, isOpen]) => (
                <div key={heading} className="reveal overflow-hidden rounded-3xl border border-orange-500/20 bg-white shadow-xl shadow-orange-500/10">
                  <div className={`flex items-center gap-3 px-5 py-5 sm:px-7 ${isOpen ? "bg-orange-500 text-white" : "bg-slate-900 text-white"}`}>
                    <span className="relative flex h-3 w-3 shrink-0">
                      {isOpen && <span className="absolute inset-0 animate-ping rounded-full bg-white" />}
                      <span className={`relative h-3 w-3 rounded-full ${isOpen ? "bg-white" : "bg-orange-500"}`} />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold">{t(heading)}</h3>
                      <p className="text-sm opacity-90">{t(sub)}</p>
                    </div>
                  </div>
                  <ul className="divide-y divide-slate-100">
                    {info.admissions.filter((row) => row[2] === isOpen).map(([name, need]) => (
                      <li key={name} className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-orange-50 sm:px-7">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">{t(name)}</p>
                          {need && <p className="mt-1 text-sm text-slate-500">{t("requirement")}: {t(need)}</p>}
                        </div>
                        <a href={`${wa}?text=${encodeURIComponent(`${t("admissionMessage")} ${t(name)}`)}`} target="_blank" rel="noopener noreferrer" aria-label={`${t("apply")}: ${t(name)}`} className="shrink-0 rounded-full border-2 border-orange-500 px-4 py-1.5 text-sm font-bold text-orange-500 transition hover:bg-orange-500 hover:text-white">{t("apply")}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="reveal mt-8 rounded-2xl border border-dashed border-orange-500 bg-white p-5 text-center font-semibold text-slate-900">{t("feesNote")}</p>
          </div>
        </section>

        <section id="contact" className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-20">
          <h2 className={title}>{t("contact")}<span className="line" /></h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="reveal">
              <div className="h-full rounded-2xl border-s-4 border-orange-500 bg-orange-50/60 p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-500">{t("addressLabel")}</p>
                <p className="mt-2 text-lg font-bold text-slate-900">{info.address[ur ? 1 : 0]}</p>
              </div>
            </div>
            <div className="reveal">
              <div className="h-full rounded-2xl border-s-4 border-orange-500 bg-orange-50/60 p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-500">{t("phoneLabel")}</p>
                {info.phones.map((n) => (
                  <a key={n} href={`tel:${n.replace(/-/g, "")}`} dir="ltr" className={`mt-2 block text-lg font-bold text-slate-900 hover:text-orange-500 ${ur ? "text-right" : "text-left"}`}>{n}</a>
                ))}
              </div>
            </div>
            <div className="reveal">
              <div className="h-full rounded-2xl border-s-4 border-orange-500 bg-orange-50/60 p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-500">{t("email")}</p>
                <a href={`mailto:${info.email}`} className="mt-2 block break-all font-bold text-slate-900 hover:text-orange-500">{info.email}</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-4 border-orange-500 bg-white px-4 pb-20 pt-6 text-center text-sm text-slate-900 sm:pb-6">{t("siteName")}</footer>

      <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="a-ring fixed bottom-4 right-4 z-30 flex h-12 w-12 sm:bottom-6 sm:right-6 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white transition hover:scale-110">WA</a>
    </div>
  );
}