// The main page: keeps the list of tasks and shows everything.
import { useEffect, useState } from 'react';
import * as api from './api';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'pending' or 'completed'
  const [error, setError] = useState('');

  // Load the tasks from the backend when the page opens.
  useEffect(() => {
    api.getTasks()
      .then(setTasks)
      .catch((err) => setError(err.message));
  }, []);

  async function addTask(task) {
    try {
      const newTask = await api.addTask(task);
      setTasks((old) => [newTask, ...old]);
      setError('');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function updateTask(id, changes) {
    try {
      const updated = await api.updateTask(id, changes);
      setTasks((old) => old.map((t) => (t._id === id ? updated : t)));
      setError('');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function deleteTask(id) {
    try {
      await api.deleteTask(id);
      setTasks((old) => old.filter((t) => t._id !== id));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  // Counts
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  // Tasks shown for the selected filter
  const shownTasks = tasks.filter((t) => {
    if (filter === 'completed') return t.completed;
    if (filter === 'pending') return !t.completed;
    return true;
  });

  return (
    <div className="container">
      <h1>To-Do List</h1>

      <div className="stats">
        <div className="stat"><b>{total}</b> Total</div>
        <div className="stat"><b>{completed}</b> Completed</div>
        <div className="stat"><b>{pending}</b> Pending</div>
      </div>

      <TaskForm onAdd={addTask} />

      {error && <p className="error">{error}</p>}

      <div className="filters">
        {['all', 'pending', 'completed'].map((name) => (
          <button
            key={name}
            className={filter === name ? 'active' : ''}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {shownTasks.length === 0 ? (
        <p className="empty">No tasks here.</p>
      ) : (
        <ul className="task-list">
          {shownTasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onUpdate={updateTask}
              onDelete={deleteTask}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
