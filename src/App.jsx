import { useMemo, useState } from 'react';
import { Calendar, Check, Flame, Home, Plus, Settings, Trash2, Utensils } from 'lucide-react';

const KEY = 'snapcal_meal_logs_v1';
const GOAL_KEY = 'snapcal_user_goals_v1';
const TYPES = [{ id: 'breakfast', label: '早餐', emoji: '🌅' }, { id: 'lunch', label: '午餐', emoji: '☀️' }, { id: 'dinner', label: '晚餐', emoji: '🌙' }, { id: 'snack', label: '點心', emoji: '🍎' }];
const defaults = { calories: 1600, protein: 100, carbs: 180, fat: 53 };
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const starterLogs = () => [
  { id: 'sample-1', date: todayKey(), mealType: 'breakfast', name: '無糖豆漿、水煮蛋', calories: 290, protein: 26, carbs: 11, fat: 16 },
  { id: 'sample-2', date: todayKey(), mealType: 'lunch', name: '舒肥雞胸便當', calories: 540, protein: 42, carbs: 55, fat: 14 }
];
function read(key, fallback) { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } }
function App() {
  const [tab, setTab] = useState('today');
  const [logs, setLogs] = useState(() => read(KEY, starterLogs()));
  const [goals, setGoals] = useState(() => ({ ...defaults, ...read(GOAL_KEY, {}) }));
  const [draft, setDraft] = useState({ name: '', mealType: 'lunch', calories: '', protein: '', carbs: '', fat: '' });
  const [notice, setNotice] = useState('');
  const today = todayKey();
  const todayLogs = useMemo(() => logs.filter((entry) => entry.date === today), [logs, today]);
  const totals = useMemo(() => todayLogs.reduce((sum, entry) => ({ calories: sum.calories + Number(entry.calories || 0), protein: sum.protein + Number(entry.protein || 0), carbs: sum.carbs + Number(entry.carbs || 0), fat: sum.fat + Number(entry.fat || 0) }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [todayLogs]);
  const saveLogs = (next) => { setLogs(next); localStorage.setItem(KEY, JSON.stringify(next)); };
  const saveGoal = (next) => { setGoals(next); localStorage.setItem(GOAL_KEY, JSON.stringify(next)); };
  const addMeal = (event) => {
    event.preventDefault();
    if (!draft.name.trim()) return;
    saveLogs([{ ...draft, id: `${Date.now()}`, date: today, calories: Number(draft.calories) || 0, protein: Number(draft.protein) || 0, carbs: Number(draft.carbs) || 0, fat: Number(draft.fat) || 0 }, ...logs]);
    setDraft({ name: '', mealType: 'lunch', calories: '', protein: '', carbs: '', fat: '' });
    setNotice('已儲存飲食紀錄');
    setTimeout(() => setNotice(''), 2200);
    setTab('today');
  };
  const removeMeal = (id) => saveLogs(logs.filter((entry) => entry.id !== id));
  const pct = Math.min(100, Math.round(totals.calories / Math.max(1, goals.calories) * 100));
  const dateLabel = new Intl.DateTimeFormat('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(`${today}T00:00:00`));
  const nav = [{ id: 'today', label: '今日', Icon: Home }, { id: 'history', label: '回顧', Icon: Calendar }, { id: 'add', label: '新增', Icon: Plus }, { id: 'settings', label: '設定', Icon: Settings }];
  return <div className="min-h-screen flex justify-center bg-[#e9efec]"><div className="w-full max-w-[440px] min-h-screen bg-[#f6f8f7] pb-24 shadow-xl">
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-emerald-100 bg-[#f6f8f7]/95 px-5 py-3.5 backdrop-blur"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-600 text-white"><Utensils size={17} /></span><strong>拍拍算熱量 <span className="text-xs text-emerald-600">SnapCal</span></strong></div><span className="text-xs text-slate-500">目標 {goals.calories} kcal</span></header>
    <main className="space-y-4 px-4 pt-4">
      {tab === 'today' && <>
        <div><p className="text-xs text-emerald-700">{dateLabel}</p><h1 className="text-xl font-bold">今日總覽</h1></div>
        <section className="rounded-3xl border border-emerald-50 bg-white p-5 shadow-sm"><div className="mx-auto grid h-40 w-40 place-items-center rounded-full" style={{ background: `conic-gradient(#10b981 ${pct}%, #e2e8f0 0)` }}><div className="grid h-[124px] w-[124px] place-content-center rounded-full bg-white text-center"><span className="text-xs text-slate-400">{totals.calories > goals.calories ? '已超過目標' : '今日剩餘'}</span><strong className="text-3xl text-emerald-700">{Math.abs(goals.calories - Math.round(totals.calories))}</strong><span className="text-xs text-slate-400">kcal</span></div></div><div className="mt-4 grid grid-cols-2 border-t pt-4 text-center"><div><p className="text-xs text-slate-400">已攝取熱量</p><strong>{Math.round(totals.calories)} kcal</strong></div><div className="border-l"><p className="text-xs text-slate-400">每日目標</p><strong>{goals.calories} kcal</strong></div></div></section>
        <section className="space-y-3 rounded-3xl border border-emerald-50 bg-white p-4 shadow-sm"><h2 className="flex items-center gap-2 text-sm font-bold"><Flame size={17} className="text-emerald-600" />三大營養素</h2>{[['蛋白質', totals.protein, goals.protein, 'bg-emerald-500'], ['碳水化合物', totals.carbs, goals.carbs, 'bg-teal-400'], ['脂肪', totals.fat, goals.fat, 'bg-amber-400']].map(([label, value, goal, color]) => <div key={label}><div className="mb-1 flex justify-between text-xs"><span>{label}</span><span>{Math.round(value)} / {goal}g</span></div><div className="h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min(100, value / Math.max(1, goal) * 100)}%` }} /></div></div>)}</section>
        {TYPES.map((type) => { const meals = todayLogs.filter((entry) => entry.mealType === type.id); return <section key={type.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"><div className="mb-2 flex justify-between"><strong>{type.emoji} {type.label}</strong><span className="text-xs text-emerald-700">{meals.reduce((sum, meal) => sum + Number(meal.calories), 0)} kcal</span></div>{meals.length ? meals.map((meal) => <div key={meal.id} className="flex items-center justify-between border-t py-2 text-sm"><span>{meal.name}</span><span className="flex items-center gap-2 text-xs">{meal.calories} kcal<button onClick={() => removeMeal(meal.id)} aria-label="刪除紀錄" className="text-slate-400 hover:text-rose-500"><Trash2 size={15} /></button></span></div>) : <button onClick={() => { setDraft({ ...draft, mealType: type.id }); setTab('add'); }} className="w-full rounded-xl border border-dashed py-2 text-xs text-slate-400"><Plus size={14} className="mr-1 inline" />新增{type.label}紀錄</button>}</section>; })}
      </>}
      {tab === 'add' && <><div><h1 className="text-xl font-bold">新增飲食紀錄</h1><p className="mt-1 text-xs text-slate-400">填寫餐點與估算營養數值</p></div><form onSubmit={addMeal} className="space-y-4 rounded-3xl bg-white p-4 shadow-sm"><label className="block text-xs text-slate-500">餐點名稱<input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="例如：雞胸便當、無糖豆漿" className="mt-1 w-full rounded-xl border bg-slate-50 p-3 text-sm" /></label><label className="block text-xs text-slate-500">餐別<select value={draft.mealType} onChange={(e) => setDraft({ ...draft, mealType: e.target.value })} className="mt-1 w-full rounded-xl border bg-slate-50 p-3 text-sm">{TYPES.map((type) => <option value={type.id} key={type.id}>{type.emoji} {type.label}</option>)}</select></label><div className="grid grid-cols-2 gap-3">{[['calories', '熱量 (kcal)'], ['protein', '蛋白質 (g)'], ['carbs', '碳水 (g)'], ['fat', '脂肪 (g)']].map(([field, label]) => <label key={field} className="text-xs text-slate-500">{label}<input min="0" type="number" value={draft[field]} onChange={(e) => setDraft({ ...draft, [field]: e.target.value })} className="mt-1 w-full rounded-xl border bg-slate-50 p-3 text-sm" /></label>)}</div><button className="w-full rounded-xl bg-emerald-600 py-3 font-bold text-white"><Check size={16} className="mr-1 inline" />儲存紀錄</button></form><p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">AI 照片／文字辨識尚未連接服務；請手動輸入估算數值。</p></>}
      {tab === 'history' && <><h1 className="text-xl font-bold">飲食回顧</h1><section className="space-y-2 rounded-3xl bg-white p-4 shadow-sm"><p className="text-sm font-bold">所有紀錄 · {logs.length} 筆</p>{logs.length ? logs.slice().sort((a, b) => b.date.localeCompare(a.date)).map((meal) => <div key={meal.id} className="flex justify-between border-t py-3"><div><p className="text-xs text-emerald-700">{meal.date} · {TYPES.find((type) => type.id === meal.mealType)?.label}</p><p className="text-sm">{meal.name}</p></div><strong className="text-sm">{meal.calories} kcal</strong></div>) : <p className="py-6 text-center text-sm text-slate-400">尚無飲食紀錄</p>}</section></>}
      {tab === 'settings' && <><h1 className="text-xl font-bold">設定與資料管理</h1><section className="space-y-4 rounded-3xl bg-white p-5 shadow-sm"><h2 className="font-bold">每日營養目標</h2>{Object.entries({ calories: '熱量 (kcal)', protein: '蛋白質 (g)', carbs: '碳水 (g)', fat: '脂肪 (g)' }).map(([key, label]) => <label key={key} className="block text-xs text-slate-500">{label}<input min="1" type="number" value={goals[key]} onChange={(e) => saveGoal({ ...goals, [key]: Math.max(1, Number(e.target.value) || 1) })} className="mt-1 w-full rounded-xl border bg-slate-50 p-3 text-sm font-bold" /></label>)}</section><button onClick={() => { saveLogs(starterLogs()); saveGoal(defaults); }} className="w-full rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-600">重置範例資料</button></>}
    </main>
    <nav className="fixed bottom-0 left-1/2 z-10 flex w-full max-w-[440px] -translate-x-1/2 justify-around border-t bg-white/95 px-3 pb-4 pt-2 backdrop-blur">{nav.map(({ id, label, Icon }) => <button key={id} onClick={() => setTab(id)} className={`flex min-w-14 flex-col items-center gap-1 text-xs ${tab === id ? 'text-emerald-600' : 'text-slate-400'}`}><Icon size={20} /><span>{label}</span></button>)}</nav>
    {notice && <div role="status" className="fixed bottom-20 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs text-white">{notice}</div>}
  </div></div>;
}

export default App;
