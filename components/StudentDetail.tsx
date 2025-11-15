
import React from 'react';
import { Student } from '../types';
import Spinner from './Spinner';

interface StudentDetailProps {
  student: Student;
  onEdit: () => void;
  onDelete: (id: string) => void;
  onGenerateKudo: (student: Student) => void;
  isKudoLoading: boolean;
}

const StudentDetail: React.FC<StudentDetailProps> = ({ student, onEdit, onDelete, onGenerateKudo, isKudoLoading }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row items-center md:items-start md:space-x-6">
        <img
          src={student.photoUrl}
          alt={student.name}
          className="w-40 h-40 rounded-full object-cover border-4 border-indigo-300 dark:border-indigo-600 shadow-md mb-4 md:mb-0"
        />
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{student.name}</h2>
          <p className="text-lg text-indigo-500 dark:text-indigo-400 font-medium">{student.major}</p>
          <p className="text-md text-gray-500 dark:text-gray-400 mt-1">Enrolled: {student.enrollmentYear}</p>
          <div className="mt-6 flex justify-center md:justify-start space-x-3">
            <button onClick={onEdit} className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-bold py-2 px-4 rounded-lg transition duration-300">
              Edit
            </button>
            <button onClick={() => onDelete(student.id)} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
              Delete
            </button>
          </div>
        </div>
      </div>
      <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-6">
        <h3 className="text-xl font-semibold mb-3 text-gray-800 dark:text-white">AI Generated Kudo ✨</h3>
        <div className="bg-indigo-50 dark:bg-gray-700/50 p-4 rounded-lg min-h-[80px] flex items-center justify-center">
            {student.kudo ? (
                <p className="text-center italic text-gray-700 dark:text-gray-300">"{student.kudo}"</p>
            ) : (
                <p className="text-center text-gray-500 dark:text-gray-400">No kudo generated yet. Click the button to create one!</p>
            )}
        </div>
        <div className="mt-4 text-center">
            <button
                onClick={() => onGenerateKudo(student)}
                disabled={isKudoLoading}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-lg transition duration-300 inline-flex items-center"
            >
                {isKudoLoading ? <><Spinner size="sm" /> <span className="ml-2">Generating...</span></> : 'Generate New Kudo'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDetail;
