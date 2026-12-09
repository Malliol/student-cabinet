/* ЭИОС — Личный кабинет студента. MVP: PWA без бэкенда, данные в localStorage. */
(() => {
"use strict";

const KEY = "eios.db.v3";
const SES = "eios.session";
const $ = (s, r = document) => r.querySelector(s);
const app = $("#app");

/* ---------------- утилиты ---------------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = (p = "id") => p + "_" + Math.random().toString(36).slice(2, 9);
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDate = (s) => { const d = new Date(s); return isNaN(d) ? s : `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`; };
const fmtDT = (s) => { const d = new Date(s); return isNaN(d) ? s : `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const daysLeft = (s) => Math.ceil((new Date(s) - Date.now()) / 86400000);
const initials = (n) => n.split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
const sum = (a) => a.reduce((x, y) => x + y, 0);

function toast(msg, ms = 2200) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), ms);
}
function modal(html) {
  const m = $("#modal"); m.innerHTML = `<div class="card">${html}</div>`; m.hidden = false;
  m.onclick = (e) => { if (e.target === m) closeModal(); };
}
function closeModal() { $("#modal").hidden = true; $("#modal").innerHTML = ""; }

/* ---------------- база ---------------- */
function seed() {
  const now = new Date();
  const d = (offset) => iso(new Date(now.getTime() + offset * 86400000));
  const T = (h, m, off = 0) => { const x = new Date(now.getTime() + off * 86400000); x.setHours(h, m, 0, 0); return x.toISOString(); };

  const users = [
    { id: "u_admin", login: "admin", pass: "admin123", role: "admin", name: "Администратор системы" },
    { id: "u_t1", login: "teacher", pass: "teacher123", role: "teacher", name: "Козлов Кирилл Константинович", post: "Старший преподаватель" },
    { id: "u_s1", login: "student", pass: "student123", role: "student", name: "Иванов Иван Иванович", group: "ИС-21", gradebook: "21-0412", birthYear: 2004, email: "ivanov@example.ru" },
    { id: "u_s2", login: "student2", pass: "student123", role: "student", name: "Петрова Анна Сергеевна", group: "ИС-21", gradebook: "21-0418", birthYear: 2005 },
    { id: "u_s3", login: "student3", pass: "student123", role: "student", name: "Сидоров Максим Олегович", group: "ИС-21", gradebook: "21-0420", birthYear: 2004 }
  ];

  const subjects = [
    { id: "s_opd", code: "ОПД", title: "Основы проектной деятельности", teacherId: "u_t1", color: "#2f6df6", desc: "Устав, ИСР, календарный план, бюджет ИТ-проекта" },
    { id: "s_js", code: "JS", title: "Программирование на JavaScript", teacherId: "u_t1", color: "#12b3a8", desc: "Основы языка, DOM, асинхронность, практикум в песочнице" },
    { id: "s_db", code: "БД", title: "Базы данных", teacherId: "u_t1", color: "#8b5cf6", desc: "Проектирование схемы, SQL, нормализация" }
  ];

  const lectures = [
    { id: "l1", subjectId: "s_opd", title: "Жизненный цикл проекта", date: d(-7), content: "Фазы проекта, инициация, устав, стейкхолдеры. Разбор кейса ЭИОС." },
    { id: "l2", subjectId: "s_opd", title: "ИСР и правило 100%", date: d(-3), content: "Декомпозиция работ, пакеты работ, вехи, правило 8/80." },
    { id: "l3", subjectId: "s_js", title: "Массивы и методы", date: d(-5), content: "map, filter, reduce, сортировка, практические задачи." },
    { id: "l4", subjectId: "s_js", title: "Асинхронность", date: d(-1), content: "Promise, async/await, обработка ошибок, fetch." },
    { id: "l5", subjectId: "s_db", title: "Нормальные формы", date: d(-6), content: "1НФ–3НФ, аномалии вставки и удаления, примеры декомпозиции." }
  ];

  const tasks = [
    { id: "t1", subjectId: "s_opd", title: "Устав проекта", type: "homework", due: d(3), maxScore: 10,
      desc: "Составьте устав проекта по шаблону. Обязательно: цель по SMART, границы, ключевые стейкхолдеры, предварительная оценка бюджета." },
    { id: "t2", subjectId: "s_opd", title: "ИСР до 3-го уровня", type: "homework", due: d(10), maxScore: 10,
      desc: "Постройте иерархическую структуру работ для сквозного проекта. Не менее 20 работ, 5 вех, соблюдение правила 100%." },
    { id: "t3", subjectId: "s_js", title: "Сумма чётных чисел", type: "code", due: d(2), maxScore: 5, lang: "javascript",
      desc: "Напишите функцию, которая выводит сумму чётных чисел от 1 до 100. Используйте console.log для вывода результата.",
      starter: "let total = 0;\nfor (let i = 1; i <= 100; i++) {\n  // TODO: проверьте чётность и добавьте к total\n}\nconsole.log(total);",
      expected: "2550" },
    { id: "t4", subjectId: "s_js", title: "Развернуть строку", type: "code", due: d(9), maxScore: 5, lang: "javascript",
      desc: "Выведите в консоль строку «ЭИОС» в обратном порядке. Ожидаемый вывод: СОИЭ",
      starter: "const word = 'ЭИОС';\n// TODO: разверните строку и выведите в консоль\n",
      expected: "СОИЭ" },
    { id: "t5", subjectId: "s_db", title: "Схема БД «Успеваемость»", type: "homework", due: d(6), maxScore: 10,
      desc: "Спроектируйте схему из 4 таблиц: студенты, дисциплины, задания, оценки. Приложите ER-диаграмму или SQL-скрипт." }
  ];

  const schedule = [
    { id: "w1", subjectId: "s_opd", weekday: 1, start: "10:40", end: "12:10", room: "2-305", kind: "Лекция" },
    { id: "w2", subjectId: "s_js", weekday: 1, start: "12:40", end: "14:10", room: "1-214", kind: "Практика" },
    { id: "w3", subjectId: "s_db", weekday: 2, start: "09:00", end: "10:30", room: "3-108", kind: "Лабораторная" },
    { id: "w4", subjectId: "s_js", weekday: 3, start: "10:40", end: "12:10", room: "1-214", kind: "Практика" },
    { id: "w5", subjectId: "s_opd", weekday: 4, start: "12:40", end: "14:10", room: "2-305", kind: "Семинар" },
    { id: "w6", subjectId: "s_db", weekday: 5, start: "09:00", end: "10:30", room: "3-108", kind: "Лабораторная" }
  ];

  const students = ["u_s1", "u_s2", "u_s3"];
  const attendance = [];
  const subjIds = ["s_opd", "s_js", "s_db"];
  let n = 0;
  for (let w = 4; w >= 1; w--) {
    for (let k = 0; k < 3; k++) {
      const dt = new Date(now.getTime() - w * 7 * 86400000 + k * 86400000);
      if (dt.getDay() === 0 || dt.getDay() === 6) continue;
      students.forEach((sid, i) => {
        n++;
        const r = (n * 13 + i * 5 + k * 7) % 23;
        const status = r === 0 ? "absent" : r < 3 ? "late" : "present";
        attendance.push({ id: "a" + n, subjectId: subjIds[k], studentId: sid, date: iso(dt), status });
      });
    }
  }

  const submissions = [
    { id: "sub1", taskId: "t1", studentId: "u_s1", files: [], code: "", comment: "Устав во вложении, прошу проверить границы проекта.",
      submittedAt: T(18, 12, -2), status: "graded", score: 9, verdict: "Зачёт", teacherComment: "Хорошая проработка стейкхолдеров, добавьте допущения." },
    { id: "sub2", taskId: "t5", studentId: "u_s1", files: [], code: "", comment: "ER-диаграмма в приложении.",
      submittedAt: T(21, 40, -1), status: "submitted", score: null, verdict: null, teacherComment: "" },
    { id: "sub3", taskId: "t1", studentId: "u_s2", files: [], code: "", comment: "Готово.",
      submittedAt: T(11, 5, -1), status: "submitted", score: null, verdict: null, teacherComment: "" }
  ];

  const notifications = [
    { id: "n1", userId: "u_s1", title: "Оценка выставлена", text: "Устав проекта: 9/10, зачёт", at: T(19, 2, -1), read: false },
    { id: "n2", userId: "u_s1", title: "Скоро дедлайн", text: "Задание «Сумма чётных чисел» — осталось 2 дня", at: T(9, 0, 0), read: false },
    { id: "n3", userId: "u_s1", title: "Новая лекция", text: "Асинхронность в JavaScript — материалы опубликованы", at: T(8, 30, -1), read: true }
  ];

  return { users, subjects, lectures, tasks, schedule, attendance, submissions, notifications, meta: { seededAt: now.toISOString() } };
}

let db = load();
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  const fresh = seed(); localStorage.setItem(KEY, JSON.stringify(fresh)); return fresh;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast("Хранилище переполнено, удалите старые файлы"); } }
function reset() { localStorage.removeItem(KEY); db = load(); }

/* ---------------- сессия ---------------- */
function me() {
  try { const id = localStorage.getItem(SES); return db.users.find((u) => u.id === id) || null; } catch (e) { return null; }
}
function login(id) { localStorage.setItem(SES, id); }
function logout() { localStorage.removeItem(SES); location.hash = "#/login"; render(); }

/* ---------------- расписание ---------------- */
const DAYS = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];
function nextLesson(subjectId) {
  const now = new Date(); let best = null;
  for (let off = 0; off < 8; off++) {
    const day = new Date(now.getTime() + off * 86400000);
    db.schedule.forEach((s) => {
      if (s.weekday !== day.getDay()) return;
      if (subjectId && s.subjectId !== subjectId) return;
      const d = new Date(day); const [h, m] = s.start.split(":").map(Number); d.setHours(h, m, 0, 0);
      if (d > now && (!best || d < best.date)) best = { ...s, date: d };
    });
    if (best) break;
  }
  return best;
}
function minutesTo(d) { return Math.round((d - Date.now()) / 60000); }
function humanIn(min) {
  if (min < 60) return `через ${min} мин`;
  const h = Math.floor(min / 60), m = min % 60;
  if (h < 24) return `через ${h} ч ${m ? m + " мин" : ""}`.trim();
  return `через ${Math.round(h / 24)} дн.`;
}

/* ---------------- статистика ---------------- */
function attendanceStats(studentId, subjectId) {
  const rows = db.attendance.filter((a) => a.studentId === studentId && (!subjectId || a.subjectId === subjectId));
  const present = rows.filter((a) => a.status !== "absent").length;
  return { total: rows.length, present, pct: rows.length ? Math.round((present / rows.length) * 100) : 100 };
}
function taskStats(studentId, subjectId) {
  const tasks = db.tasks.filter((t) => !subjectId || t.subjectId === subjectId);
  const subs = db.submissions.filter((s) => s.studentId === studentId && tasks.some((t) => t.id === s.taskId));
  const graded = subs.filter((s) => s.status === "graded");
  const avg = graded.length ? (sum(graded.map((s) => s.score)) / graded.length) : null;
  return { total: tasks.length, done: subs.length, graded: graded.length, avg };
}
function subject(id) { return db.subjects.find((s) => s.id === id); }
function subjColor(s) { return s?.color || "#2f6df6"; }

/* ---------------- шапка и навигация ---------------- */
const NAV = [
  { href: "#/home", icon: "◎", label: "Главная" },
  { href: "#/subjects", icon: "▤", label: "Предметы" },
  { href: "#/tasks", icon: "✎", label: "Задания" },
  { href: "#/profile", icon: "☺", label: "Профиль" }
];
function navHtml() {
  const h = location.hash || "#/home";
  const items = NAV.map((n) => `<a href="${n.href}" class="${h.startsWith(n.href) ? "on" : ""}"><span class="i">${n.icon}</span>${n.label}</a>`).join("");
  return `
    <header class="top"><div class="between">
      <a class="brand" href="#/home"><img src="assets/logo.svg" alt=""><div><b>ЭИОС</b><span>Личный кабинет студента</span></div></a>
      <div class="row">
        <button class="icon-btn" data-action="notifications" aria-label="Уведомления">🔔${unread() ? `<span class="badge">${unread()}</span>` : ""}</button>
        <button class="avatar" data-action="logout" title="Выйти">${initials(me()?.name || "??")}</button>
      </div>
    </div></header>`;
}
function unread() { const u = me(); return db.notifications.filter((n) => (!n.userId || n.userId === u.id) && !n.read).length; }
function shell(content, extra = "") {
  return `<div class="shell">${navHtml()}
    <nav class="side">${NAV.map((n) => `<a href="${n.href}" class="${(location.hash || "#/home").startsWith(n.href) ? "on" : ""}"><span class="i">${n.icon}</span>${n.label}</a>`).join("")}
      ${extra}</nav>
    <main class="stack" style="padding-top:14px">${content}</main>
  </div><nav class="bottom">${NAV.map((n) => `<a href="${n.href}" class="${(location.hash || "#/home").startsWith(n.href) ? "on" : ""}"><span class="i">${n.icon}</span>${n.label}</a>`).join("")}</nav>`;
}

/* ---------------- вход ---------------- */
function viewLogin() {
  const tab = location.hash.includes("register") ? "reg" : "in";
  const demo = `<div class="demo">Демо-доступы: <code>admin / admin123</code> · <code>teacher / teacher123</code> · <code>student / student123</code></div>`;
  const loginForm = `
    <form data-form="login" class="card">
      <div class="field"><label>Логин</label><input name="login" autocomplete="username" required placeholder="student"></div>
      <div class="field"><label>Пароль</label><input name="pass" type="password" autocomplete="current-password" required placeholder="••••••"></div>
      <button class="btn" type="submit">Войти</button>
      <p class="small muted" style="text-align:center;margin:12px 0 0">Нет аккаунта? <a href="#/register">Зарегистрироваться</a></p>
    </form>`;
  const regForm = `
    <form data-form="register" class="card">
      <div class="field"><label>ФИО</label><input name="name" required placeholder="Иванов Иван Иванович"></div>
      <div class="row" style="gap:10px">
        <div class="field" style="flex:1"><label>Группа</label><input name="group" required placeholder="ИС-21"></div>
        <div class="field" style="flex:1"><label>Зачётка</label><input name="gradebook" required placeholder="21-0412"></div>
      </div>
      <div class="field"><label>Год рождения</label><input name="birthYear" type="number" min="1950" max="2012" required placeholder="2004"></div>
      <div class="field"><label>Логин</label><input name="login" required placeholder="ivanov"></div>
      <div class="field"><label>Пароль</label><input name="pass" type="password" minlength="4" required></div>
      <button class="btn" type="submit">Создать аккаунт</button>
      <p class="small muted" style="text-align:center;margin:12px 0 0">Уже есть аккаунт? <a href="#/login">Войти</a></p>
    </form>`;
  return `<div class="auth">
    <img class="logo" src="assets/logo.svg" alt="ЭИОС">
    <h1>Электронная информационно-образовательная среда</h1>
    <p class="sub">Расписание, задания, оценки и практика по программированию — в одном приложении</p>
    <div class="tabs" style="justify-content:center;margin-bottom:10px">
      <button class="tab ${tab === "in" ? "on" : ""}" data-nav="#/login">Вход</button>
      <button class="tab ${tab === "reg" ? "on" : ""}" data-nav="#/register">Регистрация</button>
    </div>
    ${tab === "in" ? loginForm : regForm}
    ${demo}
  </div>`;
}

/* ---------------- главная ---------------- */
function viewHome() {
  const u = me(); const nl = nextLesson();
  const st = attendanceStats(u.id); const ts = taskStats(u.id);
  const soon = db.tasks.map((t) => ({ t, sub: db.submissions.find((s) => s.taskId === t.id && s.studentId === u.id) }))
    .filter((x) => !x.sub || x.sub.status === "submitted")
    .sort((a, b) => new Date(a.t.due) - new Date(b.t.due)).slice(0, 3);

  const hero = nl ? `
    <section class="card hero">
      <div class="between"><span class="label">Ближайшее занятие</span><span class="pill">${nl.kind}</span></div>
      <h2>${esc(subject(nl.subjectId).title)}</h2>
      <div class="muted">${DAYS[nl.date.getDay()]}, ${nl.start}–${nl.end} · ауд. ${esc(nl.room)}</div>
      <div class="row" style="margin-top:10px"><span class="pill">⏱ ${humanIn(minutesTo(nl.date))}</span>
      <a href="#/subject/${nl.subjectId}" style="color:#cfe0ff;font-size:13px;font-weight:600">материалы →</a></div>
    </section>` : `<section class="card hero"><span class="label">Расписание</span><h2>Занятий на этой неделе нет</h2><div class="muted">Проверьте расписание позже</div></section>`;

  const stats = `
    <section class="stat">
      <div class="card"><span class="small">Посещаемость</span><b>${st.pct}%</b><span class="small">${st.present} из ${st.total}</span></div>
      <div class="card"><span class="small">Задания</span><b>${ts.done}/${ts.total}</b><span class="small">сдано</span></div>
      <div class="card"><span class="small">Средний балл</span><b>${ts.avg === null ? "—" : ts.avg.toFixed(1)}</b><span class="small">по оценённым</span></div>
    </section>`;

  const deadlines = soon.length ? `
    <section class="stack">
      <div class="between"><h2>Дедлайны</h2><a class="small" href="#/tasks">все задания</a></div>
      <div class="list">${soon.map(({ t, sub }) => {
        const dl = daysLeft(t.due);
        const cls = dl < 0 ? "bad" : dl <= 2 ? "wait" : "info";
        const txt = dl < 0 ? "просрочено" : dl === 0 ? "сегодня" : `осталось ${dl} дн.`;
        return `<a class="item between" href="#/task/${t.id}" style="color:inherit">
          <div><div class="t">${esc(t.title)}</div><div class="d">${esc(subject(t.subjectId).title)} · до ${fmtDate(t.due)}</div></div>
          <span class="status ${sub ? "ok" : cls}">${sub ? "сдано" : txt}</span></a>`;
      }).join("")}</div>
    </section>` : "";

  return shell(`${hero}${stats}${deadlines}
    <section class="stack"><div class="between"><h2>Мои дисциплины</h2><a class="small" href="#/subjects">все</a></div>
    ${subjectsHtml(u.id)}</section>`);
}

function subjectsHtml(studentId) {
  return `<div class="subjects">${db.subjects.map((s) => {
    const ts = taskStats(studentId, s.id);
    const pct = ts.total ? Math.round((ts.done / ts.total) * 100) : 0;
    return `<a class="subj" href="#/subject/${s.id}" style="color:inherit">
      <div class="dot" style="background:${subjColor(s)}">${esc(s.code)}</div>
      <div style="flex:1;min-width:0"><h3>${esc(s.title)}</h3>
        <div class="meta">${esc(db.users.find((u) => u.id === s.teacherId)?.name || "")}</div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <div class="meta" style="margin-top:6px">Сдано ${ts.done} из ${ts.total}</div></div></a>`;
  }).join("")}</div>`;
}

/* ---------------- предметы ---------------- */
function viewSubjects() {
  const u = me();
  return shell(`<h1>Дисциплины</h1><p class="muted small" style="margin-top:-6px">Семестр 2026/2027, осень</p>${subjectsHtml(u.id)}`);
}

function viewSubject(id) {
  const s = subject(id); if (!s) return viewSubjects();
  const u = me(); const tab = (location.hash.split("?")[1] || "tab=tasks").replace("tab=", "");
  const teacher = db.users.find((x) => x.id === s.teacherId);
  const tasks = db.tasks.filter((t) => t.subjectId === id);
  const lects = db.lectures.filter((l) => l.subjectId === id);
  const att = db.attendance.filter((a) => a.subjectId === id && a.studentId === u.id);
  const nl = nextLesson(id);
  const stat = attendanceStats(u.id, id);

  const tasksHtml = `<div class="list">${tasks.map((t) => {
    const sub = db.submissions.find((x) => x.taskId === t.id && x.studentId === u.id);
    const dl = daysLeft(t.due);
    return `<a class="item between" href="#/task/${t.id}" style="color:inherit">
      <div><div class="t">${esc(t.title)}</div><div class="d">${t.type === "code" ? "Практика в песочнице" : "Домашнее задание"} · до ${fmtDate(t.due)}</div></div>
      <span class="status ${sub ? (sub.status === "graded" ? "ok" : "info") : dl < 0 ? "bad" : "wait"}">
        ${sub ? (sub.status === "graded" ? `${sub.score}/${t.maxScore}` : "на проверке") : dl < 0 ? "просрочено" : "к сдаче"}</span></a>`;
  }).join("") || `<p class="muted small">Заданий пока нет</p>`}</div>`;

  const lectHtml = `<div class="list">${lects.map((l) => `<div class="item">
      <div class="between"><div class="t">${esc(l.title)}</div><span class="small muted">${fmtDate(l.date)}</span></div>
      <div class="d">${esc(l.content)}</div></div>`).join("") || `<p class="muted small">Лекций пока нет</p>`}</div>`;

  const attHtml = `<div class="card tight"><div class="between" style="margin-bottom:8px">
      <b>Посещаемость: ${stat.pct}%</b><span class="small muted">${stat.present} из ${stat.total}</span></div>
    <div class="list">${att.slice(-8).reverse().map((a) => `<div class="between small" style="padding:6px 0;border-bottom:1px solid var(--line)">
      <span>${fmtDate(a.date)}</span><span class="status ${a.status === "present" ? "ok" : a.status === "late" ? "wait" : "bad"}">${a.status === "present" ? "был" : a.status === "late" ? "опоздал" : "нет"}</span></div>`).join("")}</div></div>`;

  return shell(`
    <a href="#/subjects" class="small">← все дисциплины</a>
    <section class="card" style="border-left:5px solid ${subjColor(s)}">
      <div class="between"><div><h1 style="font-size:20px">${esc(s.title)}</h1>
        <div class="muted small" style="margin-top:4px">${esc(s.desc)}</div></div>
        <div class="dot" style="background:${subjColor(s)}">${esc(s.code)}</div></div>
      <div class="divider"></div>
      <div class="kv"><dt>Преподаватель</dt><dd>${esc(teacher?.name || "—")}</dd>
        <dt>Ближайшее занятие</dt><dd>${nl ? `${DAYS[nl.date.getDay()]}, ${nl.start} · ${esc(nl.room)}` : "нет"}</dd>
        <dt>Заданий</dt><dd>${tasks.length}, сдано ${taskStats(u.id, id).done}</dd></div>
    </section>
    <div class="tabs">
      <button class="tab ${tab === "tasks" ? "on" : ""}" data-nav="#/subject/${id}?tab=tasks">Задания</button>
      <button class="tab ${tab === "lectures" ? "on" : ""}" data-nav="#/subject/${id}?tab=lectures">Лекции</button>
      <button class="tab ${tab === "att" ? "on" : ""}" data-nav="#/subject/${id}?tab=att">Посещаемость</button>
    </div>
    ${tab === "lectures" ? lectHtml : tab === "att" ? attHtml : tasksHtml}
  `);
}

/* ---------------- задания ---------------- */
function viewTasks() {
  const u = me();
  const all = db.tasks.map((t) => ({ t, sub: db.submissions.find((s) => s.taskId === t.id && s.studentId === u.id) }))
    .sort((a, b) => new Date(a.t.due) - new Date(b.t.due));
  return shell(`<h1>Задания</h1><div class="list">${all.map(({ t, sub }) => `<a class="item between" href="#/task/${t.id}" style="color:inherit">
    <div><div class="t">${esc(t.title)}</div><div class="d">${esc(subject(t.subjectId).title)} · до ${fmtDate(t.due)}</div></div>
    <span class="status ${sub ? (sub.status === "graded" ? "ok" : "info") : "wait"}">${sub ? (sub.status === "graded" ? "оценено" : "на проверке") : "к сдаче"}</span></a>`).join("")}</div>`);
}

function viewTask(id) {
  const t = db.tasks.find((x) => x.id === id); if (!t) return viewTasks();
  const u = me(); const s = subject(t.subjectId);
  const sub = db.submissions.find((x) => x.taskId === id && x.studentId === u.id);
  const locked = sub && sub.status === "graded";
  const dl = daysLeft(t.due);

  const codeForm = t.type === "code" ? `
    <div class="codebox" style="margin-top:12px">
      <div class="head"><span>${esc(t.lang)} · песочница</span><button class="btn sm ghost" data-action="run" data-task="${t.id}">▶ Запустить</button></div>
      <textarea id="code-${t.id}" spellcheck="false" ${locked ? "disabled" : ""}>${esc(sub?.code || t.starter || "")}</textarea>
      <div class="out" id="out-${t.id}">Вывод появится здесь</div>
    </div>` : "";

  const filesList = sub?.files?.length ? `<div class="files">${sub.files.map((f, i) => `<div class="file"><span>📎 ${esc(f.name)} <span class="muted small">${Math.round(f.size / 1024)} КБ</span></span>
    ${locked ? "" : `<button class="btn sm ghost" data-action="delfile" data-task="${t.id}" data-i="${i}">✕</button>`}</div>`).join("")}</div>` : "";

  const verdict = sub && sub.status === "graded" ? `<div class="card" style="border-left:4px solid var(--ok)">
      <div class="between"><b>Оценка: ${sub.score}/${t.maxScore}</b><span class="status ok">${esc(sub.verdict || "Зачёт")}</span></div>
      ${sub.teacherComment ? `<div class="d" style="margin-top:6px">${esc(sub.teacherComment)}</div>` : ""}</div>` : "";

  return shell(`
    <a href="#/subject/${t.subjectId}?tab=tasks" class="small">← ${esc(s.title)}</a>
    <section class="card">
      <div class="between"><span class="pill soft">${t.type === "code" ? "Практика" : "Домашнее задание"}</span>
        <span class="status ${dl < 0 ? "bad" : dl <= 2 ? "wait" : "info"}">до ${fmtDate(t.due)}</span></div>
      <h1 style="font-size:20px;margin-top:10px">${esc(t.title)}</h1>
      <p class="muted" style="margin:8px 0 0">${esc(t.desc)}</p>
      <div class="small muted" style="margin-top:8px">Максимальный балл: ${t.maxScore}</div>
    </section>
    ${verdict}
    <section class="card">
      <h2>${sub ? "Ваш ответ" : "Сдать работу"}</h2>
      ${codeForm}
      <form data-form="submit" data-task="${t.id}" class="stack" style="margin-top:12px">
        ${filesList}
        ${locked ? "" : `<div class="field"><label>Прикрепить файлы</label>
          <input type="file" name="files" multiple accept=".pdf,.doc,.docx,.txt,.sql,.js,.png,.jpg,.zip">
          <span class="small muted">до 300 КБ на файл, хранение локальное (демо)</span></div>
          <div class="field"><label>Комментарий преподавателю</label>
          <textarea name="comment" placeholder="Что сделано, на что обратить внимание">${esc(sub?.comment || "")}</textarea></div>
          <button class="btn" type="submit">${sub ? "Обновить ответ" : "Отправить на проверку"}</button>`}
        ${sub ? `<p class="small muted">Отправлено: ${fmtDT(sub.submittedAt)}${locked ? " · работа проверена" : ""}</p>` : ""}
      </form>
    </section>`);
}

/* ---------------- песочница ---------------- */
function runSandbox(taskId) {
  const t = db.tasks.find((x) => x.id === taskId);
  const code = $("#code-" + taskId)?.value || "";
  const out = $("#out-" + taskId);
  out.textContent = "Выполняется…";
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.style.display = "none";
  document.body.appendChild(frame);
  let finished = false;
  const done = (text, kind) => {
    if (finished) return; finished = true;
    out.style.color = kind === "err" ? "#ff9b9b" : "#9fe3c0";
    out.textContent = text || "(нет вывода)";
    if (kind === "ok" && t.expected) {
      const norm = (s) => String(s).trim().replace(/\r/g, "");
      out.textContent += norm(text) === norm(t.expected) ? "\n\n✓ Тест пройден" : `\n\n✗ Ожидалось: ${t.expected}`;
    }
    window.removeEventListener("message", onMsg);
    frame.remove();
  };
  const onMsg = (e) => { if (e.data && e.data.id === taskId) done(e.data.text, e.data.kind === "err" ? "err" : "ok"); };
  window.addEventListener("message", onMsg);
  const doc = '<script>' +
    'var __o=[];var console={log:function(){var a=[].slice.call(arguments).map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}});__o.push(a.join(" "))}};' +
    'try{' + code + '\n}catch(e){parent.postMessage({id:"' + taskId + '",kind:"err",text:String(e&&e.message||e)},"*");throw e}' +
    'parent.postMessage({id:"' + taskId + '",kind:"ok",text:__o.join("\\n")},"*");' +
    '<\/script>';
  frame.srcdoc = doc;
  setTimeout(() => { if (!finished) done("Превышено время выполнения (2 с). Проверьте циклы.", "err"); }, 2000);
}

/* ---------------- профиль ---------------- */
function viewProfile() {
  const u = me(); const st = attendanceStats(u.id); const ts = taskStats(u.id);
  const rows = db.subjects.map((s) => {
    const a = attendanceStats(u.id, s.id); const t = taskStats(u.id, s.id);
    return `<div class="between" style="padding:9px 0;border-bottom:1px solid var(--line)">
      <div><div style="font-weight:600">${esc(s.title)}</div><div class="small muted">заданий ${t.done}/${t.total} · посещаемость ${a.pct}%</div></div>
      <span class="status ${a.pct >= 80 ? "ok" : a.pct >= 60 ? "wait" : "bad"}">${a.pct}%</span></div>`;
  }).join("");
  return shell(`
    <section class="card hero"><div class="row" style="gap:14px">
      <div class="avatar" style="width:56px;height:56px;font-size:19px">${initials(u.name)}</div>
      <div><h2>${esc(u.name)}</h2><div class="muted small">${esc(u.group || u.post || "")} · ${u.role === "student" ? "студент" : u.role === "teacher" ? "преподаватель" : "администратор"}</div></div>
    </div></section>
    <section class="card"><h2>Данные студента</h2><div class="divider"></div>
      <dl class="kv"><dt>ФИО</dt><dd>${esc(u.name)}</dd>
        <dt>Группа</dt><dd>${esc(u.group || "—")}</dd>
        <dt>Зачётная книжка</dt><dd>${esc(u.gradebook || "—")}</dd>
        <dt>Год рождения</dt><dd>${esc(u.birthYear || "—")}</dd>
        <dt>Логин</dt><dd>${esc(u.login)}</dd></dl></section>
    <section class="card"><div class="between"><h2>Успеваемость</h2><span class="pill soft">посещаемость ${st.pct}%</span></div>
      <div class="divider"></div>${rows}</section>
    <section class="card"><div class="between"><h2>Настройки</h2><span class="small muted">демо-режим</span></div>
      <div class="divider"></div>
      <div class="stack">
        <button class="btn ghost" data-action="notify-perm">🔔 Включить уведомления браузера</button>
        <button class="btn" data-action="logout">Выйти из аккаунта</button>
      </div></section>`);
}

/* ---------------- уведомления ---------------- */
function viewNotifications() {
  const u = me();
  const items = db.notifications.filter((n) => !n.userId || n.userId === u.id).sort((a, b) => new Date(b.at) - new Date(a.at));
  items.forEach((n) => (n.read = true)); save();
  const nl = nextLesson();
  const soon = nl && minutesTo(nl.date) <= 60 ? `<div class="card" style="border-left:4px solid var(--brand)">
      <b>Скоро занятие</b><div class="d">${esc(subject(nl.subjectId).title)} · ${nl.start} · ауд. ${esc(nl.room)} · ${humanIn(minutesTo(nl.date))}</div></div>` : "";
  return shell(`<h1>Уведомления</h1>${soon}<div class="list">${items.map((n) => `<div class="item">
      <div class="between"><div class="t">${esc(n.title)}</div><span class="small muted">${fmtDT(n.at)}</span></div>
      <div class="d">${esc(n.text)}</div></div>`).join("") || `<p class="muted">Пока пусто</p>`}</div>`);
}

/* ---------------- кабинет преподавателя ---------------- */
function viewTeacher() {
  const u = me();
  if (u.role !== "teacher" && u.role !== "admin") return viewHome();
  const mine = db.subjects.filter((s) => s.teacherId === u.id || u.role === "admin");
  return shell(`<h1>Кабинет преподавателя</h1>
    <section class="card"><div class="between"><h2>Работы на проверке</h2><span class="pill soft">${db.submissions.filter((s) => s.status === "submitted").length}</span></div>
      <div class="list" style="margin-top:10px">${db.submissions.filter((s) => s.status === "submitted").map((s) => {
        const task = db.tasks.find((t) => t.id === s.taskId); const st = db.users.find((x) => x.id === s.studentId);
        return `<div class="item"><div class="between">
          <div><div class="t">${esc(task.title)}</div><div class="d">${esc(st.name)} · ${esc(subject(task.subjectId).title)} · ${fmtDT(s.submittedAt)}</div></div>
          <button class="btn sm" data-action="grade" data-sub="${s.id}">Проверить</button></div>
          ${s.comment ? `<div class="d" style="margin-top:6px">💬 ${esc(s.comment)}</div>` : ""}</div>`;
      }).join("") || `<p class="muted small">Все работы проверены</p>`}</div></section>
    <section class="stack"><h2>Мои дисциплины</h2>
      ${mine.map((s) => `<a class="item between" href="#/subject/${s.id}" style="color:inherit">
        <div><div class="t">${esc(s.title)}</div><div class="d">${db.tasks.filter((t) => t.subjectId === s.id).length} заданий</div></div>
        <span class="status info">${esc(s.code)}</span></a>`).join("")}</section>`);
}

function gradeModal(subId) {
  const s = db.submissions.find((x) => x.id === subId); const t = db.tasks.find((x) => x.id === s.taskId);
  const st = db.users.find((x) => x.id === s.studentId);
  modal(`<div class="between"><h2>${esc(t.title)}</h2><button class="btn sm ghost" data-action="close">✕</button></div>
    <p class="small muted">${esc(st.name)} · ${fmtDT(s.submittedAt)}</p>
    <div class="divider"></div>
    ${s.comment ? `<p style="font-size:14px">💬 ${esc(s.comment)}</p>` : ""}
    ${s.code ? `<pre class="out" style="border-radius:10px;min-height:auto">${esc(s.code)}</pre>` : ""}
    ${s.files?.length ? `<div class="files">${s.files.map((f) => `<div class="file">📎 ${esc(f.name)}</div>`).join("")}</div>` : ""}
    <form data-form="grade" data-sub="${s.id}" class="stack" style="margin-top:12px">
      <div class="field"><label>Балл (из ${t.maxScore})</label><input name="score" type="number" min="0" max="${t.maxScore}" value="${s.score ?? t.maxScore}" required></div>
      <div class="field"><label>Вердикт</label><select name="verdict">
        <option ${s.verdict === "Зачёт" ? "selected" : ""}>Зачёт</option>
        <option ${s.verdict === "Незачёт" ? "selected" : ""}>Незачёт</option></select></div>
      <div class="field"><label>Комментарий</label><textarea name="teacherComment">${esc(s.teacherComment || "")}</textarea></div>
      <button class="btn ok" type="submit">Сохранить оценку</button>
    </form>`);
}

/* ---------------- админ ---------------- */
function viewAdmin() {
  const u = me();
  if (u.role !== "admin") return viewHome();
  const roles = { student: "студент", teacher: "преподаватель", admin: "администратор" };
  return shell(`<h1>Администрирование</h1>
    <section class="stat">
      <div class="card"><span class="small">Пользователей</span><b>${db.users.length}</b></div>
      <div class="card"><span class="small">Дисциплин</span><b>${db.subjects.length}</b></div>
      <div class="card"><span class="small">Сдач</span><b>${db.submissions.length}</b></div>
    </section>
    <section class="card"><h2>Пользователи</h2><div class="divider"></div>
      <div class="list">${db.users.map((x) => `<div class="between" style="padding:8px 0;border-bottom:1px solid var(--line)">
        <div><div style="font-weight:600">${esc(x.name)}</div><div class="small muted">${esc(x.login)} · ${roles[x.role]}</div></div>
        <span class="status ${x.role === "admin" ? "bad" : x.role === "teacher" ? "info" : "ok"}">${roles[x.role]}</span></div>`).join("")}</div></section>
    <section class="card"><h2>Данные</h2><div class="divider"></div>
      <p class="small muted">Сброс удалит все локальные изменения и вернёт демонстрационные данные.</p>
      <button class="btn danger" data-action="reset">Сбросить демо-данные</button></section>`);
}

/* ---------------- маршрутизация ---------------- */
function render() {
  const u = me();
  const h = location.hash || "#/login";
  if (!u) { app.innerHTML = viewLogin(); return; }
  if (h.startsWith("#/login") || h.startsWith("#/register") || h === "#/") { location.hash = "#/home"; return; }

  let html;
  if (h.startsWith("#/subject/")) html = viewSubject(h.split("/")[2].split("?")[0]);
  else if (h.startsWith("#/task/")) html = viewTask(h.split("/")[2]);
  else if (h.startsWith("#/subjects")) html = viewSubjects();
  else if (h.startsWith("#/tasks")) html = viewTasks();
  else if (h.startsWith("#/profile")) html = viewProfile();
  else if (h.startsWith("#/notifications")) html = viewNotifications();
  else if (h.startsWith("#/teacher")) html = viewTeacher();
  else if (h.startsWith("#/admin")) html = viewAdmin();
  else html = viewHome();
  app.innerHTML = html;
}

/* ---------------- события ---------------- */
document.addEventListener("click", (e) => {
  const nav = e.target.closest("[data-nav]");
  if (nav) { location.hash = nav.dataset.nav; render(); return; }
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const a = btn.dataset.action;
  if (a === "logout") { logout(); return; }
  if (a === "notifications") { location.hash = "#/notifications"; render(); return; }
  if (a === "run") { runSandbox(btn.dataset.task); return; }
  if (a === "grade") { gradeModal(btn.dataset.sub); return; }
  if (a === "close") { closeModal(); return; }
  if (a === "delfile") {
    const t = db.tasks.find((x) => x.id === btn.dataset.task);
    const u = me(); const s = db.submissions.find((x) => x.taskId === t.id && x.studentId === u.id);
    s.files.splice(+btn.dataset.i, 1); save(); render(); return;
  }
  if (a === "reset") {
    if (confirm("Сбросить все данные?")) { reset(); toast("Демо-данные восстановлены"); location.hash = "#/home"; render(); }
    return;
  }
  if (a === "notify-perm") {
    if ("Notification" in window) {
      Notification.requestPermission().then((p) => toast(p === "granted" ? "Уведомления включены" : "Разрешение не выдано"));
    } else toast("Браузер не поддерживает уведомления");
    return;
  }
});

document.addEventListener("submit", async (e) => {
  const f = e.target.closest("form[data-form]"); if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form;
  const fd = new FormData(f);

  if (kind === "login") {
    const loginv = fd.get("login").trim(), pass = fd.get("pass");
    const u = db.users.find((x) => x.login === loginv && x.pass === pass);
    if (!u) return toast("Неверный логин или пароль");
    login(u.id); toast(`Добро пожаловать, ${u.name.split(" ")[1] || u.name}`);
    location.hash = u.role === "teacher" ? "#/teacher" : u.role === "admin" ? "#/admin" : "#/home";
    render(); return;
  }

  if (kind === "register") {
    const loginv = String(fd.get("login")).trim().toLowerCase();
    if (db.users.some((x) => x.login === loginv)) return toast("Такой логин уже занят");
    const u = { id: uid("u"), login: loginv, pass: String(fd.get("pass")), role: "student",
      name: String(fd.get("name")).trim(), group: String(fd.get("group")).trim(),
      gradebook: String(fd.get("gradebook")).trim(), birthYear: Number(fd.get("birthYear")) };
    db.users.push(u); save(); login(u.id); toast("Аккаунт создан");
    location.hash = "#/home"; render(); return;
  }

  if (kind === "submit") {
    const u = me(); const taskId = f.dataset.task;
    let s = db.submissions.find((x) => x.taskId === taskId && x.studentId === u.id);
    if (!s) { s = { id: uid("sub"), taskId, studentId: u.id, files: [], code: "", score: null, verdict: null, teacherComment: "", status: "submitted" }; db.submissions.push(s); }
    const files = fd.getAll("files").filter((x) => x && x.size);
    for (const file of files) {
      if (file.size > 300 * 1024) { toast(`Файл «${file.name}» больше 300 КБ — пропущен`); continue; }
      const data = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); });
      s.files.push({ name: file.name, size: file.size, data });
    }
    const codeEl = $("#code-" + taskId); if (codeEl) s.code = codeEl.value;
    s.comment = String(fd.get("comment") || "");
    s.submittedAt = new Date().toISOString(); s.status = "submitted";
    save(); toast("Работа отправлена на проверку"); render(); return;
  }

  if (kind === "grade") {
    const s = db.submissions.find((x) => x.id === f.dataset.sub);
    s.score = Number(fd.get("score")); s.verdict = fd.get("verdict");
    s.teacherComment = String(fd.get("teacherComment") || "");
    s.status = "graded"; save();
    db.notifications.push({ id: uid("n"), userId: s.studentId, title: "Оценка выставлена", text: `${db.tasks.find((t) => t.id === s.taskId).title}: ${s.score} балл(ов), ${s.verdict}`, at: new Date().toISOString(), read: false });
    save(); closeModal(); toast("Оценка сохранена"); render(); return;
  }
});

window.addEventListener("hashchange", render);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
render();
})();
