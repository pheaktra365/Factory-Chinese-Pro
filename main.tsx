import React, { useState as state, useEffect as effect } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip } from "recharts";
import {
  LayoutDashboard,
  Map,
  Layers,
  MessagesSquare,
  BookOpen,
  Mic,
  Headphones,
  Languages,
  BriefcaseBusiness,
  BrainCircuit,
  ChartColumn,
  Settings,
  Volume2,
  Heart,
  ArrowRight,
  Flame,
  Factory,
  ChevronRight,
  Clock3,
  Check,
  Menu,
  X,
  Bot,
  Sun,
  Moon,
  CalendarCheck,
  GraduationCap,
  Shield,
  Search,
} from "lucide-react";
import { pinyin } from "pinyin-pro";
import { words, cats, talks, grammar, jobs, questions } from "./course.json";
import scene from "./scene.svg";
import "./style.css";
if (
  "serviceWorker" in navigator &&
  location.protocol.startsWith("http") &&
  !import.meta.env.DEV
)
  navigator.serviceWorker.register("./sw.js");
const names = [
  "Dashboard",
  "Learning path",
  "Vocabulary",
  "Conversations",
  "Grammar",
  "Speaking",
  "Listening",
  "Interpreter",
  "Job interview",
  "Quiz center",
  "AI teacher",
  "Study plan",
  "Progress",
  "Settings",
  "Admin",
];
const zh =
  "主页 学习路线 词汇 对话 语法 口语 听力 口译 面试 测验 智能老师 学习计划 进度 设置 管理".split(
    " ",
  );
const km =
  "ផ្ទាំងដើម ផ្លូវសិក្សា វាក្យសព្ទ សន្ទនា វេយ្យាករណ៍ និយាយ ស្តាប់ បកប្រែ សម្ភាសន៍ តេស្ត គ្រូAI ផែនការ វឌ្ឍនភាព ការកំណត់ គ្រប់គ្រង".split(
    " ",
  );
const icons = [
  LayoutDashboard,
  Map,
  Layers,
  MessagesSquare,
  BookOpen,
  Mic,
  Headphones,
  Languages,
  BriefcaseBusiness,
  BrainCircuit,
  Bot,
  CalendarCheck,
  ChartColumn,
  Settings,
  Shield,
];
const levels = [
  "First words",
  "Daily life",
  "Workplace conversation",
  "Factory Chinese",
  "Professional Chinese",
  "Interpreting",
];
const day = (n = 0) => {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
};
const shuffle = (a: any[]) =>
  a
    .map((v) => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map((v) => v[1]);
const initial = {
  name: "Pheaktra",
  lang: 0,
  dark: false,
  level: 3,
  lesson: 10,
  goal: 90,
  speed: 1,
  limit: 10,
  days: {},
  cards: {},
  done: {},
  history: [],
  exams: [],
  chat: [],
  attempts: [],
  custom: [],
};
let d: any = JSON.parse(localStorage.factory || "null") || initial;
let token = "",
  rec: any,
  stream: any,
  last = Date.now();
const save = () => (localStorage.factory = JSON.stringify(d));
function say(z: string, s = d.speed) {
  if (!window.speechSynthesis)
    return alert(
      "Speech unavailable. Try Chrome or Safari with a Chinese voice.",
    );
  speechSynthesis.cancel();
  let u = new SpeechSynthesisUtterance(z);
  u.lang = "zh-CN";
  u.rate = s;
  u.onerror = (e) => {
    if (!["canceled", "interrupted"].includes(e.error))
      alert("Please install a Mandarin voice in device settings.");
  };
  speechSynthesis.speak(u);
}
const audio = (z: string, s?: number) => (
  <button
    className="sound"
    aria-label={"Listen " + z}
    onClick={() => say(z, s)}
  >
    <Volume2 size={18} />
    {s ? "0.6×" : ""}
  </button>
);
async function api(path: string, body?: any) {
  const r = await fetch("/api/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!r.ok)
    throw Error(
      "Request failed (" +
        r.status +
        "). Check your login, server and permissions.",
    );
  if (path === "auth/register" && r.status === 200) return {};
  if (!r.headers.get("content-type")?.includes("json"))
    throw Error("Start the included API server to use online features.");
  return r.json();
}
function App() {
  const [page, P] = state(0),
    [open, O] = state(false),
    [, tick] = state(0),
    [query, Q] = state(""),
    [filter, F] = state("All"),
    [idx, I] = state(0),
    [flip, B] = state(false),
    [hide, H] = state(false),
    [role, R] = state("Both"),
    [input, U] = state(""),
    [url, A] = state(""),
    [recording, M] = state(false),
    [quiz, T] = state<any>(null),
    [msg, N] = state(""),
    [actor, C] = state("Manager"),
    [mode, D] = state("Intermediate"),
    [reverse, V] = state(false),
    [admin, J] = state(""),
    [busy, Y] = state(false);
  const redraw = () => {
    save();
    tick((x) => x + 1);
  };
  const t = [names, km, zh][d.lang],
    tr = (en, k, z) => [en, k, z][d.lang],
    today = (d.days[day()] ??= { seconds: 0, checks: {}, time: {} });
  const go = (p: number, i = 0) => {
    if (recording) rec.stop();
    window.speechSynthesis?.cancel();
    P(p);
    I(i);
    B(false);
    H(p === 6 || p === 7);
    R("Both");
    U("");
    Q("");
    F("All");
    O(false);
    N("");
    T(null);
    last = Date.now();
    window.scrollTo(0, 0);
    redraw();
  };
  effect(() => {
    let id = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - last < 120000 &&
        page > 0 &&
        page < 11
      ) {
        today.seconds++;
        today.time[page] = (today.time[page] || 0) + 1;
        redraw();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [page, day()]);
  async function record() {
    if (recording) {
      rec.stop();
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      rec = new MediaRecorder(stream);
      let parts: any[] = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((x) => x.stop());
        A(URL.createObjectURL(new Blob(parts, { type: rec.mimeType })));
        M(false);
      };
      rec.start();
      M(true);
      let r = rec;
      setTimeout(() => {
        if (r.state === "recording") r.stop();
      }, 60000);
    } catch {
      stream?.getTracks().forEach((x) => x.stop());
      alert("Allow microphone access on HTTPS or localhost.");
    }
  }
  const recorder = (
    <div className="row">
      <button className="primary" onClick={record}>
        <Mic />
        {recording ? "Stop" : "Record · 60s"}
      </button>
      {url && <audio controls src={url} />}
    </div>
  );
  const all = [...words, ...d.custom],
    card = (w: any) => d.cards[w.z] || {},
    due = (w) => card(w).due <= Date.now(),
    master = (w) => card(w).n >= 3;
  const filtered = all
    .filter(
      (w) =>
        (filter === "All" ||
          filter === w.cat ||
          (filter === "Saved" && card(w).fav) ||
          (filter === "Review" && due(w)) ||
          (filter === "Difficult" && card(w).hard) ||
          (filter === "Today" && (!card(w).n || due(w)))) &&
        [w.z, w.k, w.e, w.p, w.p.normalize("NFD").replace(/\p{M}/gu, "")]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .slice(0, filter === "Today" ? d.limit : Infinity);
  const w = filtered[idx % filtered.length],
    lesson = talks[d.lesson],
    lv = Math.floor(d.lesson / 5) + 1;
  const star = (w) => (
    <button
      aria-label="Favorite"
      onClick={() => {
        d.cards[w.z] = { ...card(w), fav: !card(w).fav };
        redraw();
      }}
    >
      <Heart color="#ea6956" fill={card(w).fav ? "#ea6956" : "none"} />
    </button>
  );
  function review(ok: boolean) {
    let n = ok ? (card(w).n || 0) + 1 : 0;
    d.cards[w.z] = {
      ...card(w),
      n,
      hard: !ok,
      due: Date.now() + 86400000 * [0, 1, 3, 7, 14, 30][Math.min(n, 5)],
    };
    d.history.unshift([day(), w.z, ok]);
    I(filter === "Today" || (filter === "Review" && ok) ? 0 : idx + 1);
    B(false);
    redraw();
  }
  const speed = (
    <label>
      Speed{" "}
      <select
        value={d.speed}
        onChange={(e) => {
          d.speed = +e.target.value;
          redraw();
        }}
      >
        {[0.5, 0.75, 1, 1.25, 1.5, 2].map((x) => (
          <option key={x} value={x}>
            {x}×
          </option>
        ))}
      </select>
    </label>
  );
  const tasks = [2, 6, 5, 4, 3, 7],
    mins = [15, 15, 25, 10, 15, 10],
    min = Math.floor(today.seconds / 60),
    pct = Math.min(100, Math.round((today.seconds / 60 / d.goal) * 100));
  const week = Array.from({ length: 7 }, (_, i) => ({
    name: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString("en", {
      weekday: "short",
    }),
    minutes: +((d.days[day(i - 6)]?.seconds || 0) / 60).toFixed(1),
  }));
  let streak = 0;
  for (let i = today.seconds ? 0 : 1; d.days[day(-i)]?.seconds; i++) streak++;
  const plan = (
    <section>
      <div className="between">
        <h3>{tr("Daily goal", "គោលដៅថ្ងៃនេះ", "今日目标")}</h3>
        <button onClick={() => go(13)}>
          <Settings size={17} />
        </button>
      </div>
      <div className="row goal">
        <div
          className="ring"
          style={{
            background: "conic-gradient(#06996d " + pct + "%,var(--soft) 0)",
          }}
        >
          <b>{pct}%</b>
        </div>
        <div>
          <strong>
            {min} <small>/ {d.goal} min</small>
          </strong>
          <p>{tr("Study time today", "ពេលរៀនថ្ងៃនេះ", "今日学习时间")}</p>
        </div>
      </div>
      <hr />
      <div className="between">
        <h3>{tr("Today's plan", "ផែនការថ្ងៃនេះ", "今日计划")}</h3>
        <small>{tasks.filter((p) => today.checks[p]).length}/6</small>
      </div>
      {tasks.map((p, i) => (
        <div key={p} className="task">
          <input
            type="checkbox"
            checked={!!today.checks[p]}
            onChange={() => {
              today.checks[p] = !today.checks[p];
              redraw();
            }}
          />
          <button onClick={() => go(p)}>{t[p]}</button>
          <small>{Math.round((mins[i] * d.goal) / 90)} min</small>
        </div>
      ))}
    </section>
  );
  const chart = (
    <section>
      <div className="between">
        <h3>{tr("Study activity", "សកម្មភាពសិក្សា", "学习记录")}</h3>
        <small>7 days · min</small>
      </div>
      <ResponsiveContainer width="100%" height={145}>
        <BarChart data={week}>
          <XAxis
            dataKey="name"
            fontSize={11}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip />
          <Bar
            dataKey="minutes"
            fill="#0aa57a"
            radius={[5, 5, 5, 5]}
            background={{ fill: "#83b8a51c", radius: 5 }}
            barSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
  const jump = (p: number, i = 0) => {
    let Icon = icons[p];
    return (
      <button
        className={"nav " + (page === p ? "active" : "")}
        key={p}
        onClick={() => go(p, i)}
      >
        <Icon />
        {t[p]}
      </button>
    );
  };
  const pick = (j: number) => {
    d.lesson = j;
    go(3);
  };
  const list = (
    <section>
      <h3>{t[3]}</h3>
      {talks.map((a, i) => (
        <button
          className={"line " + (d.lesson === i ? "selected" : "")}
          key={i}
          onClick={() => pick(i)}
        >
          <small>{i + 1}</small>
          {a.title}
          {d.done[i] ? <Check /> : <ChevronRight />}
        </button>
      ))}
    </section>
  );
  const pageTitle = (s: string) => <h2>{s}</h2>;
  const opt = (a: string[], v: string, fn: any) => (
    <select value={v} onChange={(e) => fn(e.target.value)}>
      {a.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
  const quick = (p: number, sub: string, color: string) => {
    let Icon = icons[p];
    return (
      <button className="quick" onClick={() => go(p)}>
        <span style={{ background: color + "19", color }}>
          <Icon size={23} />
        </span>
        <b>{t[p]}</b>
        <small>{sub}</small>
      </button>
    );
  };
  const watch = (i: number) => {
    d.lesson = (i + 30) % 30;
    B(false);
    U("");
    redraw();
  };
  const controls = (n: number) => (
    <div className="row">
      <button
        onClick={() => {
          I((idx + n - 1) % n);
          B(false);
          U("");
        }}
      >
        ← Prev
      </button>
      {idx + 1} / {n}
      <button
        className="primary"
        onClick={() => {
          I((idx + 1) % n);
          B(false);
          U("");
        }}
      >
        Next →
      </button>
    </div>
  );
  function start(type: string, n: number) {
    let bank = questions.map((q, i) => ({
      q: q.prompt,
      a: q.answer,
      o: shuffle(q.options),
      exp: words[i].p + " · " + words[i].e,
      l: words[i].l,
    }));
    if (type === "Placement")
      bank = levels.flatMap((_, i) =>
        shuffle(bank.filter((x) => x.l === i + 1)).slice(0, 3),
      );
    else if (type === "Grammar")
      bank = grammar.map(([name, form, help, ex]) => {
        let a = name.split(/[… ]/)[0];
        return {
          q: ex.replace(a, "___"),
          a,
          o: shuffle([
            a,
            ...shuffle(
              ["把", "了", "过", "因为", "越来越", "得", "比", "在"].filter(
                (x) => x !== a,
              ),
            ).slice(0, 3),
          ]),
          exp: form + " · " + help,
          l: 1,
        };
      });
    else if (type === "Conversation")
      bank = talks.map((a) => ({
        q: a.lines[0].z,
        a: a.lines[0].k,
        o: shuffle([
          a.lines[0].k,
          ...shuffle(talks.filter((b) => b !== a))
            .slice(0, 3)
            .map((b) => b.lines[0].k),
        ]),
        exp: a.lines[0].e,
        l: 1,
      }));
    else bank = shuffle(bank);
    go(9);
    T({ type, bank: bank.slice(0, n), answers: [], i: 0 });
  }
  const q = quiz?.bank[quiz.i],
    ans = quiz?.answers[quiz.i],
    score = quiz?.bank.filter((x, i) => x.a === quiz.answers[i]).length;
  const act = async (fn: any) => {
    Y(true);
    N("");
    try {
      await fn();
      redraw();
    } catch (e: any) {
      N(e.message);
    } finally {
      Y(false);
    }
  };
  const nav = (
    <aside className={open ? "show" : ""}>
      <button className="brand" onClick={() => go(0)}>
        <i>
          <Factory size={25} />
        </i>
        <div>
          Factory Chinese <em>PRO</em>
          <small>工 厂 汉 语</small>
        </div>
      </button>
      {names.map((a, p) => (
        <React.Fragment key={p}>
          {[1, 5, 11].includes(p) && (
            <label>
              {p === 1 ? "LEARN" : p === 5 ? "PRACTICE" : "PERSONAL"}
            </label>
          )}
          {jump(p)}
        </React.Fragment>
      ))}
    </aside>
  );
  return (
    <div
      className={d.dark ? "dark app" : "app"}
      onPointerDown={() => (last = Date.now())}
      onKeyDown={() => (last = Date.now())}
    >
      {nav}
      {open && <div className="shade" onClick={() => O(false)} />}
      <main>
        <header>
          <div className="row">
            <button className="mobile" onClick={() => O(true)}>
              <Menu />
            </button>
            <b>{t[page]}</b>
          </div>
          <div className="row">
            <span className="fire">
              <Flame size={18} fill="#ff9156" />
              {streak}
            </span>
            {opt(
              ["EN", "ខ្មែរ", "中文"],
              ["EN", "ខ្មែរ", "中文"][d.lang],
              (x) => {
                d.lang = ["EN", "ខ្មែរ", "中文"].indexOf(x);
                redraw();
              },
            )}
            <button
              aria-label="Theme"
              onClick={() => {
                d.dark = !d.dark;
                redraw();
              }}
            >
              {d.dark ? <Sun /> : <Moon />}
            </button>
            <button className="avatar" onClick={() => go(13)}>
              {d.name.slice(0, 1)}
            </button>
          </div>
        </header>
        <article>
          {page !== 0 && <h1>{t[page]}</h1>}
          {page === 0 && (
            <>
              <h1>
                {tr("Welcome back, ", "សូមស្វាគមន៍ ", "欢迎回来，")}
                {d.name}!
              </h1>
              <p className="intro">
                {tr(
                  "Ready to practice your workplace Mandarin?",
                  "តោះហាត់និយាយភាសាចិនសម្រាប់ការងារ។",
                  "一起练习职场汉语吧。",
                )}
              </p>
              <div className="columns">
                <div className="stack">
                  <div className="hero">
                    <img src={scene} />
                    <div className="relative">
                      <label>
                        LEVEL {lv}　 /　 LESSON{" "}
                        {String(d.lesson + 1).padStart(2, "0")}
                      </label>
                      <h2>{lesson.title}</h2>
                      <p>{lesson.lines[0].z}</p>
                      <div className="row">
                        <Clock3 size={16} /> 5 min　{" "}
                        <MessagesSquare size={16} /> {lesson.lines.length} lines
                      </div>
                      <button className="primary" onClick={() => go(3)}>
                        {tr("Continue learning", "បន្តរៀន", "继续学习")}{" "}
                        <ArrowRight />
                      </button>
                    </div>
                  </div>
                  <h2>{tr("Quick practice", "ហាត់រៀន", "快速练习")}</h2>
                  <div className="tiles">
                    {quick(2, "Flashcards", "#008864")}
                    {quick(5, "Speak aloud", "#ea6949")}
                    {quick(6, "Dictation", "#7460d1")}
                    {quick(9, "Test yourself", "#2585c7")}
                  </div>
                  <section>
                    <div className="between">
                      <h3>
                        {tr("Today's vocabulary", "ពាក្យថ្ងៃនេះ", "今日词汇")}
                      </h3>
                      <button className="link" onClick={() => go(2)}>
                        View all <ArrowRight size={16} />
                      </button>
                    </div>
                    {words
                      .filter((x) => x.l === lv)
                      .slice(
                        (new Date().getDate() * 3) %
                          Math.max(
                            1,
                            words.filter((x) => x.l === lv).length - 3,
                          ),
                      )
                      .slice(0, 4)
                      .map((a) => (
                        <div className="word" key={a.z}>
                          {audio(a.z)}
                          <b>{a.z}</b>
                          <span>{a.p}</span>
                          <span>{a.k}</span>
                          {star(a)}
                        </div>
                      ))}
                  </section>
                </div>
                <div className="stack">
                  {plan}
                  {chart}
                </div>
              </div>
            </>
          )}
          {page === 1 && (
            <>
              <section>
                <h3>Placement · 18 questions</h3>
                <p>
                  Suggested level {d.level} · Internal course targets,
                  independent of HSK.
                </p>
                <button
                  className="primary"
                  onClick={() => start("Placement", 18)}
                >
                  Take placement test
                </button>
              </section>
              <section>
                <h3>Pinyin · 声调</h3>
                <p>Initial + final + tone · m + a → mā. ស្តាប់ហើយនិយាយតាម។</p>
                <div className="row">
                  {["妈 mā ˉ", "麻 má ˊ", "马 mǎ ˇ", "骂 mà ˋ", "吗 ma ·"].map(
                    (x) => (
                      <button key={x} onClick={() => say(x[0])}>
                        {x}
                      </button>
                    ),
                  )}
                </div>
              </section>
              {levels.map((a, i) => (
                <section key={a}>
                  <label>
                    LEVEL {i + 1} · TARGET{" "}
                    {[300, 600, 1200, 2000, 3500, 5000][i]} WORDS
                  </label>
                  <h2>{a}</h2>
                  {talks.slice(i * 5, i * 5 + 5).map((b, j) => (
                    <button
                      className="line"
                      key={j}
                      onClick={() => pick(i * 5 + j)}
                    >
                      {b.title}
                      {d.done[i * 5 + j] ? <Check /> : <ChevronRight />}
                    </button>
                  ))}
                </section>
              ))}
            </>
          )}
          {page === 2 && (
            <>
              <div className="row">
                <input
                  placeholder="Search 中文 · Khmer · English"
                  value={query}
                  onChange={(e) => {
                    Q(e.target.value);
                    I(0);
                    B(false);
                  }}
                />
                {opt(
                  [
                    "All",
                    "Today",
                    "Review",
                    "Saved",
                    "Difficult",
                    "Notebook",
                    ...cats,
                  ],
                  filter,
                  (x) => {
                    F(x);
                    I(0);
                    B(false);
                  },
                )}
                {speed}
              </div>
              {w ? (
                <>
                  <section className="center">
                    <div className="between">
                      <label>
                        LEVEL {w.l || "+"} · {w.cat}
                      </label>
                      {star(w)}
                    </div>
                    <button className="big" onClick={() => B(!flip)}>
                      {w.z}
                    </button>
                    <div className="row justify-center">
                      {audio(w.z)}
                      {audio(w.z, 0.6)}
                    </div>
                    {flip ? (
                      <motion.div
                        key={w.z}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <h2>
                          {w.p} · {w.k}
                        </h2>
                        <p>{w.e}</p>
                        <hr />
                        {(() => {
                          let l = w.example ||
                            talks
                              .flatMap((a) => a.lines)
                              .find((a) => a.z.includes(w.z)) || {
                              z: "“" + w.z + "”是什么意思？",
                              k: "តើ «" + w.z + "» មានន័យអ្វី?",
                              e: "What does “" + w.z + "” mean?",
                            };
                          return (
                            <>
                              <h3>
                                {l.z} {audio(l.z)}
                              </h3>
                              <p>{pinyin(l.z)}</p>
                              {l.k} · {l.e}
                            </>
                          );
                        })()}
                        <div className="row justify-center">
                          <button onClick={() => review(false)}>
                            Review again
                          </button>
                          <button
                            className="primary"
                            onClick={() => review(true)}
                          >
                            Learned <Check />
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <button className="link" onClick={() => B(true)}>
                        Reveal meaning
                      </button>
                    )}
                  </section>
                  {controls(filtered.length)}
                  <section>
                    {filtered.map((a, i) => (
                      <div key={i} className="word">
                        {audio(a.z)}
                        <button
                          onClick={() => {
                            I(i);
                            B(true);
                            scrollTo(0, 0);
                          }}
                        >
                          {a.z}
                        </button>
                        <span>{a.p}</span>
                        <span>{a.k}</span>
                        {star(a)}
                      </div>
                    ))}
                  </section>
                </>
              ) : (
                <section>No matching cards. Choose another category.</section>
              )}
            </>
          )}
          {[3, 5, 6, 7].includes(page) && (
            <div className="columns">
              <div className="stack">
                <section>
                  <label>
                    LESSON {d.lesson + 1} · {levels[lv - 1]}
                  </label>
                  <h2>{lesson.title}</h2>
                  <div className="row">
                    {speed}
                    <button onClick={() => H(!hide)}>
                      {hide ? "Reveal" : "Hide"}{" "}
                      {page === 6 ? "transcript" : "translation"}
                    </button>
                    {page === 3 && opt(["Both", "Play A", "Play B"], role, R)}
                    {page === 7 && (
                      <button
                        onClick={() => {
                          V(!reverse);
                          H(true);
                        }}
                      >
                        {reverse ? "ខ្មែរ → 中文" : "中文 → ខ្មែរ"}
                      </button>
                    )}
                  </div>
                  {lesson.lines.map((l, i) => {
                    let masked =
                      page === 3 &&
                      role === "Play " + (i % 2 ? "B" : "A") &&
                      !flip;
                    return (
                      <div className={"bubble b" + (i % 2)} key={i}>
                        <label>
                          {i % 2 ? "B" : "A"} {masked ? " · YOUR TURN" : ""}
                        </label>
                        {!masked &&
                          !(page === 7 && reverse && hide) &&
                          audio(l.z)}
                        {!masked && (
                          <>
                            {page === 7 && reverse && <h3>{l.k}</h3>}
                            {!(
                              (page === 6 || (page === 7 && reverse)) &&
                              hide
                            ) && (
                              <>
                                <h3>{l.z}</h3>
                                <p>{l.p}</p>
                              </>
                            )}
                            {!hide && (
                              <>
                                {!reverse || page !== 7 ? l.k : ""}
                                <p>{l.e}</p>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                  {page === 3 && role !== "Both" && (
                    <button onClick={() => B(!flip)}>Toggle model lines</button>
                  )}
                  {[6, 7].includes(page) && (
                    <>
                      <textarea
                        placeholder={
                          page === 6
                            ? "Type line A in Chinese"
                            : "Interpret line A, then reveal and compare"
                        }
                        value={input}
                        onChange={(e) => U(e.target.value)}
                      />
                      <button
                        onClick={() => {
                          H(false);
                          d.attempts.unshift([day(), lesson.title, input]);
                          redraw();
                        }}
                      >
                        Save & compare
                      </button>
                      {!hide && page === 6 && (
                        <p>
                          {input.replace(/[\p{P}\s]/gu, "") ===
                          lesson.lines[0].z.replace(/[\p{P}\s]/gu, "")
                            ? "Correct"
                            : "Compare your text with line A."}
                        </p>
                      )}
                    </>
                  )}
                  {recorder}
                  <hr />
                  <div className="row">
                    <button onClick={() => watch(d.lesson - 1)}>
                      Previous
                    </button>
                    <button
                      className="primary"
                      onClick={() => {
                        d.done[d.lesson] = true;
                        watch(d.lesson + 1);
                        H([6, 7].includes(page));
                      }}
                    >
                      Complete & next →
                    </button>
                    <button onClick={() => start("Conversation", 30)}>
                      Comprehension
                    </button>
                  </div>
                </section>
              </div>
              <section>
                <h3>Choose a scenario</h3>
                {talks.map((a, i) => (
                  <button
                    key={i}
                    className={"line " + (i === d.lesson ? "selected" : "")}
                    onClick={() => {
                      watch(i);
                      H([6, 7].includes(page));
                    }}
                  >
                    {i + 1}. {a.title}
                    {d.done[i] ? <Check /> : <ChevronRight />}
                  </button>
                ))}
              </section>
            </div>
          )}
          {page === 4 && (
            <>
              <button className="primary" onClick={() => start("Grammar", 20)}>
                Grammar challenge
              </button>
              {grammar.map(([a, b, c, ...ex], i) => (
                <section key={a}>
                  <details>
                    <summary>
                      {i + 1}. {a}　{b}
                    </summary>
                    <p>{c}</p>
                    {ex.map((x) => (
                      <div className="row" key={x}>
                        {audio(x)}
                        <b>{x}</b>
                        {pinyin(x)}
                      </div>
                    ))}
                  </details>
                </section>
              ))}
            </>
          )}
          {page === 8 && (
            <section>
              <label>MOCK INTERVIEW · {jobs[idx][2]}</label>
              <h2>
                {jobs[idx][0]} {audio(jobs[idx][0])}
              </h2>
              <p>{pinyin(jobs[idx][0])}</p>
              {recorder}
              <button className="link" onClick={() => B(!flip)}>
                Suggested answer
              </button>
              {flip && (
                <div className="bubble">
                  <h3>
                    {jobs[idx][1]} {audio(jobs[idx][1])}
                  </h3>
                  {pinyin(jobs[idx][1])}
                </div>
              )}
              {controls(20)}
            </section>
          )}
          {page === 9 &&
            (!quiz ? (
              <section>
                {[
                  "Daily",
                  "Weekly",
                  "Monthly",
                  "Placement",
                  "Grammar",
                  "Conversation",
                  "Listening",
                ].map((a, i) => (
                  <button
                    className="line"
                    key={a}
                    onClick={() => start(a, [10, 30, 100, 18, 20, 30, 10][i])}
                  >
                    {a}
                    <ChevronRight />
                  </button>
                ))}
              </section>
            ) : q ? (
              <section>
                <label>
                  {quiz.type} · {quiz.i + 1}/{quiz.bank.length}
                </label>
                <h2>
                  {quiz.type !== "Listening" && q.q}
                  {!q.q.includes("_") && audio(q.q)}
                </h2>
                {q.o.map((x) => (
                  <button
                    disabled={!!ans}
                    key={x}
                    className={
                      "line " +
                      (ans && x === q.a ? "selected" : ans === x ? "wrong" : "")
                    }
                    onClick={() =>
                      T({ ...quiz, answers: [...quiz.answers, x] })
                    }
                  >
                    {x}
                  </button>
                ))}
                {ans && (
                  <>
                    <p>
                      {ans === q.a ? "✓ Correct" : "Answer · " + q.a}　{q.exp}
                    </p>
                    <button
                      className="primary"
                      onClick={() => {
                        if (quiz.i + 1 === quiz.bank.length) {
                          d.exams.unshift([
                            day(),
                            quiz.type,
                            score,
                            quiz.bank.length,
                          ]);
                          if (quiz.type === "Placement") {
                            d.level = Math.min(6, 1 + Math.floor(score / 3));
                            d.lesson = (d.level - 1) * 5;
                          }
                          redraw();
                        }
                        T({ ...quiz, i: quiz.i + 1 });
                      }}
                    >
                      Next →
                    </button>
                  </>
                )}
              </section>
            ) : (
              <section>
                <h2>
                  {score} / {quiz.bank.length}
                </h2>
                {quiz.type === "Placement" && <p>Suggested level {d.level}</p>}
                {quiz.bank.map(
                  (x, i) =>
                    x.a !== quiz.answers[i] && (
                      <p key={i}>
                        {x.q} → {x.a} · {x.exp}
                      </p>
                    ),
                )}
                <button className="primary" onClick={() => go(9)}>
                  More tests
                </button>
              </section>
            ))}
          {page === 10 && (
            <section>
              <p>
                Online · Sign in under Settings. Requires a server API key. Text
                is sent to OpenAI. Voice input uses your browser’s speech
                service.
              </p>
              <div className="row">
                {opt(
                  [
                    "Teacher",
                    "Manager",
                    "Supervisor",
                    "HR officer",
                    "Colleague",
                    "Quality manager",
                    "Warehouse manager",
                    "Interviewer",
                    "Customer",
                  ],
                  actor,
                  C,
                )}
                {opt(
                  [
                    "Beginner",
                    "Intermediate",
                    "Advanced",
                    "Chinese only",
                    "Factory simulation",
                    "Interview",
                    "Professional interpreter",
                  ],
                  mode,
                  D,
                )}
                {speed}
                <button
                  onClick={() => {
                    d.chat = [];
                    redraw();
                  }}
                >
                  New chat
                </button>
              </div>
              {d.chat.map((x, i) => (
                <div key={i} className={"bubble b" + (i % 2)}>
                  {x.content}
                  {audio(x.content)}
                </div>
              ))}
              <textarea
                value={input}
                placeholder="你好！"
                onChange={(e) => U(e.target.value)}
              />
              <div className="row">
                <button
                  onClick={() => {
                    let S =
                      (window as any).SpeechRecognition ||
                      (window as any).webkitSpeechRecognition;
                    if (!S) return N("Voice input unavailable");
                    let s = new S();
                    s.lang = "zh-CN";
                    s.onresult = (e) => U(e.results[0][0].transcript);
                    s.onerror = (e) => N(e.error);
                    s.start();
                  }}
                >
                  <Mic /> Dictate
                </button>
                <button
                  disabled={busy || !input.trim()}
                  className="primary"
                  onClick={() =>
                    act(async () => {
                      let user = { role: "user", content: input };
                      let reply = await api("chat", {
                        actor,
                        mode,
                        messages: [...d.chat.slice(-10), user],
                      });
                      d.chat.push(user, reply);
                      U("");
                    })
                  }
                >
                  Send
                </button>
              </div>
            </section>
          )}
          {page === 11 && (
            <div className="columns">
              {plan}
              <div className="stack">
                {chart}
                <section>
                  <h3>Study calendar</h3>
                  {Object.entries(d.days)
                    .reverse()
                    .map(([a, b]: any) => (
                      <p key={a}>
                        {a} · {Math.floor(b.seconds / 60)} min ·{" "}
                        {Object.values(b.checks).filter(Boolean).length}/6
                      </p>
                    ))}
                </section>
              </div>
            </div>
          )}
          {page === 12 && (
            <>
              <div className="tiles">
                {[
                  ["Learned", all.filter((x) => card(x).n).length],
                  ["Mastered", all.filter(master).length],
                  ["Lessons", Object.keys(d.done).length + "/30"],
                  ["Due", all.filter(due).length],
                ].map(([a, b]) => (
                  <section key={a}>
                    <small>{a}</small>
                    <h2>{b}</h2>
                  </section>
                ))}
              </div>
              {chart}
              <section>
                <h3>Today · {today.seconds}s</h3>
                <p>
                  Speaking {today.time[5] || 0}s · Listening{" "}
                  {today.time[6] || 0}s
                </p>
                <p>
                  {all.filter(master).length * 10 +
                    Object.keys(d.done).length * 5}{" "}
                  XP · {streak} day streak ·{" "}
                  {all.some(master)
                    ? "🏅 First mastered word"
                    : "Review a word successfully 3 times to master it."}
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    go(2);
                    F("Review");
                  }}
                >
                  Review due words
                </button>
                <button
                  onClick={() => {
                    let a = document.createElement("a");
                    a.href = URL.createObjectURL(
                      new Blob([
                        JSON.stringify({
                          days: d.days,
                          exams: d.exams,
                          reviews: d.history,
                        }),
                      ]),
                    );
                    a.download = "progress.json";
                    a.click();
                  }}
                >
                  Export report
                </button>
              </section>
              {[d.exams, d.attempts, d.history].map((h, i) => (
                <section key={i}>
                  <h3>
                    {["Exams", "Interpretation & dictation", "Card history"][i]}
                  </h3>
                  {h.slice(0, 100).map((r, j) => (
                    <p key={j}>{r.join(" · ")}</p>
                  ))}
                </section>
              ))}
            </>
          )}
          {page === 13 && (
            <>
              <section>
                <h3>Profile · {d.name}</h3>
                <input
                  value={d.name}
                  onChange={(e) => {
                    d.name = e.target.value;
                    redraw();
                  }}
                />
                <div className="row">
                  Minutes{" "}
                  {opt(["60", "90"], String(d.goal), (x) => {
                    d.goal = +x;
                    redraw();
                  })}{" "}
                  Daily cards{" "}
                  {opt(["10", "20", "30"], String(d.limit), (x) => {
                    d.limit = +x;
                    redraw();
                  })}
                  {speed}
                </div>
                <p>
                  The timer counts active practice pages and pauses after two
                  idle minutes. Progress stays in this browser. Use separate
                  browser profiles on shared devices.
                </p>
              </section>
              <section>
                <h3>Optional server account</h3>
                <p>
                  Use the hosted API for manual backups and AI. Backups include
                  notes and chat history. Download replaces this browser’s data.
                </p>
                {!token ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      let data = Object.fromEntries(
                        new FormData(e.currentTarget),
                      );
                      let register =
                        (e.nativeEvent as SubmitEvent).submitter?.id ===
                        "register";
                      act(async () => {
                        let res = await api(
                          register ? "auth/register" : "auth/login",
                          data,
                        );
                        if (register) N("Registered. Sign in now.");
                        else token = res.accessToken;
                      });
                    }}
                  >
                    <input
                      required
                      name="email"
                      type="email"
                      placeholder="Email"
                    />
                    <input
                      required
                      name="password"
                      type="password"
                      placeholder="Password · Aa1! · 8+ chars"
                    />
                    <button className="primary">Sign in</button>
                    <button id="register">Register</button>
                  </form>
                ) : (
                  <div className="row">
                    <button
                      onClick={() =>
                        act(async () => {
                          await api("progress", d);
                          N("Saved online");
                        })
                      }
                    >
                      Upload backup
                    </button>
                    <button
                      onClick={() =>
                        confirm("Overwrite local progress?") &&
                        act(async () => {
                          d = await api("progress");
                          N("Restored");
                        })
                      }
                    >
                      Restore backup
                    </button>
                    <button
                      onClick={() => {
                        token = "";
                        J("");
                        redraw();
                      }}
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
          {page === 14 && (
            <section>
              <h3>Personal vocabulary notebook</h3>
              <p>
                Paste CSV rows without a header. Use Chinese, pinyin, Khmer,
                English.
              </p>
              <textarea value={input} onChange={(e) => U(e.target.value)} />
              <button
                className="primary"
                onClick={() => {
                  let rows = input
                    .trim()
                    .split("\n")
                    .map((x) => x.split(",").map((a) => a.trim()));
                  if (rows.some((r) => r.length !== 4 || r.some((x) => !x)))
                    return N("Check all four columns");
                  for (let [z, p, k, e] of rows)
                    d.custom = [
                      ...d.custom.filter((x) => x.z !== z),
                      { z, p, k, e, cat: "Notebook" },
                    ];
                  U("");
                  N("Saved to Vocabulary");
                  redraw();
                }}
              >
                Import or update
              </button>
              <hr />
              <button
                onClick={() =>
                  act(async () =>
                    J(JSON.stringify(await api("admin/users"), null, 2)),
                  )
                }
              >
                Admin · User activity
              </button>
              <pre>{admin}</pre>
            </section>
          )}
          {msg && <section role="status">{msg}</section>}
        </article>
      </main>
      <footer>
        {[0, 1, 2, 3].map((p) => jump(p))}
        <button onClick={() => O(true)}>
          <Menu />
          More
        </button>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
