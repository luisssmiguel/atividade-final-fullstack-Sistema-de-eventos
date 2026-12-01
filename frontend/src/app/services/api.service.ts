import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Evento, Inscricao } from '../models/evento.model';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // --- EVENTOS ---

  listarEventos(filtros?: {
    categoria?: string;
    busca?: string;
    ordenar?: 'asc' | 'desc';
    organizador?: string;
  }): Observable<Evento[]> {
    let params = new HttpParams();
    if (filtros?.categoria && filtros.categoria !== 'Todas') {
      params = params.set('categoria', filtros.categoria);
    }
    if (filtros?.busca?.trim()) {
      params = params.set('busca', filtros.busca.trim());
    }
    if (filtros?.ordenar) {
      params = params.set('ordenar', filtros.ordenar);
    }
    if (filtros?.organizador?.trim()) {
      params = params.set('organizador', filtros.organizador.trim());
    }
    return this.http.get<Evento[]>(`${this.apiUrl}/eventos`, { params });
  }

  buscarEvento(id: string): Observable<Evento> {
    return this.http.get<Evento>(`${this.apiUrl}/eventos/${id}`);
  }

  criarEvento(evento: Omit<Evento, '_id'>): Observable<Evento> {
    return this.http.post<Evento>(`${this.apiUrl}/eventos`, evento);
  }

  atualizarEvento(id: string, evento: Partial<Evento>): Observable<Evento> {
    return this.http.put<Evento>(`${this.apiUrl}/eventos/${id}`, evento);
  }

  excluirEvento(id: string): Observable<{ mensagem: string }> {
    return this.http.delete<{ mensagem: string }>(`${this.apiUrl}/eventos/${id}`);
  }

  listarInscritosPorEvento(eventoId: string): Observable<Inscricao[]> {
    return this.http.get<Inscricao[]>(`${this.apiUrl}/eventos/${eventoId}/inscritos`);
  }

  // --- INSCRIÇÕES ---

  listarMinhasInscricoes(email: string): Observable<Inscricao[]> {
    const params = new HttpParams().set('email', email.trim().toLowerCase());
    return this.http.get<Inscricao[]>(`${this.apiUrl}/inscricoes`, { params });
  }

  inscrever(
    eventoId: string,
    participanteNome: string,
    participanteEmail: string
  ): Observable<Inscricao> {
    return this.http.post<Inscricao>(`${this.apiUrl}/inscricoes`, {
      eventoId,
      participanteNome,
      participanteEmail,
    });
  }

  cancelarInscricao(inscricaoId: string): Observable<{ mensagem: string }> {
    return this.http.delete<{ mensagem: string }>(`${this.apiUrl}/inscricoes/${inscricaoId}`);
  }
}
