const express = require('express');
const { nanoid } = require('nanoid');
const db = require('../db/database');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

function withMembers(team) {
  const members = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.avatar_color, tm.role_in_team
       FROM team_members tm JOIN users u ON u.id = tm.user_id
       WHERE tm.team_id = ?`
    )
    .all(team.id);
  return { ...team, members };
}

// GET /api/teams
router.get('/', requireAuth, (req, res) => {
  const teams = db.prepare('SELECT * FROM teams ORDER BY created_at DESC').all().map(withMembers);
  res.json({ teams });
});

// POST /api/teams
router.post('/', requireAuth, requireRole('admin', 'manager'), (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Team name is required.' });

  const id = nanoid();
  db.prepare('INSERT INTO teams (id, name, description, created_by) VALUES (?, ?, ?, ?)').run(
    id,
    name.trim(),
    description || '',
    req.user.id
  );
  db.prepare('INSERT INTO team_members (team_id, user_id, role_in_team) VALUES (?, ?, ?)').run(
    id,
    req.user.id,
    'owner'
  );

  const team = withMembers(db.prepare('SELECT * FROM teams WHERE id = ?').get(id));
  res.status(201).json({ team });
});

// POST /api/teams/:id/members
router.post('/:id/members', requireAuth, requireRole('admin', 'manager'), (req, res) => {
  const { userId } = req.body;
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found.' });
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  db.prepare('INSERT OR IGNORE INTO team_members (team_id, user_id, role_in_team) VALUES (?, ?, ?)').run(
    team.id,
    userId,
    'member'
  );
  res.json({ team: withMembers(team) });
});

// DELETE /api/teams/:id/members/:userId
router.delete('/:id/members/:userId', requireAuth, requireRole('admin', 'manager'), (req, res) => {
  db.prepare('DELETE FROM team_members WHERE team_id = ? AND user_id = ?').run(req.params.id, req.params.userId);
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found.' });
  res.json({ team: withMembers(team) });
});

// DELETE /api/teams/:id
router.delete('/:id', requireAuth, requireRole('admin', 'manager'), (req, res) => {
  const result = db.prepare('DELETE FROM teams WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Team not found.' });
  res.json({ success: true });
});

module.exports = router;
