import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Class, Student, DailyRecord, AttendanceStatus, HomeworkStatus, MaterialsStatus, BehaviourStatus } from '../types';
import * as dataService from '../services/dataService';
import Header from './Header';
import Spinner from './Spinner';
import StudentList from './StudentList';
import StudentForm from './StudentForm';
import DailyStats from './DailyStats';
import BulkActionsBar from './BulkActionsBar';
import StatisticsView from './StatisticsView';
import ConfirmationModal from './ConfirmationModal';

interface ClassDashboardProps {
  classId: string;
  onExit: () => void;
}

const today = new Date().toISOString().split('T')[0];

type ActiveTab = 'roster' | 'statistics';

const ClassDashboard: React.FC<ClassDashboardProps> = ({ classId, onExit }) => {
  const [classData, setClassData] = useState<Class | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [dailyRecord, setDailyRecord] = useState<DailyRecord | null>(null);
  const [allDailyRecords, setAllDailyRecords] = useState<DailyRecord[]>([]);
  const [currentDate, setCurrentDate] = useState<string>(today);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('roster');

  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | undefined>(undefined);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name'|'studentId'|'dob'>('name');
  
  const [selectedStudentIds, setSelectedStudentIds] = useState(new Set<string>());
  const selectAllCheckboxRef = useRef<HTMLInputElement>(null);

  const [confirmationDetails, setConfirmationDetails] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const fetchClassAndStudents = useCallback(async () => {
    const [cls, studs, allRecords] = await Promise.all([
        dataService.getClassById(classId),
        dataService.getStudents(classId),
        dataService.getAllDailyRecords(classId)
    ]);
    if (!cls) throw new Error("Class not found");
    
    setClassData(cls);
    setStudents(studs);
    setAllDailyRecords(allRecords);

    return { studs, allRecords };
  }, [classId]);

  const fetchDailyRecord = useCallback(async (studs: Student[], allRecords: DailyRecord[]) => {
      const record = allRecords.find(r => r.date === currentDate) || null;
      
      if (record) {
        const studentIds = new Set(studs.map(s => s.id));
        const recordStudentIds = new Set(Object.keys(record.records));

        for (const student of studs) {
            if (!recordStudentIds.has(student.id)) {
                record.records[student.id] = dataService.createDefaultDailyRecord([student], currentDate).records[student.id];
            }
        }
        
        for(const recordStudentId of recordStudentIds){
            if(!studentIds.has(recordStudentId)){
                delete record.records[recordStudentId];
            }
        }
        
        setDailyRecord(record);

      } else {
        setDailyRecord(dataService.createDefaultDailyRecord(studs, currentDate));
      }
  }, [currentDate]);

  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
        const { studs, allRecords } = await fetchClassAndStudents();
        await fetchDailyRecord(studs, allRecords);
    } catch (err) {
      console.error(err);
      setError("Failed to load class data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [fetchClassAndStudents, fetchDailyRecord]);


  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    // only refetch daily record when date changes
    if(students.length > 0) {
        fetchDailyRecord(students, allDailyRecords);
    }
  }, [currentDate, students, allDailyRecords, fetchDailyRecord])

  const filteredAndSortedStudents = useMemo(() => {
    return students
      .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        const valA = a[sortBy] || '';
        const valB = b[sortBy] || '';
        if (sortBy === 'dob') {
            if (!valA && !valB) return 0; // both empty
            if (!valA) return 1; // only A is empty, A goes last
            if (!valB) return -1; // only B is empty, B goes last
        }
        return valA.localeCompare(valB);
      });
  }, [students, searchTerm, sortBy]);
  
  useEffect(() => {
    if (selectAllCheckboxRef.current) {
        const numSelected = selectedStudentIds.size;
        const numVisible = filteredAndSortedStudents.length;
        selectAllCheckboxRef.current.checked = numSelected === numVisible && numVisible > 0;
        selectAllCheckboxRef.current.indeterminate = numSelected > 0 && numSelected < numVisible;
    }
  }, [selectedStudentIds, filteredAndSortedStudents]);

  const dailyStats = useMemo(() => {
    if (!dailyRecord || !dailyRecord.records || Object.keys(dailyRecord.records).length === 0) {
        return { present: 0, late: 0, absent: 0, homeworkPrepared: 0, materialsReady: 0, behaviourExemplary: 0, totalStudents: students.length };
    }
    const stats = { present: 0, late: 0, absent: 0, homeworkPrepared: 0, materialsReady: 0, behaviourExemplary: 0, totalStudents: Object.keys(dailyRecord.records).length };
    
    for (const studentId in dailyRecord.records) {
        const status = dailyRecord.records[studentId];
        if(!status) continue;
        if (status.attendance === AttendanceStatus.Present) stats.present++;
        if (status.attendance === AttendanceStatus.Late) stats.late++;
        if (status.attendance === AttendanceStatus.Absent) stats.absent++;
        if (status.homework === HomeworkStatus.Prepared) stats.homeworkPrepared++;
        if (status.materials === MaterialsStatus.Ready) stats.materialsReady++;
        if (status.behaviour === BehaviourStatus.Exemplary) stats.behaviourExemplary++;
    }
    return stats;
  }, [dailyRecord, students.length]);

  const handleStudentStatusChange = (studentId: string, field: 'attendance' | 'homework' | 'materials' | 'behaviour', value: AttendanceStatus | HomeworkStatus | MaterialsStatus | BehaviourStatus) => {
    if (!dailyRecord) return;
    const newRecords = { ...dailyRecord.records };
    newRecords[studentId] = { ...newRecords[studentId], [field]: value };
    const newDailyRecord = { ...dailyRecord, records: newRecords };
    setDailyRecord(newDailyRecord);
    dataService.saveDailyRecord(classId, newDailyRecord);
  };
  
  const handleToggleStudentSelection = useCallback((studentId: string) => {
    setSelectedStudentIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(studentId)) {
            newSet.delete(studentId);
        } else {
            newSet.add(studentId);
        }
        return newSet;
    });
  }, []);

  const handleToggleSelectAll = useCallback(() => {
    const allVisibleIds = filteredAndSortedStudents.map(s => s.id);
    if (selectedStudentIds.size === allVisibleIds.length) {
        setSelectedStudentIds(new Set());
    } else {
        setSelectedStudentIds(new Set(allVisibleIds));
    }
  }, [filteredAndSortedStudents, selectedStudentIds.size]);
  
  const handleBulkUpdate = useCallback((field: 'attendance' | 'homework' | 'materials' | 'behaviour', value: AttendanceStatus | HomeworkStatus | MaterialsStatus | BehaviourStatus) => {
      if (!dailyRecord) return;
      const newRecords = { ...dailyRecord.records };
      let recordUpdated = false;

      selectedStudentIds.forEach(studentId => {
          if (newRecords[studentId] && newRecords[studentId][field] !== value) {
              newRecords[studentId] = { ...newRecords[studentId], [field]: value };
              recordUpdated = true;
          }
      });
      
      if (recordUpdated) {
          const newDailyRecord = { ...dailyRecord, records: newRecords };
          setDailyRecord(newDailyRecord);
          dataService.saveDailyRecord(classId, newDailyRecord);
      }
      setSelectedStudentIds(new Set());
  }, [dailyRecord, selectedStudentIds, classId]);
  
  const handleRequestBulkUpdate = (field: 'attendance' | 'homework' | 'materials' | 'behaviour', value: AttendanceStatus | HomeworkStatus | MaterialsStatus | BehaviourStatus, label: string) => {
    setConfirmationDetails({
        title: 'Confirm Bulk Update',
        message: `Are you sure you want to mark ${selectedStudentIds.size} selected student(s) as "${label}"?`,
        onConfirm: () => {
            handleBulkUpdate(field, value);
            setConfirmationDetails(null);
        }
    });
  };

  const handleSaveDay = async () => {
    if (dailyRecord) {
      await dataService.saveDailyRecord(classId, dailyRecord);
      // Optimistically update all records state
      setAllDailyRecords(prevRecords => {
          const index = prevRecords.findIndex(r => r.date === dailyRecord.date);
          if (index > -1) {
              const newAllRecords = [...prevRecords];
              newAllRecords[index] = dailyRecord;
              return newAllRecords;
          }
          return [...prevRecords, dailyRecord];
      });
      alert("Day's records saved successfully!");
    }
  };
  
  const handleClearAll = () => {
      if(students.length > 0) {
          const clearedRecord = dataService.createDefaultDailyRecord(students, currentDate);
          setDailyRecord(clearedRecord);
          dataService.saveDailyRecord(classId, clearedRecord);
      }
  };

  const handleSaveStudent = async (studentData: Omit<Student, 'id'> | Student) => {
      await dataService.saveStudent(classId, studentData);
      setIsStudentModalOpen(false);
      setEditingStudent(undefined);
      fetchAllData();
  };

  const handleSaveManyStudents = async (studentsData: Omit<Student, 'id'>[]) => {
      await dataService.saveMultipleStudents(classId, studentsData);
      setIsStudentModalOpen(false);
      fetchAllData();
  }

  const handleDeleteStudent = async (studentId: string) => {
      if (window.confirm("Are you sure you want to delete this student? This action cannot be undone.")) {
          await dataService.deleteStudent(classId, studentId);
          fetchAllData();
      }
  };

  if (isLoading && !classData) { // only show full page spinner on initial load
    return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  }
  
  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>
  }

  const renderRosterView = () => (
      <>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                <input type="date" value={currentDate} onChange={e => setCurrentDate(e.target.value)} className="input-style"/>
                <input type="search" placeholder="Search student..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="input-style lg:col-span-2"/>
                <select value={sortBy} onChange={e => setSortBy(e.target.value as 'name' | 'studentId' | 'dob')} className="input-style">
                    <option value="name">Sort by Name</option>
                    <option value="studentId">Sort by ID</option>
                    <option value="dob">Sort by Date of Birth</option>
                </select>
            </div>
        </div>

        {students.length > 0 && <DailyStats stats={dailyStats} />}

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            {isLoading ? <div className="p-8 flex justify-center"><Spinner /></div> : (
              filteredAndSortedStudents.length > 0 && dailyRecord ? (
                <>
                  <div className="p-3 border-b-2 border-gray-200 dark:border-gray-600 flex items-center space-x-3">
                      <input
                          type="checkbox"
                          ref={selectAllCheckboxRef}
                          onChange={handleToggleSelectAll}
                          className="h-4 w-4 rounded border-gray-300 dark:border-gray-500 text-indigo-600 focus:ring-indigo-500 bg-gray-100 dark:bg-gray-600"
                          aria-label="Select all visible students"
                      />
                      <label htmlFor="selectAll" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Select All ({filteredAndSortedStudents.length} visible)
                      </label>
                  </div>
                  <StudentList
                    students={filteredAndSortedStudents}
                    dailyRecord={dailyRecord}
                    selectedStudentIds={selectedStudentIds}
                    onToggleSelection={handleToggleStudentSelection}
                    onStatusChange={handleStudentStatusChange}
                    onEdit={(student) => { setEditingStudent(student); setIsStudentModalOpen(true); }}
                    onDelete={handleDeleteStudent}
                  />
                </>
              ) : (
                  <div className="text-center p-8 text-gray-500 dark:text-gray-400">
                      <p className="font-semibold">{students.length === 0 ? "No students in this class yet." : "No students match your search."}</p>
                      {students.length === 0 && <p>Click "Manage Students" to add your first student.</p>}
                  </div>
              )
            )}
        </div>
        
        {students.length > 0 && (
            <div className="mt-6 flex justify-end space-x-4 mb-20">
                <button onClick={handleClearAll} className="btn-secondary">Clear All</button>
                <button onClick={handleSaveDay} className="btn-primary">Save Day</button>
            </div>
        )}
      </>
  );

  return (
    <>
      <Header title={classData?.name || 'Class Dashboard'}>
          <button onClick={() => { setEditingStudent(undefined); setIsStudentModalOpen(true); }} className="btn-secondary text-sm">Manage Students</button>
          <button onClick={onExit} className="btn-secondary text-sm">Change Class</button>
      </Header>
      <main className="container mx-auto p-4 md:p-6">
        <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                <button onClick={() => setActiveTab('roster')} className={`${activeTab === 'roster' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}>
                    Daily Roster
                </button>
                <button onClick={() => setActiveTab('statistics')} className={`${activeTab === 'statistics' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}>
                    Statistics
                </button>
            </nav>
        </div>

        {activeTab === 'roster' ? renderRosterView() : <StatisticsView students={students} allRecords={allDailyRecords} />}

      </main>

      {isStudentModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setIsStudentModalOpen(false)}>
          <div onClick={e => e.stopPropagation()}>
            <StudentForm 
                student={editingStudent}
                onSave={handleSaveStudent}
                onSaveMany={handleSaveManyStudents}
                onCancel={() => { setIsStudentModalOpen(false); setEditingStudent(undefined); }}
            />
          </div>
        </div>
      )}
      
      {activeTab === 'roster' && selectedStudentIds.size > 0 && (
        <BulkActionsBar
            count={selectedStudentIds.size}
            onRequestBulkUpdate={handleRequestBulkUpdate}
            onClearSelection={() => setSelectedStudentIds(new Set())}
        />
      )}

      {confirmationDetails && (
        <ConfirmationModal
            isOpen={!!confirmationDetails}
            title={confirmationDetails.title}
            message={confirmationDetails.message}
            onConfirm={confirmationDetails.onConfirm}
            onCancel={() => setConfirmationDetails(null)}
        />
      )}

      <style>{`
        .input-style { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #D1D5DB; border-radius: 0.375rem; background-color: #fff; }
        .dark .input-style { border-color: #4B5563; background-color: #374151; color: #F9FAFB; }
        .input-style:focus { outline: 2px solid #4F46E5; }
        .btn-primary { background-color: #4F46E5; color: white; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: bold; }
        .btn-secondary { background-color: #E5E7EB; color: #1F2937; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: bold; }
        .dark .btn-secondary { background-color: #4B5563; color: #F3F4F6; }
        .animate-fade-in {
            animation: fadeIn 0.5s ease-in-out;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default ClassDashboard;