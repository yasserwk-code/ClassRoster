export enum AttendanceStatus {
  Present = 'Present',
  Late = 'Late',
  Absent = 'Absent',
}

export enum HomeworkStatus {
  Prepared = 'Prepared',
  Unprepared = 'Unprepared',
}

export enum MaterialsStatus {
  Ready = 'Ready',
  NotReady = 'Not Ready',
}

export enum BehaviourStatus {
  Exemplary = 'Exemplary',
  Good = 'Good',
  NeedsImprovement = 'Needs Improvement',
}

export interface Student {
  id: string; // unique uuid
  studentId: string; // school-assigned ID
  name: string;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  dob: string; // YYYY-MM-DD
}

export interface Class {
  id: string; // unique uuid
  name: string;
  level: string;
  schoolYear: string;
}

export interface StudentDailyStatus {
  attendance: AttendanceStatus;
  homework: HomeworkStatus;
  materials: MaterialsStatus;
  behaviour: BehaviourStatus;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  records: Record<string, StudentDailyStatus>; // key is student.id
}