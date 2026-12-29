'use client';
import { useEffect, useState } from 'react';
import { loadDb } from '../lib/data';

const COMMON = ['Attendance', 'Announcements'];
const PAGES = {
  admin: ['Dashboard', 'Courses', 'Students', 'Teachers', 'Lessons', 'Grades', ...COMMON],
  teacher: ['Dashboard', 'Courses', 'Lessons', 'Grades', 'Assignments', 'Quizzes', ...COMMON],
  student: ['Dashboard', 'Courses', 'Lessons', 'Grades', 'Assignments', 'Quizzes', ...COMMON],
};

function Form({ onSave, label, children }) {
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.currentTarget));
      for (const k in d) d[k] = d[k].trim();
      if (Object.values(d).some((v) => !v)) return;
      onSave(d);
      e.currentTarget.reset();
    }}>{children}<button className="p">{label}</button></form>
  );
}
const input = (name, ph, type = 'text', value) => <input name={name} type={type} placeholder={ph} aria-label={ph} defaultValue={value} required />;
const select = (name, list) => <select name={name} aria-label={name}>{list.map((i) => <option key={i.id} value={i.id}>{i.n}</option>)}</select>;

export default function App() {
  const [db, setDb] = useState(null);
  const [me, setMe] = useState(null);
  const [page, setPage] = useState('Dashboard');
  const [q, setQ] = useState('');
  const [sure, setSure] = useState('');
  const [edit, setEdit] = useState(0);
  const [role, setRole] = useState('admin');

  useEffect(() => { setDb(loadDb()); }, []);
  useEffect(() => { if (db) try { localStorage.setItem('lms', JSON.stringify(db)); } catch {} }, [db]);
  if (!db) return null;

  const up = (fn) => setDb((old) => { const n = structuredClone(old); fn(n); return n; });
  const add = (list, item) => up((n) => n[list].push({ id: Date.now(), ...item }));

  if (!me) return (
    <div className="login">
      <section><h3><span className="logo">IH</span>IlmHub</h3><h1>Student and staff portal</h1><p>Courses, assignments, quizzes and attendance in one place.</p></section>
      <div><h2>Sign in</h2>
        <form onSubmit={(e) => { e.preventDefault(); setMe({ role, id: Number(e.currentTarget.s?.value) }); setPage('Dashboard'); }}>
          <label>Role<select value={role} onChange={(e) => setRole(e.target.value)}><option value="admin">Admin</option><option value="teacher">Teacher</option><option value="student">Student</option></select></label>
          {role === 'student' && select('s', db.students)}
          <label>Email<input type="email" key={role} defaultValue={role + '@ilmhub.demo'} /></label>
          <label>Password<input type="password" defaultValue="demo123" /></label>
          <button className="p">Sign in</button>
        </form><small>Demo login only.</small>
      </div>
    </div>
  );

  const stu = me.role === 'student';
  const mine = stu ? db.courses.filter((c) => c.e.includes(me.id)) : db.courses;
  const ids = mine.map((c) => c.id);
  const cname = (id) => db.courses.find((c) => c.id === id)?.n || '';
  const sname = (id) => db.students.find((s) => s.id === Number(id))?.n || '';
  const userName = stu ? sname(me.id) : me.role;
  const pct = (id) => {
    const days = Object.values(db.att).filter((d) => id in d);
    return days.length ? Math.round((days.filter((d) => d[id]).length / days.length) * 100) + '%' : 'N/A';
  };
  const row = (key, a, b, c) => `${a} ${b}`.toLowerCase().includes(q.toLowerCase()) && (
    <div className="row" key={key}><div><strong>{a}</strong><small>{b}</small></div><div>{c}</div></div>
  );
  const del = (list, id) => (
    <button className="d" onClick={() => {
      if (sure !== list + id) return setSure(list + id);
      up((n) => {
        n[list] = n[list].filter((i) => i.id !== id);
        if (list === 'courses') for (const k of ['lessons', 'tasks', 'quizzes']) n[k] = n[k].filter((i) => i.c !== id);
        if (list === 'students') n.courses.forEach((c) => { c.e = c.e.filter((s) => s !== id); });
      });
    }}>{sure === list + id ? 'Confirm delete?' : 'Delete'}</button>
  );
  const card = (c, foot) => (
    <div className="row card" key={c.id}><div><strong>{c.n}</strong><small>{c.t} · {c.e.length} students</small></div><footer>{foot}</footer></div>
  );
  const match = (c) => `${c.n} ${c.t}`.toLowerCase().includes(q.toLowerCase());

  const views = {
    Dashboard: () => {
      const stats = stu
        ? [['My courses', mine.length], ['Pending assignments', db.tasks.filter((t) => ids.includes(t.c) && !t.sub[me.id]).length], ['Attendance', pct(me.id)]]
        : [['Courses', db.courses.length], ['Students', db.students.length], ['Teachers', db.teachers.length], ['Assignments', db.tasks.length]];
      return <>
        <div className="stats">{stats.map(([l, v]) => <div key={l}><b>{v}</b>{l}</div>)}</div>
        <h3>Courses</h3><div className="grid">{mine.map((c) => card(c))}</div>
        <h3>Latest announcements</h3>{db.news.slice(-3).reverse().map((n) => row(n.id, n.n, ''))}
      </>;
    },
    Courses: () => <>
      {!stu && <Form label="Add course" onSave={(d) => add('courses', { ...d, e: [] })}>{input('n', 'Course name')}<select name="t" aria-label="Teacher">{db.teachers.map((t) => <option key={t.id}>{t.n}</option>)}</select></Form>}
      <div className="grid">{db.courses.filter(match).map((c) => card(c, stu
        ? <button onClick={() => up((n) => { const x = n.courses.find((i) => i.id === c.id); x.e = x.e.includes(me.id) ? x.e.filter((s) => s !== me.id) : [...x.e, me.id]; })}>{c.e.includes(me.id) ? 'Drop' : 'Enroll'}</button>
        : edit === c.id
          ? <Form label="Save" onSave={(d) => { up((n) => Object.assign(n.courses.find((i) => i.id === c.id), d)); setEdit(0); }}>{input('n', 'Course name', 'text', c.n)}{input('t', 'Teacher', 'text', c.t)}</Form>
          : <><button onClick={() => setEdit(c.id)}>Edit</button> {del('courses', c.id)}</>))}</div>
    </>,
    Students: () => <>
      <Form label="Add student" onSave={(d) => add('students', d)}>{input('n', 'Student name')}</Form>
      <Form label="Enroll" onSave={(d) => up((n) => { const c = n.courses.find((i) => i.id === +d.c); if (c && !c.e.includes(+d.s)) c.e.push(+d.s); })}>{select('s', db.students)}{select('c', db.courses)}</Form>
      {db.students.map((s) => row(s.id, s.n, db.courses.filter((c) => c.e.includes(s.id)).map((c) => c.n).join(', ') || 'No courses', del('students', s.id)))}
    </>,
    Teachers: () => <>
      <Form label="Add teacher" onSave={(d) => add('teachers', d)}>{input('n', 'Teacher name')}</Form>
      {db.teachers.map((t) => row(t.id, t.n, db.courses.filter((c) => c.t === t.n).map((c) => c.n).join(', ') || 'No courses', del('teachers', t.id)))}
    </>,
    Lessons: () => <>
      {!stu && <Form label="Add lesson" onSave={(d) => add('lessons', { ...d, c: +d.c, done: [] })}>{select('c', db.courses)}{input('n', 'Lesson title')}{input('body', 'Notes or video link')}</Form>}
      {db.lessons.filter((l) => ids.includes(l.c)).map((l) => row(l.id, l.n, `${cname(l.c)} · ${l.body}`, stu
        ? <button onClick={() => up((n) => { const x = n.lessons.find((i) => i.id === l.id); x.done = x.done.includes(me.id) ? x.done.filter((s) => s !== me.id) : [...x.done, me.id]; })}>{l.done.includes(me.id) ? 'Completed' : 'Mark complete'}</button>
        : del('lessons', l.id)))}
    </>,
    Assignments: () => <>
      {!stu && <Form label="Create assignment" onSave={(d) => add('tasks', { ...d, c: +d.c, sub: {} })}>{select('c', db.courses)}{input('n', 'Assignment')}{input('due', 'Due date', 'date')}</Form>}
      {db.tasks.filter((t) => ids.includes(t.c)).map((t) => {
        const mineSub = t.sub[me.id];
        const info = `${cname(t.c)}, due ${t.due}`;
        if (stu) return row(t.id, t.n, mineSub ? `${info}, marks: ${mineSub.g ?? 'pending'}` : info, mineSub ? 'Submitted' : <Form label="Submit" onSave={(d) => up((n) => { n.tasks.find((i) => i.id === t.id).sub[me.id] = d; })}>{input('text', 'Answer or link')}</Form>);
        return <div key={t.id}>{row('t', t.n, info, del('tasks', t.id))}{Object.entries(t.sub).map(([s, v]) => row(s, sname(s), `${v.text}, marks: ${v.g ?? 'pending'}`, <Form label="Grade" onSave={(d) => up((n) => { n.tasks.find((i) => i.id === t.id).sub[s].g = Math.min(100, Math.max(0, +d.g)); })}>{input('g', 'Marks /100', 'number')}</Form>))}</div>;
      })}
    </>,
    Quizzes: () => <>
      {!stu && <Form label="Add question" onSave={(d) => add('quizzes', { c: +d.c, q: d.q, o: [d.a, d.b, d.d], a: 0, r: {} })}>{select('c', db.courses)}{input('q', 'Question')}{input('a', 'Correct answer')}{input('b', 'Wrong option 1')}{input('d', 'Wrong option 2')}</Form>}
      {db.quizzes.filter((z) => ids.includes(z.c)).map((z) => row(z.id, z.q, cname(z.c), !stu ? del('quizzes', z.id)
        : me.id in z.r ? (z.r[me.id] ? 'Correct' : `Incorrect, answer: ${z.o[z.a]}`)
        : [1, 0, 2].map((i) => <button key={i} onClick={() => up((n) => { n.quizzes.find((x) => x.id === z.id).r[me.id] = i === z.a; })}>{z.o[i]}</button>)))}
    </>,
    Grades: () => db.students.filter((s) => !stu || s.id === me.id).map((s) => {
      const marks = db.tasks.map((t) => t.sub[s.id]?.g).filter((g) => g != null);
      const quiz = db.quizzes.filter((z) => s.id in z.r);
      const avg = marks.length ? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length) + '%' : 'N/A';
      return row(s.id, s.n, `Assignments: ${avg} · Quizzes: ${quiz.filter((z) => z.r[s.id]).length}/${quiz.length} · Attendance: ${pct(s.id)}`);
    }),
    Attendance: () => {
      const day = new Date().toLocaleDateString('en-CA');
      if (stu) return Object.keys(db.att).filter((d) => me.id in db.att[d]).map((d) => row(d, d, db.att[d][me.id] ? 'Present' : 'Absent'));
      return db.students.map((s) => row(s.id, s.n, `Overall ${pct(s.id)}`, [1, 0].map((v) => <button key={v} className={db.att[day]?.[s.id] === v ? 'p' : ''} onClick={() => up((n) => { (n.att[day] ??= {})[s.id] = v; })}>{v ? 'Present' : 'Absent'}</button>)));
    },
    Announcements: () => <>
      {!stu && <Form label="Post" onSave={(d) => add('news', d)}>{input('n', 'New announcement')}</Form>}
      {[...db.news].reverse().map((n) => row(n.id, n.n, '', !stu && del('news', n.id)))}
    </>,
  };

  const go = (p) => { setPage(p); setQ(''); setSure(''); setEdit(0); };
  return (
    <div className="app">
      <header className="mast"><h3><span className="logo">IH</span>IlmHub</h3><div className="who"><strong>{userName}</strong></div></header>
      <nav>{PAGES[me.role].map((p) => <button key={p} className={p === page ? 'on' : ''} onClick={() => go(p)}>{p}</button>)}<button onClick={() => setMe(null)}>Logout</button></nav>
      <main key={page} className="enter">
        <div className="crumb">Home / {page}</div><div className="top"><h1>{page}</h1></div>
        {page !== 'Dashboard' && <input className="find" type="search" placeholder="Search" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />}
        {views[page]()}
      </main>
      <footer className="foot">IlmHub · Learning Management System</footer>
    </div>
  );
}
