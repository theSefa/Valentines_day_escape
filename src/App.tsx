import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

type Pos = { x: number; y: number };

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function randomBetween(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function makeIcs({
  title,
  description,
  startISO,
  endISO,
}: {
  title: string;
  description: string;
  startISO: string;
  endISO: string;
}) {
  const dt = (iso: string) => iso.replace(/[-:]/g, "").replace(".000Z", "Z");
  const uid = `${crypto.randomUUID()}@valentine.local`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Valentine//CuteInvite//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dt(new Date().toISOString())}`,
    `DTSTART:${dt(startISO)}`,
    `DTEND:${dt(endISO)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description.replace(/\n/g, "\\n")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function downloadTextFile(filename: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function FloatingHearts() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        left: randomBetween(4, 96),
        top: randomBetween(6, 92),
        size: randomBetween(14, 30),
        delay: randomBetween(0, 2.2),
        opacity: randomBetween(0.25, 0.6),
        rotate: randomBetween(-18, 18),
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {hearts.map((h) => (
        <div
          key={h.id}
          className="floaty absolute select-none"
          style={{
            left: `${h.left}%`,
            top: `${h.top}%`,
            fontSize: `${h.size}px`,
            opacity: h.opacity,
            transform: `rotate(${h.rotate}deg)`,
            animationDelay: `${h.delay}s`,
          }}
        >
          💗
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const reduceMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);

  const [step, setStep] = useState<"ask" | "yes">("ask");
  const [noAttempts, setNoAttempts] = useState(0);
  const [noPos, setNoPos] = useState<Pos>({ x: 0, y: 0 });
  const [hasPlacedNo, setHasPlacedNo] = useState(false);
  const [photoAvailable, setPhotoAvailable] = useState(true);

  const yesPhoto = "/yes-photo.jpg"; // place your photo in public/yes-photo.jpg

  useEffect(() => {
    if (!stageRef.current || !noBtnRef.current || hasPlacedNo) return;

    const stage = stageRef.current.getBoundingClientRect();
    const btn = noBtnRef.current.getBoundingClientRect();

    const x = clamp(stage.width * 0.56, 12, stage.width - btn.width - 12);
    const y = clamp(stage.height * 0.62, 12, stage.height - btn.height - 12);
    setNoPos({ x, y });
    setHasPlacedNo(true);
  }, [hasPlacedNo]);

  function dodge(pointerX: number, pointerY: number) {
    if (!stageRef.current || !noBtnRef.current) return;

    const stage = stageRef.current.getBoundingClientRect();
    const btn = noBtnRef.current.getBoundingClientRect();

    const btnCenterX = btn.left + btn.width / 2;
    const btnCenterY = btn.top + btn.height / 2;

    const dx = btnCenterX - pointerX;
    const dy = btnCenterY - pointerY;
    const dist = Math.hypot(dx, dy);

    const dangerRadius = 90;
    if (dist > dangerRadius) return;

    const maxX = stage.width - btn.width - 12;
    const maxY = stage.height - btn.height - 12;

    const awayX =
      pointerX < stage.left + stage.width / 2
        ? randomBetween(stage.width * 0.55, maxX)
        : randomBetween(12, stage.width * 0.45);

    const awayY =
      pointerY < stage.top + stage.height / 2
        ? randomBetween(stage.height * 0.55, maxY)
        : randomBetween(12, stage.height * 0.45);

    setNoPos({
      x: clamp(awayX, 12, maxX),
      y: clamp(awayY, 12, maxY),
    });

    setNoAttempts((n) => n + 1);
  }

  const rafRef = useRef<number | null>(null);
  function onPointerMove(e: React.PointerEvent) {
    if (reduceMotion) return;
    if (rafRef.current) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      dodge(e.clientX, e.clientY);
    });
  }

  const yesScale = useMemo(() => clamp(1 + noAttempts * 0.06, 1, 1.35), [noAttempts]);

  function handleDownloadInvite() {
    const start = new Date();
    start.setDate(start.getDate() + 1);
    start.setHours(19, 0, 0, 0);

    const end = new Date(start);
    end.setHours(22, 0, 0, 0);

    const ics = makeIcs({
      title: "Valentine’s Date 💖",
      description: "A cute little date invite.\nDress code: adorable.\nMood: unlimited.",
      startISO: start.toISOString(),
      endISO: end.toISOString(),
    });

    downloadTextFile("valentines-date.ics", ics, "text/calendar");
  }

  return (
    <div className="bg-valentine noise relative min-h-screen overflow-hidden">
      <FloatingHearts />

      <div className="relative mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4 py-10">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
          animate={reduceMotion ? {} : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <div className="relative mx-auto w-full max-w-2xl rounded-[28px] p-[1.5px] shadow-[0_22px_70px_rgba(255,20,147,0.18)] shimmer-border">
            <div className="relative rounded-[26px] bg-white/80 backdrop-blur-xl">
              <div className="flex items-center justify-between px-6 py-5">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💌</span>
                  <span className="text-sm font-medium text-zinc-700">Valentine’s Protocol</span>
                </div>
                <div className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                  v1.0 • Cute Mode
                </div>
              </div>

              <div className="px-6 pb-7">
                <AnimatePresence mode="wait">
                  {step === "ask" ? (
                    <motion.div
                      key="ask"
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
                      exit={reduceMotion ? {} : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.35 }}
                    >
                      <div className="mb-5 rounded-2xl bg-gradient-to-b from-rose-50 to-pink-50 px-5 py-6 ring-1 ring-rose-100">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-zinc-700 ring-1 ring-rose-100">
                          <span>✨</span>
                          <span>System message:</span>
                          <span className="text-rose-700">you’re adorable</span>
                        </div>

                        <h1 className="text-balance text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
                          Will you be my{" "}
                          <span className="bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                            Valentine
                          </span>
                          ?
                        </h1>

                        <p className="mt-3 max-w-prose text-pretty text-sm leading-relaxed text-zinc-700">
                          No pressure. Just vibes, snacks, and me trying to pretend I’m not nervous. 🫶
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                          <span className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-rose-100">🍓 strawberries</span>
                          <span className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-rose-100">🍿 movie</span>
                          <span className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-rose-100">🌹 flowers</span>
                          <span className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-rose-100">🧁 dessert</span>
                        </div>
                      </div>

                      <div
                        ref={stageRef}
                        onPointerMove={onPointerMove}
                        className="relative h-[220px] overflow-hidden rounded-2xl bg-white/70 p-5 ring-1 ring-rose-100"
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-rose-50/60 via-white/20 to-pink-50/60" />

                        <div className="relative z-10">
                          <div className="mb-4 text-sm font-medium text-zinc-800">
                            Choose wisely. (The UI is very emotionally invested.)
                          </div>

                          <div className="flex items-center gap-3">
                            <motion.button
                              whileHover={reduceMotion ? {} : { y: -1 }}
                              whileTap={reduceMotion ? {} : { scale: 0.98 }}
                              onClick={() => setStep("yes")}
                              style={{ transform: `scale(${yesScale})` }}
                              className="rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(255,20,147,0.25)] ring-1 ring-white/40 transition focus:outline-none focus:ring-4 focus:ring-rose-200"
                            >
                              Yes 💖
                            </motion.button>

                            <div className="text-xs text-zinc-600">
                              {noAttempts === 0
                                ? "You can say no… if you can catch it."
                                : noAttempts < 4
                                ? "Nice try 😭"
                                : noAttempts < 8
                                ? "Okay you’re dedicated."
                                : "At this point… just press Yes 😂"}
                            </div>
                          </div>
                        </div>

                        <motion.button
                          ref={noBtnRef}
                          type="button"
                          onPointerEnter={(e) => !reduceMotion && dodge(e.clientX, e.clientY)}
                          onPointerMove={(e) => !reduceMotion && dodge(e.clientX, e.clientY)}
                          onClick={() => setNoAttempts((n) => n + 1)}
                          animate={reduceMotion ? {} : { x: noPos.x, y: noPos.y }}
                          transition={{ type: "spring", stiffness: 520, damping: 28 }}
                          className="absolute left-0 top-0 z-20 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-800 shadow-[0_12px_30px_rgba(0,0,0,0.08)] ring-1 ring-rose-100 transition hover:-translate-y-[1px] focus:outline-none focus:ring-4 focus:ring-rose-200"
                          aria-label="No"
                        >
                          No 🙃
                        </motion.button>

                        <div className="absolute bottom-4 left-5 right-5 z-10 flex items-center justify-between text-xs text-zinc-500">
                          <span>Tip: try hovering the “No” button.</span>
                          <span className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-rose-100">
                            Attempts: <span className="font-semibold text-zinc-700">{noAttempts}</span>
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-col gap-2 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
                        <span>Made with 💗 and a tiny bit of chaos.</span>
                        <span className="text-zinc-400">PS: “No” is… shy.</span>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="yes"
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
                      exit={reduceMotion ? {} : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.35 }}
                      className="pb-2"
                    >
                      <div className="mb-5 rounded-2xl bg-gradient-to-b from-rose-50 to-pink-50 px-5 py-6 ring-1 ring-rose-100">
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-zinc-700 ring-1 ring-rose-100">
                          <span>✅</span>
                          <span>Decision logged</span>
                        </div>

                        <h2 className="text-balance text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
                          YAY. I’m blushing. 🥹💞
                        </h2>
                        <p className="mt-3 max-w-prose text-pretty text-sm leading-relaxed text-zinc-700">
                          Congratulations, you just unlocked:
                          <span className="font-semibold text-rose-700"> Unlimited forehead kisses</span>, a
                          <span className="font-semibold text-rose-700"> dessert tax</span>, and my best behavior.
                        </p>

                        {photoAvailable ? (
                          <div className="mt-5 overflow-hidden rounded-3xl bg-white/70 ring-1 ring-rose-100 shadow-[0_18px_50px_rgba(255,20,147,0.18)]">
                            <div className="relative">
                              <img
                                src={yesPhoto}
                                alt="Us sharing a kiss on date night"
                                className="aspect-[4/5] w-full object-cover"
                                onError={() => setPhotoAvailable(false)}
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/5" />
                              <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white/90 drop-shadow">
                                <span>Saved for replaying this moment forever.</span>
                                <span className="rounded-full bg-white/30 px-3 py-1 font-semibold text-white">
                                  🥂 Us
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-5 rounded-2xl bg-white/70 px-4 py-3 text-xs text-zinc-600 ring-1 ring-rose-100">
                            Add the photo as <code>public/yes-photo.jpg</code> to display it here. 💗
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap gap-3">
                          <motion.button
                            whileHover={reduceMotion ? {} : { y: -1 }}
                            whileTap={reduceMotion ? {} : { scale: 0.98 }}
                            onClick={handleDownloadInvite}
                            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 shadow-[0_12px_30px_rgba(0,0,0,0.08)] ring-1 ring-rose-100 focus:outline-none focus:ring-4 focus:ring-rose-200"
                          >
                            Download date invite (.ics) 📅
                          </motion.button>

                          <motion.button
                            whileHover={reduceMotion ? {} : { y: -1 }}
                            whileTap={reduceMotion ? {} : { scale: 0.98 }}
                            onClick={() => {
                              setNoAttempts(0);
                              setStep("ask");
                            }}
                            className="rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(255,20,147,0.25)] ring-1 ring-white/40 focus:outline-none focus:ring-4 focus:ring-rose-200"
                          >
                            Replay (for science) 🔁
                          </motion.button>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-white/70 p-5 ring-1 ring-rose-100">
                        <div className="text-sm font-semibold text-zinc-900">Mini itinerary</div>
                        <div className="mt-2 grid gap-3 sm:grid-cols-3">
                          <div className="rounded-xl bg-white/70 p-4 ring-1 ring-rose-100">
                            <div className="text-xs text-zinc-500">Phase 1</div>
                            <div className="mt-1 font-semibold text-zinc-800">Snacks & smiles 🍓</div>
                          </div>
                          <div className="rounded-xl bg-white/70 p-4 ring-1 ring-rose-100">
                            <div className="text-xs text-zinc-500">Phase 2</div>
                            <div className="mt-1 font-semibold text-zinc-800">Movie + cuddle DLC 🍿</div>
                          </div>
                          <div className="rounded-xl bg-white/70 p-4 ring-1 ring-rose-100">
                            <div className="text-xs text-zinc-500">Phase 3</div>
                            <div className="mt-1 font-semibold text-zinc-800">Dessert finale 🧁</div>
                          </div>
                        </div>

                        <div className="mt-4 text-xs text-zinc-500">
                          (If you want, we can swap snacks/movie/dessert for whatever you love most.)
                        </div>
                      </div>

                      {!reduceMotion && (
                        <div className="pointer-events-none relative mt-6 h-16 overflow-hidden">
                          {Array.from({ length: 18 }).map((_, i) => (
                            <motion.div
                              key={i}
                              initial={{
                                opacity: 0,
                                y: 30,
                                x: randomBetween(-260, 260),
                                rotate: randomBetween(-25, 25),
                              }}
                              animate={{ opacity: [0, 1, 1, 0], y: [-8, -36, -64, -92] }}
                              transition={{ duration: 1.6, delay: i * 0.04 }}
                              className="absolute left-1/2 top-10 select-none"
                              style={{ fontSize: randomBetween(14, 24) }}
                            >
                              💗
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-zinc-400">
            Built with Tailwind + Framer Motion • ✨
          </div>
        </motion.div>
      </div>
    </div>
  );
}
