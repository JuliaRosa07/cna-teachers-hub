/**
 * FORMULÁRIO DE REUNIÃO (RF07, RF19)
 * ----------------------------------
 * Janela do coordenador para criar ou editar uma reunião coletiva ou individual.
 *  - Reunião individual exige escolher o professor destinatário;
 *  - a duração é calculada pelos horários;
 *  - o mês de referência acompanha a data até o coordenador alterá-lo manualmente;
 *  - `travarParticipantes` bloqueia modalidade/professor quando já há horas atribuídas.
 * Valida e entrega os dados para `onSalvar`; não grava nada por conta própria.
 */
import { useState } from 'react';
import { calcularDuracaoMinutos, formatarHoras, hoje, mesDe } from '../domain/horas.js';
import { validarReuniao } from '../domain/reunioes.js';
import { Campo, Modal } from './ui.jsx';

export default function FormReuniao({ inicial, professores, travarParticipantes = false, aviso, onSalvar, onFechar }) {
  const [d, setD] = useState(
    inicial || { modalidade: 'COLETIVA', titulo: '', descricao: '', data: hoje(), horaEntrada: '', horaSaida: '', mesReferencia: mesDe(hoje()), professorDestinatarioId: '' },
  );
  const [mesManual, setMesManual] = useState(Boolean(inicial));
  const [erros, setErros] = useState({});
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const duracao = calcularDuracaoMinutos(d.horaEntrada, d.horaSaida);

  // P07 (recomendação): mês de referência acompanha a data, até o coordenador alterá-lo.
  const mudarData = (e) => setD({ ...d, data: e.target.value, mesReferencia: mesManual || !e.target.value ? d.mesReferencia : mesDe(e.target.value) });

  function salvar(e) {
    e.preventDefault();
    const er = validarReuniao(d);
    setErros(er);
    if (Object.keys(er).length === 0) onSalvar(d);
  }

  return (
    <Modal titulo={inicial ? 'Editar reunião' : 'Criar reunião'} onFechar={onFechar}>
      <form onSubmit={salvar} noValidate>
        {aviso && <div className="alerta">{aviso}</div>}
        <Campo rotulo="Modalidade">
          <select value={d.modalidade} onChange={set('modalidade')} disabled={travarParticipantes}>
            <option value="COLETIVA">Reunião pedagógica coletiva</option>
            <option value="INDIVIDUAL">Reunião individual</option>
          </select>
        </Campo>
        {d.modalidade === 'INDIVIDUAL' && (
          <Campo rotulo="Professor" erro={erros.professorDestinatarioId}>
            <select value={d.professorDestinatarioId || ''} onChange={set('professorDestinatarioId')} disabled={travarParticipantes}>
              <option value="">Selecione…</option>
              {professores.map((p) => <option key={p.uid} value={p.uid}>{p.nome}</option>)}
            </select>
          </Campo>
        )}
        <Campo rotulo="Título" erro={erros.titulo}><input value={d.titulo} onChange={set('titulo')} /></Campo>
        <Campo rotulo="Descrição"><textarea rows={2} value={d.descricao} onChange={set('descricao')} /></Campo>
        <div className="grade2">
          <Campo rotulo="Data" erro={erros.data}><input type="date" value={d.data} onChange={mudarData} /></Campo>
          <Campo rotulo="Mês de referência" erro={erros.mesReferencia}>
            <input type="month" value={d.mesReferencia} onChange={(e) => { setMesManual(true); set('mesReferencia')(e); }} />
          </Campo>
          <Campo rotulo="Horário de entrada"><input type="time" value={d.horaEntrada} onChange={set('horaEntrada')} /></Campo>
          <Campo rotulo="Horário de saída" erro={erros.horaSaida}><input type="time" value={d.horaSaida} onChange={set('horaSaida')} /></Campo>
        </div>
        <Campo rotulo="Duração (calculada)"><input readOnly value={duracao ? formatarHoras(duracao) : '—'} /></Campo>
        <div className="modal-acoes">
          <button type="button" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="primario">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
