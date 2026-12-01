/**
 * FORMULÁRIO DE ATIVIDADE EXTRA (RF03, RF04, RF24)
 * ------------------------------------------------
 * Janela usada para criar ou editar um lançamento de horas.
 *  - Mostra só as categorias que o professor pode lançar (RN07);
 *  - exibe o campo "Especifique" quando a categoria é "Outros" (RN09);
 *  - calcula e mostra a duração automaticamente (RN01); o usuário não a digita;
 *  - avisa quando a categoria vai para a planilha de média (RN08).
 * Não grava nada: valida e entrega os dados para `onSalvar`, que decide o que fazer.
 */
import { useState } from 'react';
import { CATEGORIAS, CATEGORIAS_DO_PROFESSOR } from '../domain/categorias.js';
import { calcularDuracaoMinutos, formatarHoras, hoje } from '../domain/horas.js';
import { validarAtividade } from '../domain/lancamentos.js';
import { Campo, Modal } from './ui.jsx';

// Valores iniciais de um formulário novo (data de hoje pré-preenchida).
const VAZIO = { categoria: '', especificacao: '', data: hoje(), horaEntrada: '', horaSaida: '', observacao: '' };

/**
 * Props: inicial (lançamento a editar, ou nada para criar), categoriaTravada (true quando o RH edita
 * um lançamento gerado por reunião: a categoria não pode mudar), onSalvar(dados), onFechar().
 */
export default function FormAtividade({ inicial, categoriaTravada = false, onSalvar, onFechar }) {
  const [d, setD] = useState(inicial ? { ...VAZIO, ...inicial, especificacao: inicial.especificacao || '', observacao: inicial.observacao || '' } : VAZIO);
  const [erros, setErros] = useState({});
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const cat = CATEGORIAS[d.categoria];
  const duracao = calcularDuracaoMinutos(d.horaEntrada, d.horaSaida);

  // Ao enviar: valida; se houver erros, mostra-os nos campos; senão entrega os dados ao chamador.
  function salvar(e) {
    e.preventDefault();
    const er = validarAtividade(d, { categoriaTravada });
    setErros(er);
    if (Object.keys(er).length === 0) onSalvar(d);
  }

  return (
    <Modal titulo={inicial ? 'Editar atividade' : 'Adicionar atividade extra'} onFechar={onFechar}>
      <form onSubmit={salvar} noValidate>
        <Campo rotulo="Categoria" erro={erros.categoria}>
          {categoriaTravada ? (
            <input value={cat?.rotulo || ''} disabled />
          ) : (
            <select value={d.categoria} onChange={set('categoria')}>
              <option value="">Selecione…</option>
              {CATEGORIAS_DO_PROFESSOR.map((c) => <option key={c.codigo} value={c.codigo}>{c.rotulo}</option>)}
            </select>
          )}
        </Campo>
        {cat?.exigeEspecificacao && (
          <Campo rotulo="Especifique a atividade" erro={erros.especificacao}>
            <input value={d.especificacao} onChange={set('especificacao')} />
          </Campo>
        )}
        {cat?.controle === 'MEDIA' && <div className="alerta">Estas horas serão lançadas na <strong>planilha de média</strong> (contabilizada por semestre), e não na folha de ponto mensal.</div>}
        <Campo rotulo="Data" erro={erros.data}>
          <input type="date" value={d.data} onChange={set('data')} />
        </Campo>
        <div className="grade2">
          <Campo rotulo="Horário de entrada" erro={erros.horaEntrada}>
            <input type="time" value={d.horaEntrada} onChange={set('horaEntrada')} />
          </Campo>
          <Campo rotulo="Horário de saída" erro={erros.horaSaida}>
            <input type="time" value={d.horaSaida} onChange={set('horaSaida')} />
          </Campo>
        </div>
        <Campo rotulo="Duração total (calculada)">
          <input value={duracao ? formatarHoras(duracao) : '—'} readOnly />
        </Campo>
        <Campo rotulo="Observação">
          <textarea rows={2} value={d.observacao} onChange={set('observacao')} />
        </Campo>
        <div className="modal-acoes">
          <button type="button" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="primario">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
