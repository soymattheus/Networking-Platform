import { init } from '../../../../lib/db';
export default function handler(req,res){
  const db = init();
  const { token } = req.query;
  if (req.method !== 'POST') return res.status(405).end();
  const { name, email, company, role } = req.body;
  if (!name || !email) return res.status(400).json({ error:'nome e email obrigatórios' });

  db.get('SELECT * FROM invites WHERE token = ? AND used = 0', [token], (err,row)=>{
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(400).json({ error:'token inválido' });
    db.serialize(()=>{
      const stmt = db.prepare('INSERT INTO members (name,email,company,role) VALUES (?,?,?,?)');
      stmt.run(name,email,company,role,function(err){
        if (err) return res.status(500).json({ error: err.message });
        db.run('UPDATE invites SET used = 1 WHERE id = ?', [row.id]);
        res.json({ ok:true, memberId: this.lastID });
      });
    });
  });
}
