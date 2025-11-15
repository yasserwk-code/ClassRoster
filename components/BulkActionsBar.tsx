import React from 'react';
import { AttendanceStatus, HomeworkStatus, MaterialsStatus, BehaviourStatus } from '../types';

interface BulkActionsBarProps {
  count: number;
  onRequestBulkUpdate: (field: 'attendance' | 'homework' | 'materials' | 'behaviour', value: AttendanceStatus | HomeworkStatus | MaterialsStatus | BehaviourStatus, label: string) => void;
  onClearSelection: () => void;
}

const BulkActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; className?: string; }> = ({ onClick, children, className = '' }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1 text-xs font-semibold rounded-md transition-all border ${className}`}
    >
        {children}
    </button>
);

const BulkActionsBar: React.FC<BulkActionsBarProps> = ({ count, onRequestBulkUpdate, onClearSelection }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 animate-fade-in-up">
        <div className="container mx-auto p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-3 flex flex-wrap items-center justify-between gap-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                    <p className="font-bold text-indigo-600 dark:text-indigo-400">{count} selected</p>
                    <button onClick={onClearSelection} className="text-sm text-gray-500 hover:underline">Clear</button>
                </div>
                
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mr-1">Attendance:</span>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('attendance', AttendanceStatus.Present, 'Present')} className="border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900">Present</BulkActionButton>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('attendance', AttendanceStatus.Late, 'Late')} className="border-yellow-300 dark:border-yellow-700 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-900">Late</BulkActionButton>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('attendance', AttendanceStatus.Absent, 'Absent')} className="border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900">Absent</BulkActionButton>
                    </div>

                    <div className="flex items-center gap-1">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mr-1">Homework:</span>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('homework', HomeworkStatus.Prepared, 'Prepared')} className="border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900">Prepared</BulkActionButton>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('homework', HomeworkStatus.Unprepared, 'Unprepared')} className="border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900">Unprepared</BulkActionButton>
                    </div>
                    
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mr-1">Materials:</span>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('materials', MaterialsStatus.Ready, 'Ready')} className="border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900">Ready</BulkActionButton>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('materials', MaterialsStatus.NotReady, 'Not Ready')} className="border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900">Not Ready</BulkActionButton>
                    </div>

                    <div className="flex items-center gap-1">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mr-1">Behaviour:</span>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('behaviour', BehaviourStatus.Exemplary, 'Exemplary')} className="border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900">Exemplary</BulkActionButton>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('behaviour', BehaviourStatus.Good, 'Good')} className="border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900">Good</BulkActionButton>
                        <BulkActionButton onClick={() => onRequestBulkUpdate('behaviour', BehaviourStatus.NeedsImprovement, 'Needs Improvement')} className="border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900">Needs Improvement</BulkActionButton>
                    </div>
                </div>
            </div>
        </div>
      <style>{`
        .animate-fade-in-up {
            animation: fadeInUp 0.3s ease-in-out;
        }
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default BulkActionsBar;