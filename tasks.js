const express = require('express');
const { nanoid } = require('nanoid');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const STATUSES = ['todo', 'in-progress', 'in-review', 'done'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

function logActivity(taskId, userId, action) {
  db.prepare('INSERT INTO activity_log (id, task_id, user_id, action) VALUES (?, ?, ?, ?)').run(
    nanoid(),
    taskId,
    userId,
    action
  );
}

function fullTask(id) {
  const task = db
    .prepare(
      `SELECT t.*,
              a.name as assignee_name, a.avatar_color as assignee_color,
              c.name as creator_name,
              tm.name as team_name
       FROM tasks t
       LEFT JOIN users a ON a.id = t.assignee_id
       LEFT JOIN users c ON c.id = t.created_by
       LEFT JOIN teams tm ON tm.id = t.team_id
       WHERE t.id = ?`
    )
    .get(id);
  if (!task) return null;

  task.comments = db
    .prepare(
      `SELECT cm.*, u.name as user_name, u.avatar_color as user_color
       FROM comments cm JOIN users u ON u.id = cm.user_id
       WHERE cm.task_id = ? ORDER BY cm.created_at ASC`
    )
    .all(id);

  task.activity = db
    .prepare(
      `SELECT al.*, u.name as user_name
       FROM activity_log al JOIN users u ON u.id = al.user_id
       WHERE al.task_id = ? ORDER BY al.created_at DESC LIMIT 25`
    )
    .all(id);

  return task;
}

// GET /api/tasks?status=&priority=&teamId=&assigneeId=&search=
router.get('/', requireAuth, (req, res) => {
  const { status, priority, teamId, assigneeId, search } = req.query;
  let query = `SELECT t.*,
                      a.name as assignee_name, a.avatar_color as assignee_color,
                      c.name as creator_name,
                      tm.name as team_name
               FROM tasks t
               LEFT JOIN users a ON a.id = t.assignee_id
               LEFT JOIN users c ON c.id = t.created_by
               LEFT JOIN teams tm ON tm.id = t.team_id
               WHERE 1=1`;
  const params = [];

  if (status) {
    query += ' AND t.status = ?';
    params.push(status);
  }
  if (priority) {
    query += ' AND t.priority = ?';
    params.push(priority);
  }
  if (teamId) {
    query += ' AND t.team_id = ?';
    params.push(teamId);
  }
  if (assigneeId) {
    query += ' AND t.assignee_id = ?';
    params.push(assigneeId);
  }
  if (search) {
    query += ' AND (t.title LIKE ? OR t.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  query += ' ORDER BY t.created_at DESC';

  const tasks = db.prepare(query).all(...params);
  res.json({ tasks });
});

// GET /api/tasks/stats - counts for dashboard
router.get('/stats', requireAuth, (req, res) => {
  const byStatus = db.prepare('SELECT status, COUNT(*) as count FROM tasks GROUP BY status').all();
  const byPriority = db.prepare('SELECT priority, COUNT(*) as count FROM tasks GROUP BY priority').all();
  const total = db.prepare('SELECT COUNT(*) as count FROM tasks').get().count;
  const myTasks = db.prepare('SELECT COUNT(*) as count FROM tasks WHERE assignee_id = ?').get(req.user.id).count;
  const overdue = db
    .prepare("SELECT COUNT(*) as count FROM tasks WHERE due_date < date('now') AND status != 'done'")
    .get().count;
  res.json({ total, myTasks, overdue, byStatus, byPriority });
});

// GET /api/tasks/:id
router.get('/:id', requireAuth, (req, res) => {
  const task = fullTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  res.json({ task });
});

// POST /api/tasks
router.post('/', requireAuth, (req, res) => {
  const { title, description, status, priority, teamId, assigneeId, dueDate } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required.' });
  if (status && !STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  if (priority && !PRIORITIES.includes(priority)) return res.status(400).json({ error: 'Invalid priority.' });

  const id = nanoid();
  db.prepare(
    `INSERT INTO tasks (id, title, description, status, priority, team_id, assignee_id, created_by, due_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    title.trim(),
    description || '',
    status || 'todo',
    priority || 'medium',
    teamId || null,
    assigneeId || null,
    req.user.id,
    dueDate || null
  );

  logActivity(id, req.user.id, 'created this task');
  res.status(201).json({ task: fullTask(id) });
});

// PATCH /api/tasks/:id
router.patch('/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found.' });

  const { title, description, status, priority, teamId, assigneeId, dueDate } = req.body;
  if (status && !STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  if (priority && !PRIORITIES.includes(priority)) return res.status(400).json({ error: 'Invalid priority.' });

  const updated = {
    title: title !== undefined ? title.trim() : existing.title,
    description: description !== undefined ? description : existing.description,
    status: status || existing.status,
    priority: priority || existing.priority,
    team_id: teamId !== undefined ? teamId : existing.team_id,
    assignee_id: assigneeId !== undefined ? assigneeId : existing.assignee_id,
    due_date: dueDate !== undefined ? dueDate : existing.due_date,
  };

  db.prepare(
    `UPDATE tasks SET title=?, description=?, status=?, priority=?, team_id=?, assignee_id=?, due_date=?, updated_at=datetime('now')
     WHERE id=?`
  ).run(
    updated.title,
    updated.description,
    updated.status,
    updated.priority,
    updated.team_id,
    updated.assignee_id,
    updated.due_date,
    req.params.id
  );

  if (status && status !== existing.status) {
    logActivity(req.params.id, req.user.id, `changed status to "${status}"`);
  }
  if (priority && priority !== existing.priority) {
    logActivity(req.params.id, req.user.id, `changed priority to "${priority}"`);
  }
  if (assigneeId !== undefined && assigneeId !== existing.assignee_id) {
    logActivity(req.params.id, req.user.id, 'updated the assignee');
  }
  if (!status && !priority && assigneeId === undefined) {
    logActivity(req.params.id, req.user.id, 'edited this task');
  }

  res.json({ task: fullTask(req.params.id) });
});

// DELETE /api/tasks/:id
router.delete('/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found.' });

  if (req.user.role === 'member' && existing.created_by !== req.user.id) {
    return res.status(403).json({ error: 'Only the creator, a manager, or an admin can delete this task.' });
  }

  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// POST /api/tasks/:id/comments
router.post('/:id/comments', requireAuth, (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) return res.status(400).json({ error: 'Comment cannot be empty.' });

  const task = db.prepare('SELECT id FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found.' });

  db.prepare('INSERT INTO comments (id, task_id, user_id, content) VALUES (?, ?, ?, ?)').run(
    nanoid(),
    req.params.id,
    req.user.id,
    content.trim()
  );
  logActivity(req.params.id, req.user.id, 'commented on this task');

  res.status(201).json({ task: fullTask(req.params.id) });
});

module.exports = router;
