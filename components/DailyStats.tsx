import React from 'react';

interface Stats {
  present: number;
  late: number;
  absent: number;
  homeworkPrepared: number;
  materialsReady: number;
  behaviourExemplary: number;
  totalStudents: number;
}

interface DailyStatsProps {
  stats: Stats;
}

// Fix: Replaced JSX.Element with React.ReactNode to resolve namespace issue.
const StatCard: React.FC<{ title: string; value: number; total: number; colorClass: string; icon: React.ReactNode }> = ({ title, value, total, colorClass, icon }) => {
    const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
    return (
        <div className={`p-4 rounded-lg flex items-start shadow-sm ${colorClass}`}>
            <div className="mr-4 text-3xl opacity-80">{icon}</div>
            <div className="flex-1">
                <p className="text-sm font-medium uppercase tracking-wider opacity-90">{title}</p>
                <p className="text-2xl font-bold">{value}<span className="text-lg font-normal opacity-70"> / {total}</span></p>
                <div className="w-full bg-black/10 rounded-full h-1.5 mt-2">
                    <div className="bg-white/80 h-1.5 rounded-full" style={{ width: `${percentage}%` }}></div>
                </div>
            </div>
        </div>
    );
};

const DailyStats: React.FC<DailyStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6 animate-fade-in">
        <StatCard 
            title="Present" 
            value={stats.present} 
            total={stats.totalStudents}
            colorClass="bg-green-500 text-white"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard 
            title="Late" 
            value={stats.late} 
            total={stats.totalStudents}
            colorClass="bg-yellow-500 text-white"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard 
            title="Absent" 
            value={stats.absent} 
            total={stats.totalStudents}
            colorClass="bg-red-500 text-white"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard 
            title="Homework" 
            value={stats.homeworkPrepared} 
            total={stats.totalStudents}
            colorClass="bg-blue-500 text-white"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" /></svg>}
        />
        <StatCard 
            title="Materials" 
            value={stats.materialsReady} 
            total={stats.totalStudents}
            colorClass="bg-purple-500 text-white"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>}
        />
        <StatCard 
            title="Exemplary" 
            value={stats.behaviourExemplary} 
            total={stats.totalStudents}
            colorClass="bg-sky-500 text-white"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>}
        />
    </div>
  );
};

export default DailyStats;