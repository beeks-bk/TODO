// One task in the list. You can tick it, edit it or delete it.
import { useState } from 'react';

export default function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);

  async function save() {
    if (!title.trim()) return;
    const ok = await onUpdate(task._id, { title, description });
    if (ok) setEditing(false);
  }

  function remove() {
    if (window.confirm('Delete this task?')) onDelete(task._id);
  }

  // Edit mode
  if (editing) {
    return (
      <li className="task">
        <div className="task-text">
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <button onClick={save}>Save</button>
        <button onClick={() => setEditing(false)}>Cancel</button>
      </li>
    );
  }

  // Normal mode
  return (
    <li className={task.completed ? 'task done' : 'task'}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onUpdate(task._id, { completed: !task.completed })}
      />
      <div className="task-text">
        <span className="title">{task.title}</span>
        {task.description && <span className="description">{task.description}</span>}
        <span className="date">Created: {new Date(task.createdAt).toLocaleString()}</span>
      </div>
      <button onClick={() => setEditing(true)}>Edit</button>
      <button className="delete" onClick={remove}>Delete</button>
    </li>
  );
}
