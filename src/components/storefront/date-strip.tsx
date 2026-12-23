const BN_MONTHS = [
  "বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন",
  "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র",
];
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const toBn = (value: number) => String(value).replace(/\d/g, (c) => BN_DIGITS[Number(c)]);

function dhakaParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** Bengali (Bangabda) date under the Bangladesh calendar rules: the year starts on 14 April. */
function bengaliDate(y: number, m: number, d: number) {
  const startYear = m > 4 || (m === 4 && d >= 14) ? y : y - 1;
  const febYear = startYear + 1;
  const leap = febYear % 4 === 0 && (febYear % 100 !== 0 || febYear % 400 === 0);
  const lengths = [31, 31, 31, 31, 31, 30, 30, 30, 30, 30, leap ? 30 : 29, 30];
  let diff = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(startYear, 3, 14)) / 86_400_000);
  let month = 0;
  while (diff >= lengths[month]) {
    diff -= lengths[month];
    month += 1;
  }
  return { year: startYear - 593, month, day: diff + 1 };
}

function buildLine(now: Date) {
  const gregorian = new Intl.DateTimeFormat("bn-BD", {
    timeZone: "Asia/Dhaka",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const { y, m, d } = dhakaParts(now);
  const b = bengaliDate(y, m, d);
  const bengali = `${toBn(b.day)} ${BN_MONTHS[b.month]} ${toBn(b.year)} বঙ্গাব্দ`;

  // Hardcoded Bangla Hijri month names: the bn locale month name from Intl
  // is wrong/inconsistent on some mobile browsers, so take only the numbers.
  const HIJRI_MONTHS = [
    "মহররম", "সফর", "রবিউল আউয়াল", "রবিউস সানি",
    "জমাদিউল আউয়াল", "জমাদিউস সানি", "রজব", "শাবান",
    "রমজান", "শাওয়াল", "জিলকদ", "জিলহজ",
  ];
  const hijriParts = new Intl.DateTimeFormat("en-u-ca-islamic", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(now);
  const hp = (type: string) => Number(hijriParts.find((part) => part.type === type)?.value ?? 0);
  const hijri = `${toBn(hp("day"))} ${HIJRI_MONTHS[hp("month") - 1]} ${toBn(hp("year"))} হিজরি`;

  return `${gregorian}  |  ${bengali}  |  ${hijri}  |`;
}

/**
 * Slim live date bar at the very top of the page — the same strip as
 * travel.bgd26.com: today's date in the Gregorian, Bangla (Bangabda) and
 * Hijri calendars on Bangladesh time, scrolling right to left.
 * Server-rendered (no client JavaScript) on the twin-track marquee pattern.
 */
export function DateStrip() {
  const line = buildLine(new Date());

  const track = (ariaHidden: boolean) => (
    <div
      aria-hidden={ariaHidden || undefined}
      className="ds-track flex min-w-full shrink-0 items-center justify-around py-1.5"
    >
      {[0, 1, 2].map((i) => (
        <span key={i} className="whitespace-nowrap px-2">
          {line}
        </span>
      ))}
    </div>
  );

  return (
    <div style={{ background: "#052e1b", color: "#ffffff" }} className="overflow-hidden">
      <style>{`
        @keyframes ds-scroll { to { transform: translateX(-100%); } }
        .ds-track { animation: ds-scroll 45s linear infinite; }
        .ds-wrap:hover .ds-track, .ds-wrap:active .ds-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .ds-track { animation: none; } }
      `}</style>
      <div className="ds-wrap flex text-[11px] font-medium sm:text-[11.5px]">
        {track(false)}
        {track(true)}
      </div>
    </div>
  );
}
