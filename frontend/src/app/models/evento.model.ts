export interface Evento {
  _id?: string;
  titulo: string;
  descricao: string;
  dataHora: string;
  local: string;
  categoria: string;
  vagas: number;
  imagem?: string;
  organizador: string;
  status?: 'futuro' | 'ocorrendo' | 'finalizado';
  inscritosCount?: number;
  vagasDisponiveis?: number;
}

export interface Inscricao {
  _id: string;
  eventoId: Evento | string;
  participanteNome: string;
  participanteEmail: string;
  dataInscricao: string;
}

export const CATEGORIAS = [
  'Tecnologia',
  'Música',
  'Esportes',
  'Educação',
  'Negócios',
  'Cultura',
  'Outros',
];
