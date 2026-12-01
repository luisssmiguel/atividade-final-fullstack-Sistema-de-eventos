const express = require('express');
const router = express.Router();
const { Evento, calcularStatus } = require('../models/Evento');
const Inscricao = require('../models/Inscricao');

// GET /api/inscricoes?email=... - Listar "Minhas inscrições" de um participante
router.get('/', async (req, res) => {
  try {
    const { email } = req.query;
    const filtro = {};

    if (email && email.trim() !== '') {
      filtro.participanteEmail = email.trim().toLowerCase();
    }

    const inscricoes = await Inscricao.find(filtro)
      .populate('eventoId')
      .sort({ dataInscricao: -1 });

    // Filtra inscrições cujo evento ainda exista e adiciona status do evento
    const resultado = await Promise.all(
      inscricoes
        .filter((i) => i.eventoId)
        .map(async (inscricao) => {
          const obj = inscricao.toObject();
          const inscritosCount = await Inscricao.countDocuments({ eventoId: obj.eventoId._id });
          obj.eventoId.status = calcularStatus(obj.eventoId.dataHora);
          obj.eventoId.inscritosCount = inscritosCount;
          obj.eventoId.vagasDisponiveis = Math.max(0, obj.eventoId.vagas - inscritosCount);
          return obj;
        })
    );

    res.json(resultado);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar inscrições', detalhes: err.message });
  }
});

// POST /api/inscricoes - Inscrever-se em um evento (respeitando limite de vagas)
router.post('/', async (req, res) => {
  try {
    const { eventoId, participanteNome, participanteEmail } = req.body;

    if (!eventoId || !participanteNome || !participanteEmail) {
      return res.status(400).json({
        erro: 'Informe eventoId, nome e e-mail do participante.',
      });
    }

    const evento = await Evento.findById(eventoId);
    if (!evento) {
      return res.status(404).json({ erro: 'Evento não encontrado.' });
    }

    if (calcularStatus(evento.dataHora) === 'finalizado') {
      return res.status(400).json({ erro: 'Não é possível se inscrever em um evento finalizado.' });
    }

    const emailNormalizado = participanteEmail.trim().toLowerCase();
    const jaInscrito = await Inscricao.findOne({
      eventoId: evento._id,
      participanteEmail: emailNormalizado,
    });

    if (jaInscrito) {
      return res.status(409).json({ erro: 'Você já está inscrito neste evento.' });
    }

    const inscritosCount = await Inscricao.countDocuments({ eventoId: evento._id });
    if (inscritosCount >= evento.vagas) {
      return res.status(400).json({ erro: 'Não há mais vagas disponíveis para este evento.' });
    }

    const novaInscricao = await Inscricao.create({
      eventoId: evento._id,
      participanteNome: participanteNome.trim(),
      participanteEmail: emailNormalizado,
    });

    res.status(201).json(novaInscricao);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao realizar inscrição', detalhes: err.message });
  }
});

// DELETE /api/inscricoes/:id - Cancelar inscrição pelo ID da inscrição
router.delete('/:id', async (req, res) => {
  try {
    const inscricao = await Inscricao.findByIdAndDelete(req.params.id);
    if (!inscricao) {
      return res.status(404).json({ erro: 'Inscrição não encontrada.' });
    }
    res.json({ mensagem: 'Inscrição cancelada com sucesso.' });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao cancelar inscrição', detalhes: err.message });
  }
});

module.exports = router;
