const express = require('express');
const db = require('../db/database');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/users - all authenticated users can see the directory (for assigning tasks)
router.get('/', requireAuth, (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, avatar_color, created_at FROM users ORDER BY name').all();
  res.json({ users });
});

// PATCH /api/users/:id/role - admin only
router.patch('/:id/role', requireAuth, requireRole('admin'), (req, res) => {
  const { role } = req.body;
  const allowed = ['admin', 'manager', 'member'];
  if (!allowed.includes(role)) {
    return res.status(400).json({ error: `Role must be one of: ${allowed.join(', ')}` });
  }
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot change your own role.' });
  }

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
  const updated = db.prepare('SELECT id, name, email, role, avatar_color FROM users WHERE id = ?').get(req.params.id);
  res.json({ user: updated });
});

// DELETE /api/users/:id - admin only
router.delete('/:id', requireAuth, requireRole('admin'), (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own account.' });
  }
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'User not found.' });
  res.json({ success: true });
});

module.exports = router;
