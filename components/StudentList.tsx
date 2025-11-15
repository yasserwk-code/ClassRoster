import React from 'react';
import { Student, DailyRecord, AttendanceStatus, HomeworkStatus, MaterialsStatus, BehaviourStatus } from '../types';
import StudentCard from './StudentCard';

interface StudentListProps {
  students: Student[];
  dailyRecord: DailyRecord;
  selectedStudentIds: Set<string>;
  onToggleSelection: (studentId: string) => void;
  onStatusChange: (studentId: string, field: 'attendance' | 'homework' | 'materials' | 'behaviour', value: AttendanceStatus | HomeworkStatus | MaterialsStatus | BehaviourStatus) => void;
  onEdit: (student: Student) => void;
  onDelete: (studentId: string) => void;
}

const StudentList: React.FC<StudentListProps> = ({ students, dailyRecord, selectedStudentIds, onToggleSelection, onStatusChange, onEdit, onDelete }) => {
  return (
    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {students.map((student) => (
        <StudentCard
          key={student.id}
          student={student}
          status={dailyRecord.records[student.id]}
          isSelected={selectedStudentIds.has(student.id)}
          onToggleSelection={onToggleSelection}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default StudentList;