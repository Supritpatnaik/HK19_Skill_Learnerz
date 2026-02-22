import React, { useState, useEffect } from 'react';
import { ChevronRight, Calendar, Star, TrendingUp, Compass, Clock, Flame, BookOpen, Zap, Target, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/* ─── Real-time clock hook ─────────────────────────── */
function useClock() {
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);
    return now;
}

/* ─── Greeting based on hour ─────────────────────────── */
function getGreeting(hour) {
    if (hour >= 5 && hour < 12)  return { text: 'Good Morning',   emoji: '☀️' };
    if (hour >= 12 && hour < 17) return { text: 'Good Afternoon', emoji: '🌤️' };
    if (hour >= 17 && hour < 21) return { text: 'Good Evening',   emoji: '🌆' };
    return { text: 'Good Night', emoji: '🌙' };
}

/* ─── Mini calendar for dashboard card ─────────────────── */
function MiniCalendar({ now }) {
    const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const DAYS = ['S','M','T','W','T','F','S'];
    const today = now.getDate();
    const month = now.getMonth();
    const year  = now.getFullYear();
    // Show a 7-day window centred around today
    const start = today - 3;
    const week  = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(year, month, start + i);
        return d.getDate();
    });
    const startDay = new Date(year, month, start).getDay();

    return (
        <div className="bg-white/50 backdrop-blur-md rounded-2xl p-4 mb-3 shrink-0">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-[#3a2c27]">{MONTHS[month]}</span>
                <span className="text-xs font-black text-orange-600">Today: {today}</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center mb-1">
                {DAYS.map((d, i) => <span key={i} className="text-[9px] font-bold text-[#5c4a43]">{d}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
                {week.map((d, i) => (
                    <div key={i} className={`aspect-square flex items-center justify-center text-[10px] font-black rounded-lg ${
                        d === today ? 'bg-orange-500 text-white shadow-sm' : 'text-[#3a2c27] hover:bg-white/60'
                    }`}>{d}</div>
                ))}
            </div>
        </div>
    );
}

/* ─── Animated progress bar ─────────────────────────── */
function Bar({ pct, color = 'bg-brand-primary' }) {
    const [width, setWidth] = useState(0);
    useEffect(() => { setTimeout(() => setWidth(pct), 200); }, [pct]);
    return (
        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${width}%` }} />
        </div>
    );
}

/* ─── Dashboard ─────────────────────────────────────── */
const Dashboard = () => {
    const { user } = useAuth();
    const now = useClock();
    const hour = now.getHours();
    const { text: greeting, emoji } = getGreeting(hour);

    // Streak counter (persisted in localStorage)
    const [streak] = useState(() => {
        const saved = localStorage.getItem('tutorlm_streak');
        return saved ? parseInt(saved, 10) : 14;
    });

    // Focus score live fake-fluctuator (realistic feel)
    const [focusScore, setFocusScore] = useState(9.2);
    useEffect(() => {
        const id = setInterval(() => {
            setFocusScore(prev => {
                const delta = (Math.random() - 0.5) * 0.1;
                return Math.max(8.5, Math.min(10, parseFloat((prev + delta).toFixed(1))));
            });
        }, 4000);
        return () => clearInterval(id);
    }, []);

    // Today's tasks with toggle
    const [tasks, setTasks] = useState([
        { id: 1, title: 'Thermodynamics Quiz', time: '10:00 AM', done: true },
        { id: 2, title: 'History Essay Draft', time: '02:30 PM', done: false },
        { id: 3, title: 'Math Formulas Review', time: '05:00 PM', done: false },
    ]);
    const toggleTask = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
    const doneTasks = tasks.filter(t => t.done).length;

    // Display name
    let firstName = 'USER';
    if (user?.user_metadata?.name) {
        firstName = user.user_metadata.name.split(' ')[0].toUpperCase();
    } else if (user?.email) {
        firstName = user.email.split('@')[0].replace(/[0-9]/g, '').substring(0, 6).toUpperCase();
    }

    // Live clock string
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    // XP calculated from streak (demo)
    const totalXP = streak * 600 + 402;

    // Weekly bar heights (last 6 days + today)
    const DAYS_SHORT = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const todayIdx = now.getDay() === 0 ? 6 : now.getDay() - 1; // 0=Mon
    const barHeights = [45, 70, 38, 60, 85, 62, 50];

    return (
        <div className="w-full h-full max-w-[1200px] mx-auto flex flex-col gap-6 font-sans animate-fade-in">

            {/* ── Top Row ─────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[320px]">

                {/* Hero Welcome Card */}
                <div className="lg:col-span-8 rounded-[32px] overflow-hidden relative shadow-lg shadow-brand-primary/10 bg-gradient-to-br from-[#277484] via-[#75a6a3] to-[#fad5c4] p-8 md:p-12 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">

                    {/* Decorative circles */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                    <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 pointer-events-none" />

                    <div className="z-10 relative">
                        <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-4 h-4 text-white/70" />
                            <span className="text-white/70 font-semibold text-sm font-mono">{timeStr}</span>
                            <span className="text-white/40 mx-1">·</span>
                            <span className="text-white/70 font-semibold text-sm">{dateStr}</span>
                        </div>
                        <h1 className="text-white text-4xl sm:text-5xl font-black tracking-tight">
                            {greeting}, {firstName} {emoji}
                        </h1>
                        <p className="text-white/80 font-semibold mt-2 text-base">Ready to level up your learning today?</p>
                    </div>

                    <div className="flex flex-wrap gap-8 z-10 relative">
                        {/* Streak */}
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm shadow-sm">
                                <Flame className="w-5 h-5 text-orange-300" />
                            </div>
                            <div>
                                <p className="text-white/80 text-xs font-black uppercase tracking-widest">Daily Streak</p>
                                <p className="text-white font-black text-2xl">{streak} Days 🔥</p>
                            </div>
                        </div>
                        {/* Focus Score */}
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm shadow-sm">
                                <Zap className="w-5 h-5 text-yellow-300" />
                            </div>
                            <div>
                                <p className="text-white/80 text-xs font-black uppercase tracking-widest">Focus Score</p>
                                <p className="text-white font-black text-2xl">{focusScore}</p>
                            </div>
                        </div>
                        {/* Tasks done */}
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm shadow-sm">
                                <Target className="w-5 h-5 text-green-300" />
                            </div>
                            <div>
                                <p className="text-white/80 text-xs font-black uppercase tracking-widest">Tasks Today</p>
                                <p className="text-white font-black text-2xl">{doneTasks}/{tasks.length}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Study Planner Card */}
                <div className="lg:col-span-4 rounded-[32px] bg-[#fad5c4] p-5 flex flex-col relative shadow-sm h-full max-h-[320px] transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-[#3a2c27] font-black text-sm">Study Planner</p>
                        <Calendar className="w-4 h-4 text-orange-600" />
                    </div>

                    <MiniCalendar now={now} />

                    {/* Task progress bar */}
                    <div className="mb-2">
                        <div className="flex justify-between text-[10px] font-black text-[#5c4a43] mb-1">
                            <span>Daily Goal</span>
                            <span>{doneTasks}/{tasks.length} done</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/40 rounded-full overflow-hidden">
                            <div className="h-full bg-orange-500 rounded-full transition-all duration-700"
                                style={{ width: `${(doneTasks / tasks.length) * 100}%` }} />
                        </div>
                    </div>

                    <p className="text-[10px] font-black text-[#3a2c27] mb-1.5 uppercase tracking-widest">Today's Tasks</p>
                    <div className="flex flex-col gap-1.5 overflow-y-auto flex-1 pr-0.5">
                        {tasks.map(task => (
                            <button key={task.id} onClick={() => toggleTask(task.id)}
                                className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all group shrink-0 ${
                                    task.done ? 'bg-white/40 border-white/30 opacity-70' : 'bg-white/70 border-white/50 hover:bg-white shadow-sm'
                                }`}>
                                <div>
                                    <p className={`text-[11px] font-black leading-tight ${task.done ? 'line-through text-[#5c4a43]/60' : 'text-[#3a2c27] group-hover:text-brand-primary'}`}>
                                        {task.title}
                                    </p>
                                    <p className="text-[9px] font-bold text-[#5c4a43]/70">{task.time}</p>
                                </div>
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                    task.done ? 'border-green-500 bg-green-500' : 'border-orange-400 group-hover:bg-orange-100'
                                }`}>
                                    {task.done && <CheckCircle className="w-2.5 h-2.5 text-white" />}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Bottom Row ───────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4">

                {/* User Performance */}
                <div className="flex flex-col">
                    <h3 className="text-xs font-black text-brand-muted uppercase tracking-widest mb-3">User Performance</h3>
                    <div className="bg-[#f8f9fc] rounded-[24px] p-5 flex-1 shadow-sm border border-gray-100 flex flex-col justify-between min-h-[220px] transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-brand-primary p-2.5 rounded-xl text-white">
                                    <Star className="w-4 h-4 stroke-[3]" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-black text-[#1e1e1e]">{totalXP.toLocaleString()} XP</h4>
                                    <p className="text-[10px] font-bold text-gray-400">Total XP earned</p>
                                </div>
                            </div>
                            <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                <TrendingUp className="w-4 h-4 text-green-500" />
                            </div>
                        </div>

                        {/* Live Bar Chart */}
                        <div>
                            <div className="flex items-end justify-between h-20 gap-1.5 mb-2">
                                {DAYS_SHORT.slice(0, 6).map((day, i) => {
                                    const isToday = i === todayIdx;
                                    return (
                                        <div key={day} className="flex flex-col items-center gap-1 flex-1 h-full justify-end group">
                                            <div
                                                className={`w-full rounded-t-lg transition-all duration-1000 cursor-pointer group-hover:opacity-100 ${
                                                    isToday ? 'bg-brand-primary' : 'bg-gray-200 group-hover:bg-brand-primary/50'
                                                }`}
                                                style={{ height: `${barHeights[i]}%` }}
                                            />
                                            <span className={`text-[8px] font-black uppercase ${isToday ? 'text-brand-primary' : 'text-gray-400'}`}>{day}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <Bar pct={Math.round((streak / 30) * 100)} color="bg-brand-primary" />
                            <p className="text-[10px] font-bold text-gray-400 mt-1">{streak}/30 day monthly streak</p>
                        </div>
                    </div>
                </div>

                {/* Recently Discussed */}
                <div className="flex flex-col">
                    <h3 className="text-xs font-black text-brand-muted uppercase tracking-widest mb-3">Recently Discussed</h3>
                    <div className="bg-[#f8f9fc] rounded-[24px] p-5 flex-1 shadow-sm border border-gray-100 min-h-[220px] transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col justify-center">
                        <div className="flex flex-col gap-0">
                            {[
                                { name: 'Quantum Physics',  status: 'Exam Prep',    score: 'Hard',   color: 'bg-[#fad5c4]',  textColor: 'text-orange-600', dot: 'bg-orange-400' },
                                { name: 'Linear Algebra',   status: 'Homework',     score: 'Medium', color: 'bg-green-100',  textColor: 'text-green-600',  dot: 'bg-green-400' },
                                { name: 'Cell Biology',     status: 'Just browsed', score: 'Easy',   color: 'bg-blue-100',   textColor: 'text-blue-600',   dot: 'bg-blue-400' },
                            ].map((topic, i, arr) => (
                                <div key={i} className={`flex items-center justify-between py-3 ${i < arr.length - 1 ? 'border-b border-gray-100' : ''}`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-brand-dark ${topic.color}`}>
                                            {topic.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h5 className="text-sm font-black text-[#1e1e1e]">{topic.name}</h5>
                                            <div className="flex items-center gap-1">
                                                <span className={`w-1.5 h-1.5 rounded-full ${topic.dot}`} />
                                                <p className="text-[10px] font-bold text-gray-400">{topic.status}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <span className={`text-xs font-black px-2 py-1 rounded-full ${topic.color} ${topic.textColor}`}>{topic.score}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <BookOpen className="w-4 h-4 text-brand-primary" />
                                    <span className="text-xs font-black text-brand-muted">3 topics this session</span>
                                </div>
                                <ChevronRight className="w-4 h-4 text-gray-300" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Explore Features */}
                <div className="flex flex-col">
                    <h3 className="text-xs font-black text-brand-muted uppercase tracking-widest mb-3">Explore Features</h3>
                    <div
                        className="bg-[#f8f9fc] rounded-[24px] p-5 flex-1 shadow-sm border border-gray-100 relative overflow-hidden flex flex-col items-center justify-center text-center gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer group min-h-[220px]"
                        onClick={() => {
                            const btn = Array.from(document.querySelectorAll('button')).find(el => el.textContent.trim() === 'Features');
                            if (btn) btn.click();
                        }}
                    >
                        {/* Bg pulse */}
                        <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/3 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[24px]" />

                        <div className="bg-brand-primary/10 p-5 rounded-full text-brand-primary shadow-inner group-hover:scale-110 transition-transform duration-300 relative z-10">
                            <Compass className="w-10 h-10 stroke-[1.5]" />
                        </div>

                        <div className="relative z-10">
                            <h4 className="font-black text-brand-text mb-1">Discover AI Tools</h4>
                            <p className="text-xs text-brand-muted max-w-[200px] mx-auto leading-relaxed">
                                AI Avatar · Notes · Exams · Analysis · Planner
                            </p>
                        </div>

                        <button
                            className="bg-brand-primary text-white px-6 py-2.5 rounded-full text-xs font-black shadow-md shadow-brand-primary/30 hover:scale-110 hover:shadow-lg hover:shadow-brand-primary/40 transition-all duration-300 relative z-10"
                            onClick={e => {
                                e.stopPropagation();
                                const btn = Array.from(document.querySelectorAll('button')).find(el => el.textContent.trim() === 'Features');
                                if (btn) btn.click();
                            }}
                        >
                            Go to Features →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
