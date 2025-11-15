import React, { useState, useEffect } from 'react';
import { Class } from '../types';
import { getClasses, saveClass } from '../services/dataService';
import Spinner from './Spinner';
import Header from './Header';

interface ClassSelectorProps {
  onClassSelected: (classData: Class) => void;
}

const ClassSelector: React.FC<ClassSelectorProps> = ({ onClassSelected }) => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassLevel, setNewClassLevel] = useState('');
  const [newClassYear, setNewClassYear] = useState(new Date().getFullYear().toString());

  useEffect(() => {
    const fetchClasses = async () => {
      setIsLoading(true);
      const allClasses = await getClasses();
      setClasses(allClasses);
      setIsLoading(false);
    };
    fetchClasses();
  }, []);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim() || !newClassLevel.trim() || !newClassYear.trim()) return;

    const newClass = await saveClass({
      name: newClassName,
      level: newClassLevel,
      schoolYear: newClassYear,
    });
    onClassSelected(newClass);
  };

  const renderContent = () => {
    if (isLoading) {
      return <div className="flex justify-center py-12"><Spinner /></div>;
    }

    if (isCreating || classes.length === 0) {
      return (
        <form onSubmit={handleCreateClass} className="space-y-4 animate-fade-in">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class Name</label>
            <input type="text" id="name" value={newClassName} onChange={(e) => setNewClassName(e.target.value)} required className="w-full input-style" placeholder="e.g., Grade 10 English" />
          </div>
          <div>
            <label htmlFor="level" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Level / Grade</label>
            <input type="text" id="level" value={newClassLevel} onChange={(e) => setNewClassLevel(e.target.value)} required className="w-full input-style" placeholder="e.g., 10th Grade" />
          </div>
          <div>
            <label htmlFor="year" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">School Year</label>
            <input type="text" id="year" value={newClassYear} onChange={(e) => setNewClassYear(e.target.value)} required className="w-full input-style" placeholder="e.g., 2024-2025" />
          </div>
          <div className="flex justify-end space-x-4 pt-2">
            {classes.length > 0 && <button type="button" onClick={() => setIsCreating(false)} className="btn-secondary">Cancel</button>}
            <button type="submit" className="btn-primary">Create Class</button>
          </div>
        </form>
      );
    }

    return (
      <div className="space-y-3 animate-fade-in">
        {classes.map((c) => (
          <div
            key={c.id}
            onClick={() => onClassSelected(c)}
            className="p-4 rounded-lg bg-white dark:bg-gray-800 shadow-sm hover:shadow-md cursor-pointer transition-shadow flex justify-between items-center"
          >
            <div>
              <p className="font-semibold text-lg text-indigo-600 dark:text-indigo-400">{c.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{c.level} ({c.schoolYear})</p>
            </div>
            <svg className="w-6 h-6 text-gray-400 dark:text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </div>
        ))}
         <div className="pt-4 text-center">
             <button onClick={() => setIsCreating(true)} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                or create a new class
             </button>
         </div>
      </div>
    );
  };

  return (
    <>
      <Header title="Class Management" />
      <main className="container mx-auto p-4 md:p-6 flex items-center justify-center min-h-[80vh]">
        <div className="bg-gray-50 dark:bg-gray-800/50 p-6 md:p-8 rounded-xl shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-white">
            {isCreating || classes.length === 0 ? 'Create a New Class' : 'Select a Class'}
          </h2>
          {renderContent()}
        </div>
        <style>{`
            .input-style { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #D1D5DB; border-radius: 0.375rem; }
            .dark .input-style { border-color: #4B5563; background-color: #374151; color: #F9FAFB; }
            .input-style:focus { outline: 2px solid #4F46E5; }
            .btn-primary { background-color: #4F46E5; color: white; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: bold; }
            .btn-secondary { background-color: #E5E7EB; color: #1F2937; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: bold; }
            .dark .btn-secondary { background-color: #4B5563; color: #F3F4F6; }
        `}</style>
      </main>
    </>
  );
};

export default ClassSelector;
