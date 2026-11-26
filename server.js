require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Defina SUPABASE_URL e SUPABASE_KEY nas variáveis de ambiente.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const app = express();

// CORS: permite o frontend (Vercel). Em FRONTEND_URL pode haver várias URLs separadas por vírgula.
const origens = (process.env.FRONTEND_URL || '*').split(',').map(s => s.trim());
app.use(cors({ origin: origens.includes('*') ? '*' : origens }));
app.use(express.json());

// Rota raiz (teste rápido de que a API está no ar)
app.get('/', (req, res) => {
  res.json({ status: 'ok', mensagem: 'API de Eventos Acadêmicos no ar' });
});

// Listar eventos
app.get('/eventos', async (req, res) => {
  const { data, error } = await supabase.from('eventos').select('*').order('id', { ascending: true });
  if (error) return res.status(500).json({ erro: error.message });
  res.json(data);
});

// Cadastrar evento
app.post('/eventos', async (req, res) => {
  const { titulo, descricao, data_evento, local } = req.body || {};

  if (!titulo || !data_evento || !local) {
    return res.status(400).json({ erro: 'Campos obrigatórios: titulo, data_evento e local.' });
  }
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data_evento)) {
    return res.status(400).json({ erro: 'data_evento deve estar no formato dd/mm/aaaa.' });
  }

  const { data, error } = await supabase
    .from('eventos')
    .insert([{ titulo, descricao: descricao || null, data_evento, local }])
    .select()
    .single();

  if (error) return res.status(500).json({ erro: error.message });
  res.status(201).json(data);
});

// Porta fornecida pelo ambiente (Render define process.env.PORT)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
