import { init } from '../../lib/db';
import { nanoid } from 'nanoid';

export default function handler(req, res) {
    console.log("AQUI 2")
    const db = init();
    if (req.method === 'POST') {
        const { name, email, company, role, message } = req.body;
        if (!name || !email) return res.status(400).json({ error: 'nome e email obrigatórios' });
        const stmt = db.prepare(`INSERT INTO intentions (name,email,company,role,message) VALUES (?,?,?,?,?)`);

        stmt.run(name, email, company, role, message, function(err) {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({ id: String(this.lastID), status: 'pending' });
        });
    } else {
        res.status(405).end();
    }
}