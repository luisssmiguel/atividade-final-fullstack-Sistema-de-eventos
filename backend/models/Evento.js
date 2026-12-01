const mongoose = require('mongoose');

const eventoSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: [true, 'O título é obrigatório'],
      trim: true,
    },
    descricao: {
      type: String,
      required: [true, 'A descrição é obrigatória'],
      trim: true,
    },
    dataHora: {
      type: Date,
      required: [true, 'A data e hora são obrigatórias'],
    },
    local: {
      type: String,
      required: [true, 'O local (ou Online) é obrigatório'],
      trim: true,
    },
    categoria: {
      type: String,
      required: [true, 'A categoria é obrigatória'],
      trim: true,
    },
    vagas: {
      type: Number,
      required: [true, 'O número de vagas é obrigatório'],
      min: [1, 'O evento deve ter pelo menos 1 vaga'],
    },
    imagem: {
      type: String,
      default: '',
      trim: true,
    },
    organizador: {
      type: String,
      default: 'Organizador Padrão',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Calcula o status do evento com base na data/hora atual
// Considera duração padrão de 2 horas para o status "ocorrendo"
function calcularStatus(dataHora) {
  const agora = Date.now();
  const inicio = new Date(dataHora).getTime();
  const fim = inicio + 2 * 60 * 60 * 1000;

  if (agora < inicio) return 'futuro';
  if (agora >= inicio && agora <= fim) return 'ocorrendo';
  return 'finalizado';
}

const Evento = mongoose.model('Evento', eventoSchema);

module.exports = { Evento, calcularStatus };
