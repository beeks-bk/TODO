import { useEffect, useState } from 'react';
import * as api from './api';

export default function App() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('login');
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [projects, setProjects] = useState([]);
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('token')) api.me().then(setUser).catch(() => localStorage.removeItem('token'));
  }, []);
  useEffect(() => { if (user) loadTeams(); }, [user]);
  useEffect(() => {
    if (!selectedTeam) return;
    api.getTeams().then((all) => {
      const team = all.find((item) => item._id === selectedTeam._id);
      setSelectedTeam(team || selectedTeam);
    }).catch(showError);
    api.getProjects(selectedTeam._id).then((data) => { setProjects(data); setProject(null); }).catch(showError);
  }, [selectedTeam?._id]);
  useEffect(() => {
    if (project) api.getTasks(project._id).then(setTasks).catch(showError);
    else setTasks([]);
  }, [project?._id]);
  function showError(err) { setError(err.message || 'Something went wrong'); }
  async function loadTeams() {
    try { const rows = await api.getTeams(); setTeams(rows); setError(''); }
    catch (err) { showError(err); }
  }
  async function authenticate(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const result = mode === 'register'
        ? await api.register({ name: form.get('name'), email: form.get('email'), password: form.get('password') })
        : await api.login({ email: form.get('email'), password: form.get('password') });
      localStorage.setItem('token', result.token); setUser(result.user);
    } catch (err) { showError(err); } finally { setBusy(false); }
  }
  function logout() { localStorage.removeItem('token'); setUser(null); setTeams([]); setSelectedTeam(null); setProject(null); }
  async function addTeam(event) {
    event.preventDefault(); const formElement = event.currentTarget; const name = new FormData(formElement).get('name');
    try { const team = await api.createTeam(name); setTeams((list) => [team, ...list]); formElement.reset(); }
    catch (err) { showError(err); }
  }
  async function invite(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    try { const team = await api.addMember(selectedTeam._id, new FormData(formElement).get('email')); setSelectedTeam(team); setTeams((list) => list.map((t) => t._id === team._id ? team : t)); formElement.reset(); setError(''); }
    catch (err) { showError(err); }
  }
  async function addProject(event) {
    event.preventDefault(); const formElement = event.currentTarget; const form = new FormData(formElement);
    try { const item = await api.createProject(selectedTeam._id, { name: form.get('name'), description: form.get('description') }); setProjects((list) => [item, ...list]); setProject(item); formElement.reset(); }
    catch (err) { showError(err); }
  }
  async function addTask(event) {
    event.preventDefault(); const formElement = event.currentTarget; const form = new FormData(formElement);
    try { const task = await api.createTask(project._id, { title: form.get('title'), description: form.get('description'), assignee: form.get('assignee') || null, dueDate: form.get('dueDate') || null }); setTasks((list) => [task, ...list]); formElement.reset(); setError(''); }
    catch (err) { showError(err); }
  }
  async function changeTask(taskId, changes) {
    try { const updated = await api.updateTask(taskId, changes); setTasks((list) => list.map((t) => t._id === taskId ? updated : t)); }
    catch (err) { showError(err); }
  }
  async function removeTask(taskId) {
    try { await api.deleteTask(taskId); setTasks((list) => list.filter((t) => t._id !== taskId)); }
    catch (err) { showError(err); }
  }
  if (!user) return <main className="auth-page"><section className="auth-card"><div className="brand-mark">✓</div><p className="eyebrow">TEAM WORKSPACE</p><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="muted">Plan work together, one task at a time.</p>
    <form onSubmit={authenticate} className="stack-form">{mode === 'register' && <label>Your name<input name="name" placeholder="Alex Morgan" required /></label>}<label>Email address<input name="email" type="email" placeholder="you@example.com" required /></label><label>Password<input name="password" type="password" minLength="6" placeholder="At least 6 characters" required /></label><button disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button></form>
    {error && <p className="error">{error}</p>}<p className="switch-auth">{mode === 'login' ? 'New here?' : 'Already have an account?'} <button className="link-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create an account' : 'Log in'}</button></p>
  </section></main>;

  const statuses = [{ id: 'todo', name: 'To do' }, { id: 'in-progress', name: 'In progress' }, { id: 'done', name: 'Done' }];
  return <div className="app-shell"><aside className="sidebar"><a className="brand" href="#home" onClick={() => { setSelectedTeam(null); setProject(null); }}><span className="brand-mark">✓</span><span>Taskflow<small>TEAM WORKSPACE</small></span></a>
    <div className="sidebar-heading">YOUR TEAMS <span>{teams.length}</span></div>
    <div className="team-list">{teams.map((team) => <button key={team._id} className={`team-nav ${selectedTeam?._id === team._id ? 'selected' : ''}`} onClick={() => { setSelectedTeam(team); setProject(null); }}><span className="team-avatar">{team.name.slice(0, 1).toUpperCase()}</span>{team.name}</button>)}</div>
    <form className="mini-form" onSubmit={addTeam}><input name="name" placeholder="New team name" required /><button aria-label="Create team">+</button></form>
    <div className="sidebar-bottom"><span className="user-avatar">{user.name?.slice(0, 1).toUpperCase()}</span><span className="user-label">{user.name}<small>{user.email}</small></span><button className="icon-button" title="Log out" onClick={logout}>↗</button></div>
  </aside><main className="main-area"><header className="topbar"><div className="breadcrumbs"><span>Workspace</span><b>/</b><span>{selectedTeam?.name || 'Overview'}</span>{project && <><b>/</b><strong>{project.name}</strong></>}</div><div className="top-user">{user.name}</div></header>
    <div className="content">{error && <div className="notice">{error}<button onClick={() => setError('')}>×</button></div>}
    {!selectedTeam ? <><div className="page-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Good to see you, {user.name?.split(' ')[0]}</h1><p className="muted">Choose a team to explore projects, or create a team to get started.</p></div></div><h2 className="section-title">Your teams</h2>{teams.length ? <div className="team-cards">{teams.map((team) => <button className="team-card" key={team._id} onClick={() => setSelectedTeam(team)}><span className="team-avatar large">{team.name.slice(0, 1).toUpperCase()}</span><span><b>{team.name}</b><small>{team.members?.length || 1} members</small></span><strong>→</strong></button>)}</div> : <div className="empty-state"><span>◫</span><h3>No teams yet</h3><p>Create a team using the box in the sidebar.</p></div>}</>
    : !project ? <><div className="page-heading"><div><p className="eyebrow">TEAM SPACE</p><h1>{selectedTeam.name}</h1><p className="muted">{selectedTeam.members?.length || 1} teammates · Projects for your team</p></div></div><div className="section-row"><h2 className="section-title">Projects</h2><form className="inline-form" onSubmit={addProject}><input name="name" placeholder="Project name" required /><input name="description" placeholder="Short description" /><button>Create project</button></form></div>
      <div className="project-grid">{projects.map((item) => <button key={item._id} className="project-card" onClick={() => setProject(item)}><span className="project-icon">▦</span><b>{item.name}</b><small>{item.description || 'Team project'}</small><span className="card-arrow">↗</span></button>)}</div>
      <section className="invite-panel"><div><h3>Team members</h3><p className="muted">Invite a teammate by email address.</p><div className="member-pills">{selectedTeam.members?.map((member) => <span key={member._id}>{member.name}</span>)}</div></div><form className="inline-form" onSubmit={invite}><input type="email" name="email" placeholder="teammate@example.com" required /><button>Invite member</button></form></section>
      {!projects.length && <div className="empty-state compact"><span>▦</span><p>Your first project will appear here.</p></div>}</>
    : <><div className="page-heading board-heading"><div><p className="eyebrow">{selectedTeam.name} / PROJECT</p><h1>{project.name}</h1><p className="muted">{project.description || 'Keep your team moving forward.'}</p></div><button className="secondary" onClick={() => setProject(null)}>← All projects</button></div>
      <form className="task-create" onSubmit={addTask}><input name="title" placeholder="What needs to get done?" required /><input name="description" placeholder="Add a short description" /><select name="assignee"><option value="">Unassigned</option>{selectedTeam.members?.map((member) => <option key={member._id} value={member._id}>{member.name}</option>)}</select><input type="date" name="dueDate" /><button>Add task</button></form>
      <div className="board">{statuses.map((status) => { const group = tasks.filter((task) => task.status === status.id); return <section className="board-column" key={status.id}><div className="column-heading"><span className={`status-dot ${status.id}`} /><h2>{status.name}</h2><span className="count">{group.length}</span></div><div className="task-stack">{group.map((task) => <TaskCard key={task._id} task={task} members={selectedTeam.members || []} onChange={changeTask} onDelete={removeTask} onError={showError} />)}{!group.length && <div className="column-empty">Nothing here yet</div>}</div></section>; })}</div>
    </>}
    </div></main></div>;
}

function TaskCard({ task, members, onChange, onDelete, onError }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => { if (open) api.getComments(task._id).then(setComments).catch(onError); }, [open, task._id]);
  async function comment(event) {
    event.preventDefault(); if (!text.trim()) return;
    try { const saved = await api.addComment(task._id, text); setComments((list) => [...list, saved]); setText(''); }
    catch (err) { onError(err); }
  }
  return <article className="task-card"><div className="task-title-row"><h3>{task.title}</h3><button className="delete-task" title="Delete task" onClick={() => onDelete(task._id)}>×</button></div>{task.description && <p className="task-description">{task.description}</p>}
    <div className="task-details"><select aria-label="Task status" value={task.status} onChange={(e) => onChange(task._id, { status: e.target.value })}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option></select><select aria-label="Assignee" value={task.assignee?._id || ''} onChange={(e) => onChange(task._id, { assignee: e.target.value || null })}><option value="">Unassigned</option>{members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}</select></div>
    <div className="task-footer"><span>{task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}</span><button className="comment-toggle" onClick={() => setOpen(!open)}>▤ Comments</button></div>
    {open && <div className="comments"><div className="comment-list">{comments.map((item) => <p key={item._id}><b>{item.author?.name || 'Teammate'}</b> {item.text}</p>)}{!comments.length && <span className="muted">No comments yet.</span>}</div><form onSubmit={comment}><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment…" /><button aria-label="Send comment">↑</button></form></div>}
  </article>;
}
