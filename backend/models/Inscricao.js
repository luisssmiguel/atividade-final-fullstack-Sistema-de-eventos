const mongoose = require('mongoose');

const inscricaoSchema = new mongoose.Schema(
  {
    eventoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evento',
      required: [true, 'O evento é obrigatório'],
    },
    participanteNome: {
      type: String,
      required: [true, 'O nome do participante é obrigatório'],
      trim: true,
    },
    participanteEmail: {
      type: String,
      required: [true, 'O e-mail do participante é obrigatório'],
      trim: true,
      lowercase: true,
    },
    dataInscricao: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Impede que o mesmo e-mail se inscreva duas vezes no mesmo evento
inscricaoSchema.index({ eventoId: 1, participanteEmail: 1 }, { unique: true });

const Inscricao = mongoose.model('Inscricao', inscricaoSchema);

module.exports = Inscricao;
