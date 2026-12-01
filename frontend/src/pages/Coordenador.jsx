/**
 * TELAS DO COORDENADOR
 * --------------------
 *  - PainelCoordenador: contagens, próximas reuniões e mini-calendário;
 *  - ReunioesCoordenador (RF07, RF18): lista/calendário com filtros e criação de reuniões;
 *  - DetalheReuniao (RF08, RF09, RF19): editar, cancelar ou excluir a reunião, registrar presença e
 *    atribuir horas à planilha de média dos presentes, sem duplicidade (RN12).
 * Fluxo de atribuição: "Registrar presença" -> marcar professores -> "Continuar" -> ajustar duração
 * (opcional) -> "Atribuir horas". Reuniões nunca atribuem horas automaticamente (RN16).
 */
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useDados, useProfessores } from '../hooks/useDados.js';
import { lancamentosRepo } from '../repositories/lancamentosRepo.js';
import { reunioesRepo } from '../repositories/reunioesRepo.js';
import {
  atualizarReuniao, avisosDeFrequencia, criarReuniao, gerarLancamentosDaReuniao, separarAtribuiveis, MODALIDADES, STATUS_REUNIAO,
} from '../domain/reunioes.js';
import { formatarData, formatarHoras, hoje, mesAtual } from '../domain/horas.js';
import { Badge, Cartao, ConfirmarModal, Modal } from '../components/ui.jsx';
import Calendario from '../components/Calendario.jsx';
import FormReuniao from '../components/FormReuniao.jsx';

// Todas as reuniões em ordem cronológica (data e horário de entrada).
const ordenadas = () =>
  reunioesRepo.listar().sort((a, b) => a.data.localeCompare(b.data) || a.horaEntrada.localeCompare(b.horaEntrada));

// Cartão de uma reunião na lista: título, status, data, horário, modalidade e (se individual) o professor.
function CardReuniao({ r, nomes, onClick }) {
  return (
    <div className="card-item" onClick={onClick}>
      <div className="linha" style={{ justifyContent: 'space-between' }}>
        <strong>{r.titulo}</strong>
        <Badge tipo={r.status}>{STATUS_REUNIAO[r.status]}</Badge>
      </div>
      <div className="suave">
        {formatarData(r.data)} · {r.horaEntrada}–{r.horaSaida} · {MODALIDADES[r.modalidade]}
        {r.modalidade === 'INDIVIDUAL' && nomes?.[r.professorDestinatarioId] ? ` · ${nomes[r.professorDestinatarioId].nome}` : ''}
      </div>
    </div>
  );
}

// "Pendentes de realização" = reuniões com status Agendada.
export function PainelCoordenador() {
  const [reunioes] = useDados(ordenadas);
  const [mes, setMes] = useState(mesAtual());
  const navegar = useNavigate();
  const { lista } = useProfessores();
  const nomes = Object.fromEntries(lista.map((p) => [p.uid, p]));
  const proximas = reunioes.filter((r) => r.data >= hoje() && r.status === 'AGENDADA').slice(0, 4);
  const pendentes = reunioes.filter((r) => r.status === 'AGENDADA').length;

  return (
    <>
      <h1>Painel do coordenador</h1>
      <div className="cartoes">
        <Cartao rotulo="Reuniões cadastradas" valor={reunioes.length} />
        <Cartao rotulo="Pendentes de realização" valor={pendentes} detalhe="Status Agendada" />
        <Cartao rotulo="Professores ativos" valor={lista.length} />
      </div>
      <div className="painel">
        <h2>Próximas reuniões</h2>
        {proximas.length === 0 ? <p className="suave">Nenhuma reunião agendada.</p> : (
          <div className="lista-cards">{proximas.map((r) => <CardReuniao key={r.id} r={r} nomes={nomes} onClick={() => navegar(`/coordenador/reunioes/${r.id}`)} />)}</div>
        )}
      </div>
      <Calendario mes={mes} onMes={setMes} reunioes={reunioes} onSelecionar={(r) => navegar(`/coordenador/reunioes/${r.id}`)} />
      <Link className="botao primario" to="/coordenador/reunioes">Gerenciar reuniões</Link>
    </>
  );
}

// Lista (cartões) ou calendário de reuniões, com filtros de modalidade e status e botão "Criar reunião".
export function ReunioesCoordenador() {
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const [reunioes, recarregar] = useDados(ordenadas);
  const { lista: professores } = useProfessores();
  const nomes = Object.fromEntries(professores.map((p) => [p.uid, p]));
  const [visao, setVisao] = useState('lista');
  const [mes, setMes] = useState(mesAtual());
  const [modalidade, setModalidade] = useState('');
  const [status, setStatus] = useState('');
  const [criando, setCriando] = useState(false);
  const [avisos, setAvisos] = useState([]);

  const filtradas = reunioes.filter((r) => (!modalidade || r.modalidade === modalidade) && (!status || r.status === status));

  // Cria a reunião, grava, e mostra avisos (não bloqueantes) se passar da frequência habitual (RN17).
  function salvar(d) {
    const nova = criarReuniao(d, usuario);
    reunioesRepo.salvar(nova);
    setCriando(false);
    setAvisos(avisosDeFrequencia(nova, reunioesRepo.listar()));
    recarregar();
  }

  return (
    <>
      <h1>Reuniões</h1>
      {avisos.map((a) => <div key={a} className="alerta">{a}</div>)}
      <div className="barra">
        <div className="linha">
          <button className={`chip ${visao === 'lista' ? 'ativo' : ''}`} onClick={() => setVisao('lista')}>Lista</button>
          <button className={`chip ${visao === 'calendario' ? 'ativo' : ''}`} onClick={() => setVisao('calendario')}>Calendário</button>
          <select value={modalidade} onChange={(e) => setModalidade(e.target.value)} style={{ width: 'auto' }}>
            <option value="">Todas as modalidades</option>
            <option value="COLETIVA">Coletiva</option>
            <option value="INDIVIDUAL">Individual</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: 'auto' }}>
            <option value="">Todos os status</option>
            {Object.entries(STATUS_REUNIAO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <button className="primario" onClick={() => setCriando(true)}>Criar reunião</button>
      </div>
      {visao === 'calendario' ? (
        <Calendario mes={mes} onMes={setMes} reunioes={filtradas} onSelecionar={(r) => navegar(`/coordenador/reunioes/${r.id}`)} />
      ) : filtradas.length === 0 ? (
        <p className="suave">Nenhuma reunião encontrada.</p>
      ) : (
        <div className="lista-cards">{filtradas.map((r) => <CardReuniao key={r.id} r={r} nomes={nomes} onClick={() => navegar(`/coordenador/reunioes/${r.id}`)} />)}</div>
      )}
      {criando && <FormReuniao professores={professores} onSalvar={salvar} onFechar={() => setCriando(false)} />}
    </>
  );
}

// Página de uma reunião. Mostra dados, quem já recebeu horas e as ações (editar, cancelar, excluir, presença).
export function DetalheReuniao() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const { lista: professores, porId, carregando } = useProfessores();
  const [reuniao, recarregarReuniao] = useDados(() => reunioesRepo.obter(id));
  const [lancamentos, recarregarLanc] = useDados(() => lancamentosRepo.listar());
  const [editando, setEditando] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const navegar = useNavigate();
  const [presenca, setPresenca] = useState(false);
  const [selecionados, setSelecionados] = useState([]);
  const [confirmando, setConfirmando] = useState(false);
  const [duracao, setDuracao] = useState(0);
  const [removendo, setRemovendo] = useState(null);
  const [mensagem, setMensagem] = useState('');

  if (!reuniao) return <><h1>Reunião não encontrada</h1><Link to="/coordenador/reunioes">Voltar</Link></>;

  const atribuidos = lancamentos.filter((l) => l.reuniaoId === reuniao.id);
  const idsAtribuidos = new Set(atribuidos.map((l) => l.professorId));
  const individual = reuniao.modalidade === 'INDIVIDUAL';
  const candidatos = individual ? professores.filter((p) => p.uid === reuniao.professorDestinatarioId) : professores;
  const cancelada = reuniao.status === 'CANCELADA';
  const recarregar = () => { recarregarReuniao(); recarregarLanc(); };

  // Abre a lista de presença. Em reunião individual, o único professor já vem selecionado.
  function abrirPresenca() {
    setSelecionados(individual ? [reuniao.professorDestinatarioId] : []);
    setPresenca(true);
    setMensagem('');
  }

  // Passa para a confirmação, sugerindo como duração a calculada pelos horários da reunião.
  function continuar() {
    setDuracao(reuniao.duracaoMinutos);
    setConfirmando(true);
  }

  // Confirma a atribuição: cria os lançamentos de média só para quem ainda não os tem (RN12) e marca
  // a reunião como Realizada. Informa quantos foram atribuídos e quantos já possuíam.
  function atribuir() {
    // Releitura do estado persistido no momento da confirmação (RN12), evitando duplicidade por tela desatualizada.
    const { novos, jaAtribuidos } = separarAtribuiveis(reuniao, lancamentosRepo.listar(), selecionados);
    const criados = lancamentosRepo.adicionarDeReuniao(gerarLancamentosDaReuniao(reuniao, novos, duracao, usuario));
    if (criados.length > 0 || reuniao.status === 'AGENDADA') reunioesRepo.salvar({ ...reuniao, status: 'REALIZADA', atualizadoEm: new Date().toISOString() });
    setMensagem(`Horas atribuídas a ${criados.length} professor(es)${jaAtribuidos.length ? `; ${jaAtribuidos.length} já possuíam as horas desta reunião.` : '.'}`);
    setConfirmando(false);
    setPresenca(false);
    recarregar();
  }

  // Desfaz a atribuição de um professor (ex.: marcado por engano) — apaga só o lançamento dele.
  function remover(l) {
    lancamentosRepo.remover(l.id);
    setRemovendo(null);
    recarregar();
  }

  const duracaoValida = Number.isInteger(duracao) && duracao > 0 && duracao <= 24 * 60;

  return (
    <>
      <Link to="/coordenador/reunioes">← Reuniões</Link>
      <div className="barra">
        <div>
          <h1>{reuniao.titulo}</h1>
          <div className="suave">
            {formatarData(reuniao.data)} · {reuniao.horaEntrada}–{reuniao.horaSaida} ({formatarHoras(reuniao.duracaoMinutos)}) · {MODALIDADES[reuniao.modalidade]}
            {individual && porId[reuniao.professorDestinatarioId] ? ` · ${porId[reuniao.professorDestinatarioId].nome}` : ''}
          </div>
        </div>
        <Badge tipo={reuniao.status}>{STATUS_REUNIAO[reuniao.status]}</Badge>
      </div>
      {reuniao.descricao && <p>{reuniao.descricao}</p>}
      {mensagem && <div className="ok-geral">{mensagem}</div>}

      <div className="linha">
        {!cancelada && <button className="primario" onClick={abrirPresenca} disabled={carregando}>Registrar presença</button>}
        {!cancelada && <button onClick={() => setEditando(true)}>Editar reunião</button>}
        {reuniao.status === 'AGENDADA' && <button className="perigo" onClick={() => setCancelando(true)}>Cancelar reunião</button>}
        <button className="perigo" onClick={() => setExcluindo(true)}>Excluir reunião</button>
      </div>

      <div className="painel">
        <h2>Professores com horas atribuídas</h2>
        {atribuidos.length === 0 ? <p className="suave">Nenhuma atribuição ainda.</p> : (
          <table>
            <thead><tr><th>Professor</th><th>Horas</th><th /></tr></thead>
            <tbody>
              {atribuidos.map((l) => (
                <tr key={l.id}>
                  <td>{porId[l.professorId]?.nome || l.professorId}</td>
                  <td>{formatarHoras(l.duracaoMinutos)}</td>
                  <td><button className="pequeno perigo" onClick={() => setRemovendo(l)}>Remover</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editando && (
        <FormReuniao inicial={reuniao} professores={professores} onFechar={() => setEditando(false)}
          travarParticipantes={atribuidos.length > 0}
          aviso={atribuidos.length > 0 ? 'Já há horas atribuídas a esta reunião. Alterações de horário, data ou mês de referência não mudam as horas já lançadas; para corrigi-las, remova a atribuição e atribua novamente. Modalidade e professor ficam bloqueados.' : undefined}
          onSalvar={(d) => { reunioesRepo.salvar(atualizarReuniao(reuniao, d)); setEditando(false); recarregar(); }} />
      )}
      {cancelando && (
        <ConfirmarModal titulo="Cancelar reunião" mensagem="A reunião cancelada não permitirá atribuição de horas." rotuloConfirmar="Cancelar reunião" perigo
          onFechar={() => setCancelando(false)}
          onConfirmar={() => { reunioesRepo.salvar({ ...reuniao, status: 'CANCELADA', atualizadoEm: new Date().toISOString() }); setCancelando(false); recarregar(); }} />
      )}
      {excluindo && (
        <ConfirmarModal titulo="Excluir reunião" perigo rotuloConfirmar="Excluir"
          mensagem={
            atribuidos.length > 0
              ? `Excluir "${reuniao.titulo}" definitivamente? As horas já atribuídas a ${atribuidos.length} professor(es) também serão removidas da planilha de média. Esta ação não pode ser desfeita.`
              : `Excluir "${reuniao.titulo}" definitivamente? Esta ação não pode ser desfeita.`
          }
          onFechar={() => setExcluindo(false)}
          onConfirmar={() => { lancamentosRepo.removerDeReuniao(reuniao.id); reunioesRepo.remover(reuniao.id); navegar('/coordenador/reunioes'); }} />
      )}
      {removendo && (
        <ConfirmarModal titulo="Remover atribuição" perigo rotuloConfirmar="Remover"
          mensagem={`Remover as horas de ${porId[removendo.professorId]?.nome || 'professor'} desta reunião da planilha de média?`}
          onFechar={() => setRemovendo(null)} onConfirmar={() => remover(removendo)} />
      )}

      {presenca && !confirmando && (
        <Modal titulo="Registrar presença" onFechar={() => setPresenca(false)}>
          {candidatos.length === 0 ? <p className="suave">Nenhum professor disponível.</p> : (
            <>
              {!individual && (
                <div className="linha" style={{ marginBottom: 8 }}>
                  <button className="pequeno" onClick={() => setSelecionados(candidatos.filter((p) => !idsAtribuidos.has(p.uid)).map((p) => p.uid))}>Selecionar todos</button>
                  <button className="pequeno" onClick={() => setSelecionados([])}>Limpar</button>
                </div>
              )}
              {candidatos.map((p) => {
                const ja = idsAtribuidos.has(p.uid);
                return (
                  <label key={p.uid} style={{ fontWeight: 400, padding: '6px 0' }}>
                    <input
                      type="checkbox"
                      disabled={ja || individual}
                      checked={ja || selecionados.includes(p.uid)}
                      onChange={(e) => setSelecionados(e.target.checked ? [...selecionados, p.uid] : selecionados.filter((x) => x !== p.uid))}
                    />{' '}
                    {p.nome} {ja && <Badge>Horas já atribuídas</Badge>}
                  </label>
                );
              })}
            </>
          )}
          <div className="modal-acoes">
            <button onClick={() => setPresenca(false)}>Cancelar</button>
            <button className="primario" onClick={continuar} disabled={selecionados.filter((s) => !idsAtribuidos.has(s)).length === 0}>Continuar</button>
          </div>
        </Modal>
      )}

      {confirmando && (
        <Modal titulo="Confirmar atribuição de horas" onFechar={() => setConfirmando(false)}>
          <p><strong>Professores:</strong> {selecionados.filter((s) => !idsAtribuidos.has(s)).map((s) => porId[s]?.nome).join(', ')}</p>
          <p className="suave">Início {reuniao.horaEntrada} · Término {reuniao.horaSaida} · Duração calculada {formatarHoras(reuniao.duracaoMinutos)}</p>
          <div className="campo">
            <label>Duração a atribuir (minutos)</label>
            <input type="number" min="1" max="1440" value={duracao} onChange={(e) => setDuracao(Number(e.target.value))} />
            <div className="suave">= {duracaoValida ? formatarHoras(duracao) : 'valor inválido'}</div>
          </div>
          <div className="modal-acoes">
            <button onClick={() => setConfirmando(false)}>Voltar</button>
            <button className="primario" onClick={atribuir} disabled={!duracaoValida}>Atribuir horas</button>
          </div>
        </Modal>
      )}
    </>
  );
}
