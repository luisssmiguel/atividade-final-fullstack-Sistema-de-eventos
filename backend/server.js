require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const eventosRoutes = require('./routes/eventos');
const inscricoesRoutes = require('./routes/inscricoes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// Middlewares
app.use(cors());
app.use(express.json());

// Rota simples de verificação
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', banco: mongoose.connection.readyState === 1 ? 'conectado' : 'desconectado' });
});

// Rotas da aplicação
app.use('/api/eventos', eventosRoutes);
app.use('/api/inscricoes', inscricoesRoutes);

// Conexão com o MongoDB e inicialização do servidor
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Conectado ao MongoDB Atlas com sucesso!');
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Erro ao conectar ao MongoDB:', err.message);
    process.exit(1);
  });
