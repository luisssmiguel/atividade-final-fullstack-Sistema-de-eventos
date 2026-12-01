const express = require('express');
const router = express.Router();
const { Evento, calcularStatus } = require('../models/Evento');
const Inscricao = require('../models/Inscricao');

// Função auxiliar para enriquecer um evento com status e contagem de inscritos
async function enriquecerEvento(eventoDoc) {
  const evento = eventoDoc.toObject ? eventoDoc.toObject() : eventoDoc;
  const inscritosCount = await Inscricao.countDocuments({ eventoId: evento._id });
  const status = calcularStatus(evento.dataHora);
  return {
    ...evento,
    status,
    inscritosCount,
    vagasDisponiveis: Math.max(0, evento.vagas - inscritosCount),
  };
}

// GET /api/eventos - Listar eventos (com filtro por categoria, busca por texto, ordenação por data e filtro por organizador)
router.get('/', async (req, res) => {
  try {
    const { categoria, busca, ordenar, organizador } = req.query;
    const filtro = {};

    if (categoria && categoria !== 'Todas') {
      filtro.categoria = categoria;
    }

    if (organizador && organizador.trim() !== '') {
      filtro.organizador = { $regex: organizador.trim(), $options: 'i' };
    }

    if (busca && busca.trim() !== '') {
      const regex = new RegExp(busca.trim(), 'i');
      filtro.$or = [{ titulo: regex }, { descricao: regex }, { local: regex }];
    }

    const direcao = ordenar === 'desc' ? -1 : 1;
    const eventos = await Evento.find(filtro).sort({ dataHora: direcao });

    const eventosEnriquecidos = await Promise.all(eventos.map(enriquecerEvento));
    res.json(eventosEnriquecidos);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar eventos', detalhes: err.message });
  }
});

// GET /api/eventos/:id - Ver detalhes de um evento
router.get('/:id', async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) {
      return res.status(404).json({ erro: 'Evento não encontrado' });
    }
    const eventoEnriquecido = await enriquecerEvento(evento);
    res.json(eventoEnriquecido);
  } catch (err) {
    res.status(400).json({ erro: 'ID de evento inválido', detalhes: err.message });
  }
});

// POST /api/eventos - Criar evento (Organizador)
router.post('/', async (req, res) => {
  try {
    const { titulo, descricao, dataHora, local, categoria, vagas, imagem, organizador } = req.body;

    const novoEvento = await Evento.create({
      titulo,
      descricao,
      dataHora,
      local,
      categoria,
      vagas: Number(vagas),
      imagem: imagem || '',
      organizador: organizador && organizador.trim() ? organizador.trim() : 'Organizador Padrão',
    });

    const eventoEnriquecido = await enriquecerEvento(novoEvento);
    res.status(201).json(eventoEnriquecido);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao criar evento', detalhes: err.message });
  }
});

// PUT /api/eventos/:id - Editar evento (somente se ainda não ocorreu)
router.put('/:id', async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) {
      return res.status(404).json({ erro: 'Evento não encontrado' });
    }

    if (calcularStatus(evento.dataHora) !== 'futuro') {
      return res.status(400).json({
        erro: 'Não é possível editar um evento que já começou ou foi finalizado.',
      });
    }

    const inscritosCount = await Inscricao.countDocuments({ eventoId: evento._id });
    if (req.body.vagas !== undefined && Number(req.body.vagas) < inscritosCount) {
      return res.status(400).json({
        erro: `O número de vagas não pode ser menor que o total de inscritos atuais (${inscritosCount}).`,
      });
    }

    const { titulo, descricao, dataHora, local, categoria, vagas, imagem, organizador } = req.body;
    evento.titulo = titulo ?? evento.titulo;
    evento.descricao = descricao ?? evento.descricao;
    evento.dataHora = dataHora ?? evento.dataHora;
    evento.local = local ?? evento.local;
    evento.categoria = categoria ?? evento.categoria;
    evento.vagas = vagas !== undefined ? Number(vagas) : evento.vagas;
    evento.imagem = imagem !== undefined ? imagem : evento.imagem;
    if (organizador && organizador.trim()) {
      evento.organizador = organizador.trim();
    }

    await evento.save();
    const eventoEnriquecido = await enriquecerEvento(evento);
    res.json(eventoEnriquecido);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao atualizar evento', detalhes: err.message });
  }
});

// DELETE /api/eventos/:id - Excluir evento (somente se ainda não ocorreu)
router.delete('/:id', async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) {
      return res.status(404).json({ erro: 'Evento não encontrado' });
    }

    if (calcularStatus(evento.dataHora) !== 'futuro') {
      return res.status(400).json({
        erro: 'Não é possível excluir um evento que já começou ou foi finalizado.',
      });
    }

    await Inscricao.deleteMany({ eventoId: evento._id });
    await Evento.findByIdAndDelete(req.params.id);

    res.json({ mensagem: 'Evento excluído com sucesso' });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao excluir evento', detalhes: err.message });
  }
});

// GET /api/eventos/:id/inscritos - Lista de inscritos por evento (Organizador)
router.get('/:id/inscritos', async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) {
      return res.status(404).json({ erro: 'Evento não encontrado' });
    }

    const inscritos = await Inscricao.find({ eventoId: evento._id }).sort({ dataInscricao: -1 });
    res.json(inscritos);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao buscar inscritos', detalhes: err.message });
  }
});

module.exports = router;
