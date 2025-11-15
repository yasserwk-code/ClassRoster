import React from 'react';
import { Student, StudentDailyStatus, AttendanceStatus, HomeworkStatus, MaterialsStatus, BehaviourStatus } from '../types';

interface StudentCardProps {
  student: Student;
  status: StudentDailyStatus;
  isSelected: boolean;
  onToggleSelection: (studentId: string) => void;
  onStatusChange: (studentId: string, field: 'attendance' | 'homework' | 'materials' | 'behaviour', value: AttendanceStatus | HomeworkStatus | MaterialsStatus | BehaviourStatus) => void;
  onEdit: (student: Student) => void;
  onDelete: (studentId: string) => void;
}

const statusColors = {
  attendance: {
    [AttendanceStatus.Present]: 'bg-green-100 dark:bg-green-900/70 text-green-800 dark:text-green-200 ring-green-600/50',
    [AttendanceStatus.Late]: 'bg-amber-100 dark:bg-amber-900/70 text-amber-800 dark:text-amber-200 ring-amber-600/50',
    [AttendanceStatus.Absent]: 'bg-rose-100 dark:bg-rose-900/70 text-rose-800 dark:text-rose-200 ring-rose-600/50',
  },
  homework: {
    [HomeworkStatus.Prepared]: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 ring-green-500/50',
    [HomeworkStatus.Unprepared]: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 ring-red-500/50',
  },
  materials: {
    [MaterialsStatus.Ready]: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 ring-green-500/50',
    [MaterialsStatus.NotReady]: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 ring-red-500/50',
  },
  behaviour: {
    [BehaviourStatus.Exemplary]: 'bg-sky-100 dark:bg-sky-900 text-sky-800 dark:text-sky-200 ring-sky-500/50',
    [BehaviourStatus.Good]: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 ring-green-500/50',
    [BehaviourStatus.NeedsImprovement]: 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 ring-amber-500/50',
  }
};

const StatusCycler: React.FC<{
  options: string[];
  currentValue: string;
  colors: Record<string, string>;
  onChange: (value: any) => void;
  ariaLabel: string;
}> = ({ options, currentValue, colors, onChange, ariaLabel }) => {
  const handleClick = () => {
    const currentIndex = options.indexOf(currentValue);
    const nextIndex = (currentIndex + 1) % options.length;
    onChange(options[nextIndex]);
  };

  return (
    <button
        onClick={handleClick}
        className={`px-2 py-1 text-xs font-semibold rounded-md transition-all w-full text-center hover:ring-2 ${colors[currentValue]}`}
        aria-label={ariaLabel}
        >
        {currentValue}
    </button>
  );
};


const StudentCard: React.FC<StudentCardProps> = ({ student, status, isSelected, onToggleSelection, onStatusChange, onEdit, onDelete }) => {
  if (!status) return null;

  return (
    <div className={`rounded-lg p-4 border transition-all duration-200 ease-in-out ${isSelected ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-500 shadow-md' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600'}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelection(student.id)}
            className="h-5 w-5 rounded mt-0.5 border-gray-300 dark:border-gray-500 text-indigo-600 focus:ring-indigo-500 bg-gray-100 dark:bg-gray-600"
            aria-label={`Select student ${student.name}`}
          />
          <div>
            <p className="font-bold text-gray-800 dark:text-gray-100 leading-tight">{student.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">ID: {student.studentId || 'N/A'}</p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button onClick={() => onEdit(student)} title="Edit Student" className="p-1.5 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
          </button>
          <button onClick={() => onDelete(student.id)} title="Delete Student" className="p-1.5 text-gray-500 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
         <div className="text-center">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Attendance</label>
            <StatusCycler
                options={Object.values(AttendanceStatus)}
                currentValue={status.attendance}
                colors={statusColors.attendance}
                onChange={(value) => onStatusChange(student.id, 'attendance', value)}
                ariaLabel={`Change attendance for ${student.name}. Current is ${status.attendance}.`}
            />
         </div>
         <div className="text-center">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Homework</label>
            <StatusCycler
                options={Object.values(HomeworkStatus)}
                currentValue={status.homework}
                colors={statusColors.homework}
                onChange={(value) => onStatusChange(student.id, 'homework', value)}
                ariaLabel={`Change homework for ${student.name}. Current is ${status.homework}.`}
            />
         </div>
         <div className="text-center">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Materials</label>
            <StatusCycler
                options={Object.values(MaterialsStatus)}
                currentValue={status.materials}
                colors={statusColors.materials}
                onChange={(value) => onStatusChange(student.id, 'materials', value)}
                ariaLabel={`Change materials for ${student.name}. Current is ${status.materials}.`}
            />
         </div>
         <div className="text-center">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1">Behaviour</label>
            <StatusCycler
                options={Object.values(BehaviourStatus)}
                currentValue={status.behaviour}
                colors={statusColors.behaviour}
                onChange={(value) => onStatusChange(student.id, 'behaviour', value)}
                ariaLabel={`Change behaviour for ${student.name}. Current is ${status.behaviour}.`}
            />
         </div>
      </div>
    </div>
  );
};

export default StudentCard;