import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { CATEGORIAS, Evento, Inscricao } from '../../models/evento.model';

@Component({
  selector: 'app-participante',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './participante.component.html',
})
export class ParticipanteComponent implements OnInit {
  abaAtiva: 'catalogo' | 'minhas-inscricoes' = 'catalogo';

  // Identificação simples do participante (sem validação/login, conforme atividade)
  participanteNome = localStorage.getItem('participanteNome') || 'João Participante';
  participanteEmail = localStorage.getItem('participanteEmail') || 'joao@email.com';

  // Catálogo e filtros
  categorias = ['Todas', ...CATEGORIAS];
  filtroCategoria = 'Todas';
  filtroBusca = '';
  ordenarPorData: 'asc' | 'desc' = 'asc';

  eventos: Evento[] = [];
  minhasInscricoes: Inscricao[] = [];
  eventoSelecionado: Evento | null = null;

  carregando = false;
  mensagem = '';
  erro = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.carregarEventos();
    this.carregarMinhasInscricoes();
  }

  salvarDadosParticipante(): void {
    localStorage.setItem('participanteNome', this.participanteNome);
    localStorage.setItem('participanteEmail', this.participanteEmail);
    this.carregarMinhasInscricoes();
  }

  carregarEventos(): void {
    this.carregando = true;
    this.erro = '';
    this.api
      .listarEventos({
        categoria: this.filtroCategoria,
        busca: this.filtroBusca,
        ordenar: this.ordenarPorData,
      })
      .subscribe({
        next: (dados) => {
          this.eventos = dados;
          this.carregando = false;
          // Atualiza o modal de detalhes caso esteja aberto
          if (this.eventoSelecionado?._id) {
            const atualizado = dados.find((e) => e._id === this.eventoSelecionado?._id);
            if (atualizado) this.eventoSelecionado = atualizado;
          }
        },
        error: () => {
          this.erro = 'Não foi possível carregar os eventos. Verifique se o back-end está rodando.';
          this.carregando = false;
        },
      });
  }

  carregarMinhasInscricoes(): void {
    if (!this.participanteEmail.trim()) {
      this.minhasInscricoes = [];
      return;
    }
    this.api.listarMinhasInscricoes(this.participanteEmail).subscribe({
      next: (dados) => {
        this.minhasInscricoes = dados;
      },
      error: () => {
        this.erro = 'Erro ao carregar suas inscrições.';
      },
    });
  }

  // Retorna a inscrição do participante atual neste evento, se houver
  obterInscricaoDoEvento(eventoId?: string): Inscricao | undefined {
    if (!eventoId) return undefined;
    return this.minhasInscricoes.find((i) => {
      const id = typeof i.eventoId === 'string' ? i.eventoId : i.eventoId?._id;
      return id === eventoId;
    });
  }

  verDetalhes(evento: Evento): void {
    this.eventoSelecionado = evento;
  }

  fecharDetalhes(): void {
    this.eventoSelecionado = null;
  }

  inscrever(evento: Evento): void {
    this.limparMensagens();
    if (!this.participanteNome.trim() || !this.participanteEmail.trim()) {
      this.erro = 'Preencha seu nome e e-mail na barra superior antes de se inscrever.';
      return;
    }
    if (!evento._id) return;

    this.salvarDadosParticipante();
    this.api.inscrever(evento._id, this.participanteNome, this.participanteEmail).subscribe({
      next: () => {
        this.mensagem = `Inscrição confirmada no evento "${evento.titulo}"!`;
        this.carregarEventos();
        this.carregarMinhasInscricoes();
      },
      error: (err) => {
        this.erro = err?.error?.erro || 'Não foi possível realizar a inscrição.';
      },
    });
  }

  cancelarInscricao(inscricaoId: string): void {
    this.limparMensagens();
    this.api.cancelarInscricao(inscricaoId).subscribe({
      next: () => {
        this.mensagem = 'Inscrição cancelada com sucesso.';
        this.carregarEventos();
        this.carregarMinhasInscricoes();
      },
      error: (err) => {
        this.erro = err?.error?.erro || 'Erro ao cancelar inscrição.';
      },
    });
  }

  getEventoObj(inscricao: Inscricao): Evento | null {
    return typeof inscricao.eventoId === 'string' ? null : inscricao.eventoId;
  }

  labelStatus(status?: string): string {
    if (status === 'futuro') return 'Futuro';
    if (status === 'ocorrendo') return 'Ocorrendo';
    return 'Finalizado';
  }

  limparMensagens(): void {
    this.mensagem = '';
    this.erro = '';
  }
}
