/**
 * TELAS DO RH/CONTABILIDADE
 * -------------------------
 *  - PainelRH: indicadores gerais (extras do mês e média do semestre);
 *  - RelatorioGeral (RF22, RF27): horas extras MENSAIS de todos os professores, com exportação;
 *  - FolhaIndividual (RF23, RF24, RF26): folha de ponto mensal de um professor, com edição de registros;
 *  - PlanilhaMedia (RF25): média SEMESTRAL — visão de todos ou detalhe de um professor, com exportação.
 * Horas extras (mensal) e média (semestral) ficam sempre em telas e totais separados (RN05/RN29).
 */
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useDados, useProfessores } from '../hooks/useDados.js';
import { lancamentosRepo } from '../repositories/lancamentosRepo.js';
import {
  atualizarLancamento, extrasDoProfessorNoMes, mediaDoProfessorNoSemestre, somaMinutos, totalExtraDoMes, totalMediaDoSemestre,
} from '../domain/lancamentos.js';
import { formatarHoras, mesAtual, nomeMes, nomeSemestre, semestreAtual } from '../domain/horas.js';
import { Cartao, SeletorMes, SeletorSemestre } from '../components/ui.jsx';
import FormAtividade from '../components/FormAtividade.jsx';
import TabelaLancamentos from '../components/TabelaLancamentos.jsx';
import { ModalExportar } from './Professor.jsx';
import { exportarFolha, exportarGeral, exportarMedia, exportarMediaGeral } from '../services/exporters.js';

// Para o mês escolhido, monta uma linha por professor ativo: { uid, nome, extraMin } ordenada por nome.
function useLinhasDoMes(mes) {
  const { lista, carregando, erro } = useProfessores();
  const [lancamentos] = useDados(() => lancamentosRepo.listar());
  const linhas = lista
    .map((p) => ({ uid: p.uid, nome: p.nome, extraMin: totalExtraDoMes(lancamentos, p.uid, mes) }))
    .sort((a, b) => a.nome.localeCompare(b.nome));
  return { linhas, carregando, erro };
}

// Tela inicial do RH: nº de professores, extras do mês (todos) e média do semestre (todos), com atalhos.
export function PainelRH() {
  const mes = mesAtual();
  const semestre = semestreAtual();
  const { linhas, erro } = useLinhasDoMes(mes);
  const [lancamentos] = useDados(() => lancamentosRepo.listar());
  const mediaTotal = linhas.reduce((s, l) => s + totalMediaDoSemestre(lancamentos, l.uid, semestre), 0);
  return (
    <>
      <h1>Painel do RH</h1>
      <p className="suave">Visão geral do período atual</p>
      {erro && <div className="erro-geral">{erro}</div>}
      <div className="cartoes">
        <Cartao rotulo="Professores cadastrados" valor={linhas.length} />
        <Cartao tipo="extra" rotulo={`Horas extras — ${nomeMes(mes)}`} valor={formatarHoras(linhas.reduce((s, l) => s + l.extraMin, 0))} detalhe="Todos os professores" />
        <Cartao tipo="media" rotulo={`Média — ${nomeSemestre(semestre)}`} valor={formatarHoras(mediaTotal)} detalhe="Todos os professores" />
      </div>
      <div className="linha">
        <Link className="botao primario" to="/rh/relatorio-geral">Relatório geral</Link>
        <Link className="botao" to="/rh/folhas">Folhas individuais</Link>
        <Link className="botao" to="/rh/media">Planilha de média</Link>
      </div>
    </>
  );
}

// Tabela "Professor | Horas extras mensais" com navegação por mês, total e link para os detalhes de cada um.
export function RelatorioGeral() {
  const [mes, setMes] = useState(mesAtual());
  const { linhas, carregando, erro } = useLinhasDoMes(mes);
  const [msg, setMsg] = useState('');

  // Gera o PDF/Excel do relatório; se falhar, mostra o erro na tela em vez de quebrar a página.
  async function exportar(formato) {
    setMsg('');
    try {
      await exportarGeral({ formato, mes, linhas });
    } catch (e) {
      setMsg(`Falha ao gerar o arquivo: ${e.message}`);
    }
  }

  return (
    <>
      <h1>Relatório geral</h1>
      <p className="suave">Horas extras mensais de todos os professores. A planilha de média é semestral e fica em <Link to="/rh/media">Planilha de média</Link>.</p>
      {erro && <div className="erro-geral">{erro}</div>}
      {msg && <div className="erro-geral">{msg}</div>}
      <div className="barra">
        <SeletorMes mes={mes} onChange={setMes} />
        <div className="linha">
          <button onClick={() => exportar('xlsx')} disabled={!linhas.length}>Exportar Excel</button>
          <button className="primario" onClick={() => exportar('pdf')} disabled={!linhas.length}>Exportar PDF</button>
        </div>
      </div>
      <div className="painel tabela-wrap">
        {carregando ? <p>Carregando…</p> : (
          <table>
            <thead><tr><th>Professor</th><th>Horas extras mensais</th><th /></tr></thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.uid}>
                  <td>{l.nome}</td>
                  <td>{formatarHoras(l.extraMin)}</td>
                  <td><Link to={`/rh/folhas/${l.uid}?mes=${mes}`}>Ver detalhes</Link></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td>Total</td><td>{formatarHoras(linhas.reduce((s, l) => s + l.extraMin, 0))}</td><td /></tr>
            </tfoot>
          </table>
        )}
      </div>
    </>
  );
}

// Escolhe um professor e um mês (o mês fica na URL: ?mes=AAAA-MM) e lista só as horas extras.
// O RH pode editar qualquer registro (RN19); a exclusão é reservada ao professor (P10).
export function FolhaIndividual() {
  const { usuario } = useAuth();
  const { professorId } = useParams();
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const mes = params.get('mes') || mesAtual();
  const { lista, porId } = useProfessores();
  const [lancamentos, recarregar] = useDados(() => lancamentosRepo.listar());
  const [editando, setEditando] = useState(null);
  const [exportando, setExportando] = useState(false);

  const professor = professorId ? porId[professorId] : null;
  const doMes = professorId ? extrasDoProfessorNoMes(lancamentos, professorId, mes) : [];

  return (
    <>
      <h1>Folhas individuais</h1>
      <div className="barra">
        <div className="linha">
          <select style={{ width: 'auto', minWidth: 240 }} value={professorId || ''} onChange={(e) => navegar(`/rh/folhas/${e.target.value}?mes=${mes}`)}>
            <option value="">Selecione o professor…</option>
            {lista.map((p) => <option key={p.uid} value={p.uid}>{p.nome}</option>)}
          </select>
          <SeletorMes mes={mes} onChange={(m) => setParams({ mes: m })} />
        </div>
        {professor && <button onClick={() => setExportando(true)}>Exportar</button>}
      </div>
      {!professor ? <p className="suave">Selecione um professor para ver a folha de ponto.</p> : (
        <>
          <div className="cartoes">
            <Cartao tipo="extra" rotulo="Total de horas extras mensais" valor={formatarHoras(somaMinutos(doMes))} />
          </div>
          <div className="painel">
            <h2>Folha de ponto — {nomeMes(mes)}</h2>
            <TabelaLancamentos lancamentos={doMes} usuario={usuario} onEditar={setEditando} />
          </div>
          <Link to={`/rh/media/${professor.uid}`}>Ver planilha de média (semestral) de {professor.nome}</Link>
        </>
      )}
      {editando && (
        <FormAtividade
          inicial={editando}
          onFechar={() => setEditando(null)}
          onSalvar={(d) => { lancamentosRepo.salvar(atualizarLancamento(editando, d, usuario)); setEditando(null); recarregar(); }}
        />
      )}
      {exportando && (
        <ModalExportar
          periodoInicial={mes}
          onFechar={() => setExportando(false)}
          onExportar={(formato, m) => exportarFolha({ formato, professor, mes: m, lancamentos: extrasDoProfessorNoMes(lancamentosRepo.listar(), professor.uid, m) })}
        />
      )}
    </>
  );
}

/** Planilha de média (semestral): visão de todos, ou detalhe de um professor quando há :professorId. */
export function PlanilhaMedia() {
  const { usuario } = useAuth();
  const { professorId } = useParams();
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const semestre = params.get('semestre') || semestreAtual();
  const { lista, porId, carregando } = useProfessores();
  const [lancamentos, recarregar] = useDados(() => lancamentosRepo.listar());
  const [editando, setEditando] = useState(null);
  const [exportando, setExportando] = useState(false);
  const [msg, setMsg] = useState('');

  // Minutos de um professor em uma categoria de média no semestre; monta uma linha por professor
  // com as três colunas (coletivas, individuais, de pais).
  const soma = (pid, cat) => somaMinutos(mediaDoProfessorNoSemestre(lancamentos, pid, semestre).filter((l) => l.categoria === cat));
  const linhas = lista.map((p) => ({
    uid: p.uid, nome: p.nome, col: soma(p.uid, 'REUNIAO_COLETIVA'), ind: soma(p.uid, 'REUNIAO_INDIVIDUAL'), pais: soma(p.uid, 'REUNIAO_PAIS'),
  }));
  const professor = professorId ? porId[professorId] : null;
  const registros = professor ? mediaDoProfessorNoSemestre(lancamentos, professor.uid, semestre) : [];

  // Exporta a média semestral de todos os professores (PDF/Excel).
  async function exportarTodos(formato) {
    setMsg('');
    try {
      await exportarMediaGeral({ formato, semestre, linhas });
    } catch (e) {
      setMsg(`Falha ao gerar o arquivo: ${e.message}`);
    }
  }

  return (
    <>
      <h1>Planilha de média</h1>
      <p className="suave">Horas de reuniões contabilizadas por semestre, separadas das horas extras mensais.</p>
      {msg && <div className="erro-geral">{msg}</div>}
      <div className="barra">
        <div className="linha">
          <select style={{ width: 'auto', minWidth: 240 }} value={professorId || ''} onChange={(e) => navegar(e.target.value ? `/rh/media/${e.target.value}?semestre=${semestre}` : `/rh/media?semestre=${semestre}`)}>
            <option value="">Todos os professores</option>
            {lista.map((p) => <option key={p.uid} value={p.uid}>{p.nome}</option>)}
          </select>
          <SeletorSemestre semestre={semestre} onChange={(s) => setParams({ semestre: s })} />
        </div>
        {professor ? (
          <button onClick={() => setExportando(true)}>Exportar</button>
        ) : (
          <div className="linha">
            <button onClick={() => exportarTodos('xlsx')} disabled={!linhas.length}>Exportar Excel</button>
            <button className="primario" onClick={() => exportarTodos('pdf')} disabled={!linhas.length}>Exportar PDF</button>
          </div>
        )}
      </div>

      {professor ? (
        <>
          <div className="cartoes">
            <Cartao tipo="media" rotulo={`${professor.nome} — ${nomeSemestre(semestre)}`} valor={formatarHoras(somaMinutos(registros))} />
          </div>
          <div className="painel">
            <TabelaLancamentos lancamentos={registros} usuario={usuario} onEditar={setEditando} vazio="Nenhum registro neste semestre." />
          </div>
        </>
      ) : (
        <div className="painel tabela-wrap">
          {carregando ? <p>Carregando…</p> : (
            <table>
              <thead><tr><th>Professor</th><th>Reuniões coletivas</th><th>Reuniões individuais</th><th>Reuniões de pais</th><th>Total da média</th></tr></thead>
              <tbody>
                {linhas.map((l) => (
                  <tr key={l.uid}>
                    <td><Link to={`/rh/media/${l.uid}?semestre=${semestre}`}>{l.nome}</Link></td>
                    <td>{formatarHoras(l.col)}</td><td>{formatarHoras(l.ind)}</td><td>{formatarHoras(l.pais)}</td>
                    <td><strong>{formatarHoras(l.col + l.ind + l.pais)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {editando && (
        <FormAtividade
          inicial={editando}
          categoriaTravada={editando.origem === 'REUNIAO'}
          onFechar={() => setEditando(null)}
          onSalvar={(d) => { lancamentosRepo.salvar(atualizarLancamento(editando, d, usuario)); setEditando(null); recarregar(); }}
        />
      )}
      {exportando && professor && (
        <ModalExportar
          tipo="semestre"
          periodoInicial={semestre}
          onFechar={() => setExportando(false)}
          onExportar={(formato, s) => exportarMedia({ formato, professor, semestre: s, lancamentos: mediaDoProfessorNoSemestre(lancamentosRepo.listar(), professor.uid, s) })}
        />
      )}
    </>
  );
}
