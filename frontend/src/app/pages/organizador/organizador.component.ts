import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { CATEGORIAS, Evento, Inscricao } from '../../models/evento.model';

@Component({
  selector: 'app-organizador',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './organizador.component.html',
})
export class OrganizadorComponent implements OnInit {
  // Identificação simples do organizador (sem validação/login, conforme atividade)
  organizadorNome = localStorage.getItem('organizadorNome') || 'Organizador Padrão';
  apenasMeusEventos = true;

  categorias = CATEGORIAS;
  eventos: Evento[] = [];

  // Formulário de criação/edição
  editandoId: string | null = null;
  form = this.criarFormVazio();

  // Modal de lista de inscritos
  eventoInscritos: Evento | null = null;
  listaInscritos: Inscricao[] = [];
  carregandoInscritos = false;

  carregando = false;
  mensagem = '';
  erro = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.carregarEventos();
  }

  criarFormVazio() {
    return {
      titulo: '',
      descricao: '',
      dataHora: '',
      local: '',
      categoria: 'Tecnologia',
      vagas: 30,
      imagem: '',
    };
  }

  salvarOrganizador(): void {
    localStorage.setItem('organizadorNome', this.organizadorNome);
    this.carregarEventos();
  }

  carregarEventos(): void {
    this.carregando = true;
    this.erro = '';
    const filtroOrganizador = this.apenasMeusEventos ? this.organizadorNome : '';

    this.api.listarEventos({ organizador: filtroOrganizador, ordenar: 'asc' }).subscribe({
      next: (dados) => {
        this.eventos = dados;
        this.carregando = false;
      },
      error: () => {
        this.erro = 'Não foi possível carregar os eventos. Verifique se o back-end está rodando.';
        this.carregando = false;
      },
    });
  }

  salvarEvento(): void {
    this.limparMensagens();

    if (
      !this.form.titulo.trim() ||
      !this.form.descricao.trim() ||
      !this.form.dataHora ||
      !this.form.local.trim() ||
      !this.form.categoria ||
      !this.form.vagas ||
      this.form.vagas < 1
    ) {
      this.erro = 'Preencha todos os campos obrigatórios (vagas deve ser pelo menos 1).';
      return;
    }

    const payload = {
      titulo: this.form.titulo.trim(),
      descricao: this.form.descricao.trim(),
      dataHora: new Date(this.form.dataHora).toISOString(),
      local: this.form.local.trim(),
      categoria: this.form.categoria,
      vagas: Number(this.form.vagas),
      imagem: this.form.imagem.trim(),
      organizador: this.organizadorNome.trim() || 'Organizador Padrão',
    };

    if (this.editandoId) {
      this.api.atualizarEvento(this.editandoId, payload).subscribe({
        next: () => {
          this.mensagem = 'Evento atualizado com sucesso!';
          this.cancelarEdicao();
          this.carregarEventos();
        },
        error: (err) => {
          this.erro = err?.error?.erro || 'Erro ao atualizar evento.';
        },
      });
    } else {
      this.api.criarEvento(payload).subscribe({
        next: () => {
          this.mensagem = 'Evento criado com sucesso!';
          this.form = this.criarFormVazio();
          this.carregarEventos();
        },
        error: (err) => {
          this.erro = err?.error?.erro || 'Erro ao criar evento.';
        },
      });
    }
  }

  iniciarEdicao(evento: Evento): void {
    this.limparMensagens();
    if (!evento._id) return;

    this.editandoId = evento._id;
    this.form = {
      titulo: evento.titulo,
      descricao: evento.descricao,
      dataHora: this.formatarParaDatetimeLocal(evento.dataHora),
      local: evento.local,
      categoria: evento.categoria,
      vagas: evento.vagas,
      imagem: evento.imagem || '',
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicao(): void {
    this.editandoId = null;
    this.form = this.criarFormVazio();
  }

  excluirEvento(evento: Evento): void {
    this.limparMensagens();
    if (!evento._id) return;

    const confirmado = confirm(`Tem certeza que deseja excluir o evento "${evento.titulo}"?`);
    if (!confirmado) return;

    this.api.excluirEvento(evento._id).subscribe({
      next: () => {
        this.mensagem = 'Evento excluído com sucesso!';
        if (this.editandoId === evento._id) {
          this.cancelarEdicao();
        }
        this.carregarEventos();
      },
      error: (err) => {
        this.erro = err?.error?.erro || 'Erro ao excluir evento.';
      },
    });
  }

  verInscritos(evento: Evento): void {
    if (!evento._id) return;
    this.eventoInscritos = evento;
    this.listaInscritos = [];
    this.carregandoInscritos = true;

    this.api.listarInscritosPorEvento(evento._id).subscribe({
      next: (dados) => {
        this.listaInscritos = dados;
        this.carregandoInscritos = false;
      },
      error: () => {
        this.erro = 'Erro ao carregar lista de inscritos.';
        this.carregandoInscritos = false;
      },
    });
  }

  fecharInscritos(): void {
    this.eventoInscritos = null;
    this.listaInscritos = [];
  }

  formatarParaDatetimeLocal(isoDate: string): string {
    const d = new Date(isoDate);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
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
