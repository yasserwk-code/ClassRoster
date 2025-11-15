import React, { useState, useMemo } from 'react';
import { Student, DailyRecord, AttendanceStatus, HomeworkStatus, MaterialsStatus, BehaviourStatus } from '../types';
import CalendarHeatmap from './CalendarHeatmap';
import TrendChart from './TrendChart';

interface StatisticsViewProps {
  students: Student[];
  allRecords: DailyRecord[];
}

type DateRange = '7days' | '30days' | 'all';
type SortKey = 'name' | 'absences' | 'lates' | 'homework' | 'materials' | 'behaviour';
type SortDirection = 'asc' | 'desc';

interface StudentStats {
  studentId: string;
  name: string;
  absences: number;
  lates: number;
  homeworkCompletion: number;
  materialsPossession: number;
  behaviourExemplary: number;
  totalDays: number;
}

const StatCard: React.FC<{ title: string; value: string; description: string; }> = ({ title, value, description }) => (
    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg shadow-sm">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
    </div>
);

const ProgressBar: React.FC<{ percentage: number }> = ({ percentage }) => {
    let bgColor = 'bg-green-500';
    if (percentage < 70) bgColor = 'bg-yellow-500';
    if (percentage < 40) bgColor = 'bg-red-500';

    return (
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div className={`${bgColor} h-2.5 rounded-full`} style={{ width: `${percentage}%` }}></div>
        </div>
    );
};

const headers = [
    {key: 'name', label: 'Student', sortable: true}, 
    {key: 'absences', label: 'Absences', sortable: true}, 
    {key: 'lates', label: 'Lates', sortable: true}, 
    {key: 'homework', label: 'Homework %', sortable: true}, 
    {key: 'materials', label: 'Materials %', sortable: true},
    {key: 'behaviour', label: 'Exemplary %', sortable: true},
    {key: 'pattern', label: 'Recent Attendance', sortable: false}
];

const StatisticsView: React.FC<StatisticsViewProps> = ({ students, allRecords }) => {
  const [dateRange, setDateRange] = useState<DateRange>('30days');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'name', direction: 'asc' });

  const filteredRecords = useMemo(() => {
    if (dateRange === 'all') return allRecords;
    const now = new Date();
    // Prevent mutation of the original date object
    const cutoffDate = new Date(now.getTime());
    const days = dateRange === '7days' ? 7 : 30;
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return allRecords.filter(record => record.date >= cutoffDate.toISOString().split('T')[0]);
  }, [allRecords, dateRange]);

  const aggregatedStats = useMemo(() => {
    let totalPresent = 0, totalLate = 0, totalAbsent = 0, totalHomework = 0, totalMaterials = 0, totalBehaviour = 0, totalPossibleEntries = 0;
    
    const studentStatsMap: Record<string, Omit<StudentStats, 'name'>> = students.reduce((acc, student) => {
        acc[student.id] = { studentId: student.id, absences: 0, lates: 0, homeworkCompletion: 0, materialsPossession: 0, behaviourExemplary: 0, totalDays: 0 };
        return acc;
    }, {} as Record<string, Omit<StudentStats, 'name'>>);

    filteredRecords.forEach(record => {
      Object.keys(record.records).forEach(studentId => {
        const status = record.records[studentId];
          if (studentStatsMap[studentId] && status) {
              studentStatsMap[studentId].totalDays++;
              totalPossibleEntries++;

              if (status.attendance === AttendanceStatus.Present) totalPresent++;
              if (status.attendance === AttendanceStatus.Late) {
                  totalLate++;
                  studentStatsMap[studentId].lates++;
              }
              if (status.attendance === AttendanceStatus.Absent) {
                  totalAbsent++;
                  studentStatsMap[studentId].absences++;
              }
              if (status.homework === HomeworkStatus.Prepared) {
                  totalHomework++;
                  studentStatsMap[studentId].homeworkCompletion++;
              }
              if (status.materials === MaterialsStatus.Ready) {
                  totalMaterials++;
                  studentStatsMap[studentId].materialsPossession++;
              }
              if (status.behaviour === BehaviourStatus.Exemplary) {
                  totalBehaviour++;
                  studentStatsMap[studentId].behaviourExemplary++;
              }
          }
      });
    });
    
    const finalStudentStats: StudentStats[] = Object.values(studentStatsMap).map(stats => ({
        ...stats,
        name: students.find(s => s.id === stats.studentId)?.name || 'Unknown',
    }));

    return {
        overall: {
            present: totalPossibleEntries > 0 ? (totalPresent / totalPossibleEntries * 100).toFixed(1) : '0.0',
            late: totalPossibleEntries > 0 ? (totalLate / totalPossibleEntries * 100).toFixed(1) : '0.0',
            absent: totalPossibleEntries > 0 ? (totalAbsent / totalPossibleEntries * 100).toFixed(1) : '0.0',
            homework: totalPossibleEntries > 0 ? (totalHomework / totalPossibleEntries * 100).toFixed(1) : '0.0',
            materials: totalPossibleEntries > 0 ? (totalMaterials / totalPossibleEntries * 100).toFixed(1) : '0.0',
            behaviour: totalPossibleEntries > 0 ? (totalBehaviour / totalPossibleEntries * 100).toFixed(1) : '0.0',
            totalEntries: totalPossibleEntries
        },
        students: finalStudentStats
    };
  }, [students, filteredRecords]);

  const sortedStudentStats = useMemo(() => {
    let sortableItems = [...aggregatedStats.students];
    sortableItems.sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        if (sortConfig.key === 'homework' || sortConfig.key === 'materials' || sortConfig.key === 'behaviour') {
            const key = sortConfig.key === 'homework' ? 'homeworkCompletion' : sortConfig.key === 'materials' ? 'materialsPossession' : 'behaviourExemplary';
            aValue = a.totalDays > 0 ? (a[key] / a.totalDays) * 100 : 0;
            bValue = b.totalDays > 0 ? (b[key] / b.totalDays) * 100 : 0;
        } else {
            aValue = a[sortConfig.key];
            bValue = b[sortConfig.key];
        }

        if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });
    return sortableItems;
  }, [aggregatedStats.students, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
        direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIndicator = (key: SortKey) => {
      if (sortConfig.key !== key) return null;
      return sortConfig.direction === 'asc' ? '▲' : '▼';
  }

  if (students.length === 0) {
      return <div className="text-center p-8 text-gray-500 dark:text-gray-400">No students in this class to display statistics for.</div>;
  }
  
  if (allRecords.length === 0) {
      return <div className="text-center p-8 text-gray-500 dark:text-gray-400">No daily records have been saved yet. Use the "Daily Roster" tab to save a day's record.</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Class Statistics</h2>
        <div className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
            {(['7days', '30days', 'all'] as DateRange[]).map(range => (
                <button
                    key={range}
                    onClick={() => setDateRange(range)}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${dateRange === range ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'}`}
                >
                    {range === '7days' ? 'Last 7 Days' : range === '30days' ? 'Last 30 Days' : 'All Time'}
                </button>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard title="Present Rate" value={`${aggregatedStats.overall.present}%`} description="On-time attendance"/>
        <StatCard title="Late Rate" value={`${aggregatedStats.overall.late}%`} description="Tardy arrivals"/>
        <StatCard title="Absent Rate" value={`${aggregatedStats.overall.absent}%`} description="Missed days"/>
        <StatCard title="Homework Rate" value={`${aggregatedStats.overall.homework}%`} description="Prepared for class"/>
        <StatCard title="Materials Rate" value={`${aggregatedStats.overall.materials}%`} description="Brought to class"/>
        <StatCard title="Exemplary Behaviour" value={`${aggregatedStats.overall.behaviour}%`} description="Exceeding expectations"/>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Attendance Trends</h3>
          {filteredRecords.length > 0 ? (
              <TrendChart records={filteredRecords} />
          ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">Not enough data to display a trend.</div>
          )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700/60">
                  <tr>
                      {headers.map(h => (
                        <th key={h.key} scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                           {h.sortable ? (
                             <button onClick={() => requestSort(h.key as SortKey)} className="flex items-center gap-1">
                               {h.label} {getSortIndicator(h.key as SortKey)}
                             </button>
                           ) : (
                             <span>{h.label}</span>
                           )}
                        </th>
                      ))}
                  </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {sortedStudentStats.map(stat => {
                      const homeworkPercent = stat.totalDays > 0 ? (stat.homeworkCompletion / stat.totalDays) * 100 : 0;
                      const materialsPercent = stat.totalDays > 0 ? (stat.materialsPossession / stat.totalDays) * 100 : 0;
                      const behaviourPercent = stat.totalDays > 0 ? (stat.behaviourExemplary / stat.totalDays) * 100 : 0;
                      const homeworkTooltip = `Prepared: ${stat.homeworkCompletion}/${stat.totalDays} (${homeworkPercent.toFixed(0)}%)`;
                      const materialsTooltip = `Ready with Materials: ${stat.materialsPossession}/${stat.totalDays} (${materialsPercent.toFixed(0)}%)`;
                      const behaviourTooltip = `Exemplary Behaviour: ${stat.behaviourExemplary}/${stat.totalDays} (${behaviourPercent.toFixed(0)}%)`;
                      
                      return (
                          <tr key={stat.studentId} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                              <td className="px-6 py-4 whitespace-nowrap"><div className="font-medium text-gray-900 dark:text-white">{stat.name}</div></td>
                              <td className="px-6 py-4 whitespace-nowrap"><div className="text-gray-900 dark:text-gray-200">{stat.absences}</div></td>
                              <td className="px-6 py-4 whitespace-nowrap"><div className="text-gray-900 dark:text-gray-200">{stat.lates}</div></td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div title={homeworkTooltip} className="flex items-center gap-2">
                                      <span className="text-sm font-medium w-10 text-right text-gray-900 dark:text-gray-200">{homeworkPercent.toFixed(0)}%</span>
                                      <ProgressBar percentage={homeworkPercent} />
                                  </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div title={materialsTooltip} className="flex items-center gap-2">
                                      <span className="text-sm font-medium w-10 text-right text-gray-900 dark:text-gray-200">{materialsPercent.toFixed(0)}%</span>
                                      <ProgressBar percentage={materialsPercent} />
                                  </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div title={behaviourTooltip} className="flex items-center gap-2">
                                      <span className="text-sm font-medium w-10 text-right text-gray-900 dark:text-gray-200">{behaviourPercent.toFixed(0)}%</span>
                                      <ProgressBar percentage={behaviourPercent} />
                                  </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <CalendarHeatmap studentId={stat.studentId} records={filteredRecords} />
                              </td>
                          </tr>
                      );
                  })}
              </tbody>
          </table>
      </div>
    </div>
  );
};

export default StatisticsView;