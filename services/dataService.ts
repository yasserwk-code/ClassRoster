import { Class, Student, DailyRecord, StudentDailyStatus, AttendanceStatus, HomeworkStatus, MaterialsStatus, BehaviourStatus } from '../types';

const DB_KEY = 'classManagementAppDB';

interface Database {
  classes: Class[];
  students: Record<string, Student[]>; // classId -> students
  dailyRecords: Record<string, DailyRecord[]>; // classId -> records
}

const getDb = (): Database => {
  try {
    const dbString = localStorage.getItem(DB_KEY);
    if (dbString) {
      return JSON.parse(dbString);
    }
  } catch (error) {
    console.error("Failed to parse DB from localStorage", error);
  }
  return { classes: [], students: {}, dailyRecords: {} };
};

const saveDb = (db: Database) => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (error) {
    console.error("Failed to save DB to localStorage", error);
  }
};

export const getClasses = async (): Promise<Class[]> => {
  const db = getDb();
  return db.classes;
};

export const saveClass = async (classData: Omit<Class, 'id'>): Promise<Class> => {
  const db = getDb();
  const newClass: Class = { ...classData, id: new Date().toISOString() };
  db.classes.push(newClass);
  db.students[newClass.id] = [];
  db.dailyRecords[newClass.id] = [];
  saveDb(db);
  return newClass;
};

export const getClassById = async (id: string): Promise<Class | undefined> => {
    const db = getDb();
    return db.classes.find(c => c.id === id);
}

export const getStudents = async (classId: string): Promise<Student[]> => {
  const db = getDb();
  return db.students[classId] || [];
};

export const saveStudent = async (classId: string, studentData: Omit<Student, 'id'> | Student): Promise<Student> => {
    const db = getDb();
    if (!db.students[classId]) db.students[classId] = [];

    if ('id' in studentData) { // Editing existing student
        const index = db.students[classId].findIndex(s => s.id === studentData.id);
        if (index > -1) {
            db.students[classId][index] = studentData;
        }
        saveDb(db);
        return studentData;
    } else { // Adding new student
        const newStudent: Student = { ...studentData, id: new Date().toISOString() + Math.random() };
        db.students[classId].push(newStudent);
        saveDb(db);
        return newStudent;
    }
}

export const saveMultipleStudents = async (classId: string, studentsData: Omit<Student, 'id'>[]): Promise<Student[]> => {
    const db = getDb();
    if (!db.students[classId]) db.students[classId] = [];

    const newStudents: Student[] = studentsData.map(studentData => ({
        ...studentData,
        id: new Date().toISOString() + Math.random()
    }));

    db.students[classId].push(...newStudents);
    saveDb(db);
    return newStudents;
}

export const deleteStudent = async (classId: string, studentId: string): Promise<void> => {
    const db = getDb();
    if(db.students[classId]) {
        db.students[classId] = db.students[classId].filter(s => s.id !== studentId);
        // Also remove from any daily records
        if (db.dailyRecords[classId]) {
            db.dailyRecords[classId].forEach(record => {
                delete record.records[studentId];
            });
        }
        saveDb(db);
    }
}

export const getDailyRecord = async (classId: string, date: string): Promise<DailyRecord | null> => {
  const db = getDb();
  const recordsForClass = db.dailyRecords[classId] || [];
  return recordsForClass.find(r => r.date === date) || null;
};

export const getAllDailyRecords = async (classId: string): Promise<DailyRecord[]> => {
    const db = getDb();
    return db.dailyRecords[classId] || [];
}

export const createDefaultDailyRecord = (students: Student[], date: string): DailyRecord => {
  const defaultStatus: StudentDailyStatus = {
    attendance: AttendanceStatus.Present,
    homework: HomeworkStatus.Prepared,
    materials: MaterialsStatus.Ready,
    behaviour: BehaviourStatus.Good,
  };
  const records: Record<string, StudentDailyStatus> = {};
  students.forEach(student => {
    records[student.id] = { ...defaultStatus };
  });
  return { date, records };
};

export const saveDailyRecord = async (classId: string, record: DailyRecord): Promise<void> => {
  const db = getDb();
  if (!db.dailyRecords[classId]) db.dailyRecords[classId] = [];
  const index = db.dailyRecords[classId].findIndex(r => r.date === record.date);
  if (index > -1) {
    db.dailyRecords[classId][index] = record;
  } else {
    db.dailyRecords[classId].push(record);
  }
  saveDb(db);
};