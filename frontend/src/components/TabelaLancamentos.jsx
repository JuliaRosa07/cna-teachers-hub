/**
 * TABELA DE LANÇAMENTOS
 * ---------------------
 * Lista lançamentos (data, categoria, horários, horas, observação) com total no rodapé.
 * Os botões Editar/Excluir só aparecem quando o usuário tem permissão (domain/permissoes.js),
 * e só se `onEditar`/`onExcluir` forem informados. Lançamentos criados por reunião recebem a
 * etiqueta "Lançado pelo coordenador"; os alterados pelo RH mostram quando foram alterados (RN19).
 */
import { rotuloCategoria } from '../domain/categorias.js';
import { formatarData, formatarHoras } from '../domain/horas.js';
import { podeEditarLancamento, podeExcluirLancamento } from '../domain/permissoes.js';
import { Badge } from './ui.jsx';

export default function TabelaLancamentos({ lancamentos, usuario, onEditar, onExcluir, vazio = 'Nenhum registro neste mês.' }) {
  const total = lancamentos.reduce((s, l) => s + l.duracaoMinutos, 0);
  if (lancamentos.length === 0) return <p className="suave">{vazio}</p>;
  return (
    <div className="tabela-wrap">
      <table>
        <thead>
          <tr>
            <th>Data</th><th>Categoria</th><th>Entrada</th><th>Saída</th><th>Horas</th><th>Observação</th><th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {lancamentos.map((l) => (
            <tr key={l.id}>
              <td>{formatarData(l.data)}</td>
              <td>
                {rotuloCategoria(l.categoria)}
                {l.especificacao ? ` — ${l.especificacao}` : ''}
                {l.origem === 'REUNIAO' && <> <Badge>Lançado pelo coordenador</Badge></>}
              </td>
              <td>{l.horaEntrada}</td>
              <td>{l.horaSaida}</td>
              <td>{formatarHoras(l.duracaoMinutos)}</td>
              <td className="quebra">
                {l.observacao}
                {l.atualizadoPorPerfil === 'rh' && <div className="suave">Alterado pelo RH em {new Date(l.atualizadoEm).toLocaleString('pt-BR')}</div>}
              </td>
              <td className="acoes">
                {podeEditarLancamento(usuario, l) && onEditar && <button className="pequeno" onClick={() => onEditar(l)}>Editar</button>}
                {podeExcluirLancamento(usuario, l) && onExcluir && <button className="pequeno perigo" onClick={() => onExcluir(l)}>Excluir</button>}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan={4}>Total</td><td colSpan={3}>{formatarHoras(total)}</td></tr>
        </tfoot>
      </table>
    </div>
  );
}
