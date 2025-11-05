import { init } from '../../../lib/db';
export default function handler(req,res){
  const db = init();
  const { token } = req.query;
  if (req.method === 'GET') {
    db.get('SELECT * FROM invites WHERE token = ? AND used = 0', [token], (err,row)=>{
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.json({ valid:false });
      res.json({ valid:true, intention_id: row.intention_id });
    });
  } else {
    res.status(405).end();
  }
}
