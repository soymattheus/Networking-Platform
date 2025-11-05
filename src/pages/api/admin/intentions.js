import { init } from '../../../lib/db';
export default function handler(req, res) {
  const db = init();
  const secret = req.headers['x-admin-secret'] || process.env.ADMIN_SECRET;
  if (secret !== process.env.ADMIN_SECRET) return res.status(401).json({ error:'unauthorized' });

  if (req.method === 'GET') {
    db.all('SELECT * FROM intentions ORDER BY created_at DESC', [], (err, rows)=>{
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  } else {
    res.status(405).end();
  }
}
