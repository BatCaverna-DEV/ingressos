import QRCode from 'qrcode';
import { Ingresso } from '../model/index.js';

const doisDigitos = (n) => String(n).padStart(2, '0');

// Formata uma data como YYYY-MM-DD usando o fuso local do servidor.
export const formatarDia = (d) =>
  `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;

// Lista os dias (YYYY-MM-DD) entre o início e o fim do evento, inclusive.
export const diasDoEvento = (evento) => {
  const inicio = new Date(evento.inicio);
  const fim = new Date(evento.fim);
  const atual = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  const ultimo = new Date(fim.getFullYear(), fim.getMonth(), fim.getDate());
  const dias = [];
  while (atual <= ultimo) {
    dias.push(formatarDia(atual));
    atual.setDate(atual.getDate() + 1);
  }
  return dias.length ? dias : [formatarDia(inicio)];
};

const gerarCodigo = () =>
  `ING-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

// Emite `evento.quantidade` ingressos para CADA dia do evento.
export const emitirIngressosPorDia = async (evento, { categorias_id, usuarios_id, inscricoes_id }) => {
  const quantidade = evento.quantidade || 1;
  const dias = diasDoEvento(evento);
  const ingressos = [];
  for (const data of dias) {
    for (let i = 0; i < quantidade; i++) {
      const codigo = gerarCodigo();
      const qrcode = await QRCode.toDataURL(codigo);
      ingressos.push(await Ingresso.create({
        codigo, status: 1, qrcode, data,
        categorias_id, eventos_id: evento.id, usuarios_id, inscricoes_id,
      }));
    }
  }
  return { ingressos, quantidade, dias: dias.length };
};
