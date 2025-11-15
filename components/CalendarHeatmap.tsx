import React from 'react';
import { DailyRecord, AttendanceStatus } from '../types';

interface CalendarHeatmapProps {
  studentId: string;
  records: DailyRecord[];
}

const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({ studentId, records }) => {
  // Sort records by date to ensure the timeline is chronological.
  const sortedRecords = [...records]
    .sort((a, b) => a.date.localeCompare(b.date));

  const getColor = (status: AttendanceStatus | undefined) => {
    if (!status) return 'bg-gray-200 dark:bg-gray-600'; // No data
    switch (status) {
      case AttendanceStatus.Present: return 'bg-green-500';
      case AttendanceStatus.Late: return 'bg-yellow-400';
      case AttendanceStatus.Absent: return 'bg-red-500';
      default: return 'bg-gray-200 dark:bg-gray-600';
    }
  };

  if (sortedRecords.length === 0) {
    return <div className="text-xs text-gray-400">No data in range</div>;
  }

  return (
    <div className="flex flex-wrap gap-1 items-center max-w-xs">
      {sortedRecords.map(record => {
        const status = record.records[studentId]?.attendance;
        const tooltip = `${record.date}: ${status || 'No Record'}`;
        return (
          <div
            key={record.date}
            title={tooltip}
            className={`w-3 h-3 rounded-sm ${getColor(status)}`}
          />
        );
      })}
    </div>
  );
};

export default CalendarHeatmap;