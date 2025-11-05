import { init } from '../../../../lib/db';
import { nanoid } from 'nanoid';
export default function handler(req, res) {
  const db = init();
  const secret = req.headers['x-admin-secret'] || process.env.ADMIN_SECRET;
  if (secret !== process.env.ADMIN_SECRET) return res.status(401).json({ error:'unauthorized' });

  const { id } = req.query;
  if (req.method !== 'POST') return res.status(405).end();
  const { decision } = req.body;
  if (!['approve','reject'].includes(decision)) return res.status(400).json({ error:'invalid decision' });

  if (decision === 'reject') {
    db.run('UPDATE intentions SET status = ? WHERE id = ?', ['rejected', id], function(err){
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok:true });
    });
    return;
  }

  // approve: create invite
  const token = nanoid(24);
  db.serialize(()=>{
    db.run('UPDATE intentions SET status = ? WHERE id = ?', ['approved', id]);
    const stmt = db.prepare('INSERT INTO invites (intention_id, token) VALUES (?,?)');
    stmt.run(id, token, function(err){
      if (err) return res.status(500).json({ error: err.message });
      const inviteLink = '/invite/' + token;
      // Simulate email by returning link in response
      res.json({ ok:true, inviteLink });
    });
  });
}
