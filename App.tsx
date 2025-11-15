import React, { useState, useEffect, useCallback } from 'react';
import ClassSelector from './components/ClassSelector';
import ClassDashboard from './components/ClassDashboard';
import { Class } from './types';
import { getClasses } from './services/dataService';
import Spinner from './components/Spinner';

const App: React.FC = () => {
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Check for a previously selected class in localStorage
  useEffect(() => {
    const lastSelectedClassId = localStorage.getItem('lastSelectedClassId');
    if (lastSelectedClassId) {
      // Basic check if class still exists
      getClasses().then(classes => {
        if (classes.some(c => c.id === lastSelectedClassId)) {
          setSelectedClassId(lastSelectedClassId);
        }
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  const handleClassSelected = (classData: Class) => {
    setSelectedClassId(classData.id);
    localStorage.setItem('lastSelectedClassId', classData.id);
  };

  const handleExitClass = () => {
    setSelectedClassId(null);
    localStorage.removeItem('lastSelectedClassId');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      {selectedClassId ? (
        <ClassDashboard classId={selectedClassId} onExit={handleExitClass} />
      ) : (
        <ClassSelector onClassSelected={handleClassSelected} />
      )}
    </div>
  );
};

export default App;
