import { init } from '../../../lib/db';
export default function handler(req, res) {
  const db = init();
  const secret = req.headers['x-admin-secret'] || process.env.ADMIN_SECRET;
  if (secret !== process.env.ADMIN_SECRET) return res.status(401).json({ error:'unauthorized' });

  db.serialize(()=>{
    db.get('SELECT COUNT(*) as count FROM members WHERE active = 1', [], (err,row1)=>{
      if (err) return res.status(500).json({ error: err.message });
      // indications this month
      db.get("SELECT COUNT(*) as count FROM indications WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m','now')", [], (err,row2)=>{
        if (err) return res.status(500).json({ error: err.message });
        db.get("SELECT COUNT(*) as count FROM thanks WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m','now')", [], (err,row3)=>{
          if (err) return res.status(500).json({ error: err.message });
          res.json({ members_active: row1.count, indications_month: row2.count, thanks_month: row3.count });
        });
      });
    });
  });
}
