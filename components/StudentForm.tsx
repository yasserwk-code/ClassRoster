import React, { useState, useEffect } from 'react';
import { Student } from '../types';

interface StudentFormProps {
  student?: Student;
  onSave: (student: Omit<Student, 'id'>) => void;
  onSaveMany: (students: Omit<Student, 'id'>[]) => void;
  onCancel: () => void;
}

const StudentForm: React.FC<StudentFormProps> = ({ student, onSave, onSaveMany, onCancel }) => {
  const [isBulk, setIsBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    gender: 'Prefer not to say',
    dob: '',
  });

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name,
        studentId: student.studentId,
        gender: student.gender,
        dob: student.dob,
      });
      setIsBulk(false);
    }
  }, [student]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isBulk) {
        const names = bulkText.split('\n').map(name => name.trim()).filter(name => name.length > 0);
        const newStudents = names.map(name => ({
            name,
            studentId: 'N/A',
            gender: 'Prefer not to say' as const,
            dob: '',
        }));
        onSaveMany(newStudents);
    } else {
        onSave({
          ...formData,
          gender: formData.gender as Student['gender'],
        });
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-lg w-full mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
        {student ? 'Edit Student' : 'Add Student(s)'}
      </h2>

      {!student && (
        <div className="mb-4">
          <div className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setIsBulk(false)}
              className={`w-1/2 py-2 text-sm font-medium rounded-md transition-colors ${!isBulk ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'}`}
            >
              Single Student
            </button>
            <button
              type="button"
              onClick={() => setIsBulk(true)}
              className={`w-1/2 py-2 text-sm font-medium rounded-md transition-colors ${isBulk ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'}`}
            >
              Import List
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isBulk ? (
          <div>
            <label htmlFor="bulkText" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Student Names</label>
            <textarea
              id="bulkText"
              name="bulkText"
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              rows={10}
              placeholder="Enter one student name per line..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full input-style" />
            </div>
            <div>
              <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Student ID</label>
              <input type="text" id="studentId" name="studentId" value={formData.studentId} onChange={handleChange} className="w-full input-style" />
            </div>
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
              <select id="gender" name="gender" value={formData.gender} onChange={handleChange} className="w-full input-style">
                <option>Prefer not to say</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="dob" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
              <input type="date" id="dob" name="dob" value={formData.dob} onChange={handleChange} className="w-full input-style" />
            </div>
          </>
        )}
        <div className="flex justify-end space-x-4 pt-2">
          <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
          <button type="submit" className="btn-primary">Save</button>
        </div>
      </form>
      <style>{`
        .input-style {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-width: 1px;
          border-color: #D1D5DB; /* gray-300 */
          border-radius: 0.375rem;
          box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
          outline: none;
        }
        .dark .input-style {
          border-color: #4B5563; /* gray-600 */
          background-color: #374151; /* gray-700 */
          color: #F9FAFB; /* gray-100 */
        }
        .input-style:focus {
          ring-width: 2px;
          ring-color: #6366F1; /* indigo-500 */
          border-color: #6366F1; /* indigo-500 */
        }
        .btn-primary {
          background-color: #4F46E5; /* indigo-600 */
          color: white;
          font-weight: bold;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          transition: background-color 0.3s;
        }
        .btn-primary:hover {
          background-color: #4338CA; /* indigo-700 */
        }
        .btn-secondary {
            background-color: #E5E7EB; /* gray-200 */
            color: #1F2937; /* gray-800 */
            font-weight: bold;
            padding: 0.5rem 1rem;
            border-radius: 0.375rem;
            transition: background-color 0.3s;
        }
        .dark .btn-secondary {
            background-color: #4B5563; /* gray-600 */
            color: #F3F4F6; /* gray-200 */
        }
        .dark .btn-secondary:hover {
            background-color: #6B7280; /* gray-500 */
        }
        .btn-secondary:hover {
            background-color: #D1D5DB; /* gray-300 */
        }
      `}</style>
    </div>
  );
};

export default StudentForm;
