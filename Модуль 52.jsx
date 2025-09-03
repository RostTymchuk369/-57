import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, X, User } from 'lucide-react';

// Types
interface Task {
  id: string;
  name: string;
  description: string;
}

interface Column {
  title: string;
  key: string;
  tasks: Task[];
}

// Mock data
const initialData: Column[] = [
  {
    title: 'Backlog',
    key: 'backlog',
    tasks: [
      { id: '1', name: 'Login page – performance issues', description: 'Fix performance issues on the login page' },
      { id: '2', name: 'Sprint bugfix', description: 'Fix all the bugs in the current sprint' }
    ]
  },
  {
    title: 'Ready',
    key: 'ready',
    tasks: [
      { id: '3', name: 'Shop page – performance issues', description: 'Optimize shop page loading time' },
      { id: '4', name: 'Checkout bugfix', description: 'Fix checkout process bugs' },
      { id: '5', name: 'Shop bug1', description: '' },
      { id: '6', name: 'Shop bug2', description: '' },
      { id: '7', name: 'Shop bug3', description: '' },
      { id: '8', name: 'Shop bug4', description: '' },
      { id: '9', name: 'Shop bug5', description: '' },
      { id: '10', name: 'Shop bug6', description: '' },
      { id: '11', name: 'Shop page – performance issues', description: '' }
    ]
  },
  {
    title: 'In Progress',
    key: 'inprogress',
    tasks: [
      { id: '12', name: 'User page – performance issues', description: 'Improve user page performance' },
      { id: '13', name: 'Auth bugfix', description: 'Fix authentication issues' }
    ]
  },
  {
    title: 'Finished',
    key: 'finished',
    tasks: [
      { id: '14', name: 'Main page – performance issues', description: 'Successfully optimized main page' },
      { id: '15', name: 'Main page bugfix', description: 'Fixed all main page bugs' }
    ]
  }
];

const KanbanBoard: React.FC = () => {
  const [columns, setColumns] = useState<Column[]>(initialData);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<string | null>(null);
  const [newTaskName, setNewTaskName] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedData = localStorage.getItem('kanban-data');
    if (savedData) {
      setColumns(JSON.parse(savedData));
    }
  }, []);

  // Save data to localStorage whenever columns change
  useEffect(() => {
    localStorage.setItem('kanban-data', JSON.stringify(columns));
  }, [columns]);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addNewTask = (columnKey: string) => {
    if (newTaskName.trim()) {
      const newTask: Task = {
        id: generateId(),
        name: newTaskName.trim(),
        description: ''
      };

      setColumns(prev => prev.map(col => 
        col.key === columnKey 
          ? { ...col, tasks: [...col.tasks, newTask] }
          : col
      ));
    }
    setNewTaskName('');
    setEditingColumn(null);
  };

  const moveTask = (taskId: string, fromColumn: string, toColumn: string) => {
    const task = columns.find(col => col.key === fromColumn)?.tasks.find(t => t.id === taskId);
    if (!task) return;

    setColumns(prev => prev.map(col => {
      if (col.key === fromColumn) {
        return { ...col, tasks: col.tasks.filter(t => t.id !== taskId) };
      }
      if (col.key === toColumn) {
        return { ...col, tasks: [...col.tasks, task] };
      }
      return col;
    }));
    setDropdownOpen(null);
  };

  const updateTaskDescription = (taskId: string, description: string) => {
    setColumns(prev => prev.map(col => ({
      ...col,
      tasks: col.tasks.map(task => 
        task.id === taskId ? { ...task, description } : task
      )
    })));
  };

  const getSourceColumn = (targetColumn: string) => {
    const columnOrder = ['backlog', 'ready', 'inprogress', 'finished'];
    const targetIndex = columnOrder.indexOf(targetColumn);
    return targetIndex > 0 ? columnOrder[targetIndex - 1] : null;
  };

  const getActiveTasks = () => columns.find(col => col.key === 'backlog')?.tasks.length || 0;
  const getFinishedTasks = () => columns.find(col => col.key === 'finished')?.tasks.length || 0;

  const TaskDetailModal: React.FC<{ task: Task; onClose: () => void }> = ({ task, onClose }) => {
    const [description, setDescription] = useState(task.description);
    const [isEditing, setIsEditing] = useState(false);

    const handleSave = () => {
      updateTaskDescription(task.id, description);
      setIsEditing(false);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">{task.name}</h2>
            <button 
              onClick={onClose}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="mb-4">
            <h3 className="font-medium mb-2">Description:</h3>
            {isEditing ? (
              <div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded min-h-[100px]"
                  placeholder="Enter task description..."
                />
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setDescription(task.description);
                      setIsEditing(false);
                    }}
                    className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setIsEditing(true)}
                className="p-2 border border-gray-300 rounded min-h-[100px] cursor-pointer hover:bg-gray-50"
              >
                {description || "This task has no description"}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const KanbanColumn: React.FC<{ column: Column }> = ({ column }) => {
    const sourceColumn = getSourceColumn(column.key);
    const sourceTasks = sourceColumn ? columns.find(col => col.key === sourceColumn)?.tasks || [] : [];
    const canAddFromSource = column.key !== 'backlog' && sourceTasks.length > 0;

    return (
      <div className="bg-gray-200 rounded-lg p-4 w-80 flex-shrink-0">
        <h3 className="font-semibold mb-4 text-gray-800">{column.title}</h3>
        
        {column.tasks.map(task => (
          <div key={task.id} className="bg-white rounded p-3 mb-3 shadow-sm">
            <div
              className="cursor-pointer hover:text-blue-600"
              onClick={() => setSelectedTask(task)}
            >
              {task.name}
            </div>
          </div>
        ))}

        {editingColumn === column.key ? (
          <div className="mb-3">
            <input
              type="text"
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              placeholder="Enter task name..."
              className="w-full p-2 border border-gray-300 rounded mb-2"
              autoFocus
              onKeyPress={(e) => e.key === 'Enter' && addNewTask(column.key)}
            />
            <button
              onClick={() => addNewTask(column.key)}
              className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Submit
            </button>
          </div>
        ) : dropdownOpen === column.key ? (
          <div className="mb-3">
            <select
              size={Math.min(sourceTasks.length, 5)}
              className="w-full border border-gray-300 rounded p-2"
              onChange={(e) => {
                if (e.target.value) {
                  moveTask(e.target.value, sourceColumn!, column.key);
                }
              }}
            >
              {sourceTasks.map(task => (
                <option key={task.id} value={task.id} className="p-2 hover:bg-blue-100">
                  {task.name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <button
            onClick={() => {
              if (column.key === 'backlog') {
                setEditingColumn(column.key);
              } else if (canAddFromSource) {
                setDropdownOpen(column.key);
              }
            }}
            disabled={column.key !== 'backlog' && !canAddFromSource}
            className={`w-full p-2 text-left rounded transition-colors ${
              column.key !== 'backlog' && !canAddFromSource
                ? 'text-gray-400 cursor-not-allowed bg-gray-100'
                : 'text-gray-600 hover:bg-gray-100 cursor-pointer'
            }`}
          >
            + Add card
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-blue-600 text-white">
      {/* Header */}
      <header className="p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Awesome Kanban Board</h1>
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 p-2 rounded hover:bg-blue-700"
          >
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <User size={16} className="text-gray-600" />
            </div>
            {isUserMenuOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          
          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 bg-white text-black rounded shadow-lg py-2 z-50">
              <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Profile</div>
              <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Log Out</div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4">
        <div className="flex gap-6 overflow-x-auto pb-4">
          {columns.map(column => (
            <KanbanColumn key={column.key} column={column} />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 flex justify-between items-center">
        <div className="flex gap-8">
          <span>Active tasks: {getActiveTasks()}</span>
          <span>Finished tasks: {getFinishedTasks()}</span>
        </div>
        <div>Kanban board by &lt;NAME&gt;, &lt;YEAR&gt;</div>
      </footer>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
};

export default KanbanBoard;