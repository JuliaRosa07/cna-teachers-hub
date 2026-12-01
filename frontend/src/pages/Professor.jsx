/**
 * TELAS DO PROFESSOR
 * ------------------
 *  - PainelProfessor: resumo (horas extras do mês, média do semestre) e próximas reuniões;
 *  - FolhaPonto (RF03–RF06, RF15): lançar/editar/excluir/exportar horas extras, mês a mês;
 *  - MediaProfessor (RF16): planilha de média, filtrada por SEMESTRE, com exportação;
 *  - ReunioesProfessor (RF17): reuniões futuras e anteriores visíveis a ele (coletivas + as individuais dele);
 *  - Plantoes (RF10, RF20): consulta de plantões (dados de demonstração) de qualquer professor, com filtros;
 *  - ModalExportar: janela de exportação em PDF/Excel, por mês ou por semestre (também usada pelo RH).
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useDados } from '../hooks/useDados.js';
import { lancamentosRepo } from '../repositories/lancamentosRepo.js';
import { reunioesRepo } from '../repositories/reunioesRepo.js';
import { plantoesRepo } from '../repositories/plantoesRepo.js';
import {
  atualizarLancamento, criarLancamento, extrasDoProfessorNoMes, mediaDoProfessorNoSemestre, somaMinutos, totalExtraDoMes, totalMediaDoSemestre,
} from '../domain/lancamentos.js';
import { reuniaoVisivelPara, MODALIDADES, STATUS_REUNIAO } from '../domain/reunioes.js';
import { formatarHoras, formatarData, hoje, listarSemestres, mesAtual, nomeMes, nomeSemestre, semestreAtual } from '../domain/horas.js';
import { Badge, Cartao, ConfirmarModal, Modal, SeletorMes, SeletorSemestre } from '../components/ui.jsx';
import FormAtividade from '../components/FormAtividade.jsx';
import TabelaLancamentos from '../components/TabelaLancamentos.jsx';
import { exportarFolha, exportarMedia } from '../services/exporters.js';

// Reuniões que este usuário pode ver (RN14), em ordem cronológica.
const minhasReunioes = (usuario) =>
  reunioesRepo.listar().filter((r) => reuniaoVisivelPara(r, usuario)).sort((a, b) => a.data.localeCompare(b.data) || a.horaEntrada.localeCompare(b.horaEntrada));

// Tela inicial: dois cartões de resumo (extras do mês × média do semestre, sempre separados) e atalhos.
export function PainelProfessor() {
  const { usuario } = useAuth();
  const mes = mesAtual();
  const semestre = semestreAtual();
  const [lancamentos] = useDados(() => lancamentosRepo.listar());
  const [reunioes] = useDados(() => minhasReunioes(usuario));
  const proximas = reunioes.filter((r) => r.data >= hoje() && r.status !== 'CANCELADA').slice(0, 3);

  return (
    <>
      <h1>Olá, {usuario.nome}</h1>
      <p className="suave">Resumo do período atual</p>
      <div className="cartoes">
        <Cartao tipo="extra" rotulo={`Horas extras — ${nomeMes(mes)}`} valor={formatarHoras(totalExtraDoMes(lancamentos, usuario.uid, mes))} detalhe="Folha de ponto mensal" />
        <Cartao tipo="media" rotulo={`Planilha de média — ${nomeSemestre(semestre)}`} valor={formatarHoras(totalMediaDoSemestre(lancamentos, usuario.uid, semestre))} detalhe="Contabilizada por semestre" />
      </div>
      <div className="painel">
        <h2>Próximas reuniões</h2>
        {proximas.length === 0 ? <p className="suave">Nenhuma reunião agendada.</p> : proximas.map((r) => <CartaoReuniao key={r.id} r={r} />)}
      </div>
      <div className="linha">
        <Link className="botao primario" to="/professor/folha">Folha de ponto</Link>
        <Link className="botao" to="/professor/media">Planilha de média</Link>
        <Link className="botao" to="/professor/plantoes">Plantões de dúvidas</Link>
      </div>
    </>
  );
}

// Cartão resumido de uma reunião (título, status, data, horário e modalidade).
function CartaoReuniao({ r, onClick }) {
  return (
    <div className="card-item" style={{ marginBottom: 8 }} onClick={onClick}>
      <div className="linha" style={{ justifyContent: 'space-between' }}>
        <strong>{r.titulo}</strong>
        <Badge tipo={r.status}>{STATUS_REUNIAO[r.status]}</Badge>
      </div>
      <div className="suave">{formatarData(r.data)} · {r.horaEntrada}–{r.horaSaida} · {MODALIDADES[r.modalidade]}</div>
    </div>
  );
}

// Folha de ponto MENSAL: só horas extras. Reuniões de pais lançadas aqui vão para a planilha de média (RN08).
export function FolhaPonto() {
  const { usuario } = useAuth();
  const [mes, setMes] = useState(mesAtual());
  const [lancamentos, recarregar] = useDados(() => lancamentosRepo.listar());
  const [form, setForm] = useState(null); // null | 'novo' | lançamento
  const [excluindo, setExcluindo] = useState(null);
  const [exportando, setExportando] = useState(false);
  const [aviso, setAviso] = useState('');

  const doMes = extrasDoProfessorNoMes(lancamentos, usuario.uid, mes);

  // Cria (form === 'novo') ou atualiza o lançamento, grava e recarrega a lista. Se o registro foi para
  // a média (reunião de pais), avisa o professor, pois ele deixa de aparecer nesta folha.
  function salvar(d) {
    const salvo = form === 'novo' ? criarLancamento(d, usuario) : atualizarLancamento(form, d, usuario);
    lancamentosRepo.salvar(salvo);
    setAviso(salvo.controle === 'MEDIA' ? 'Reunião de pais registrada na planilha de média (contabilizada por semestre), e não na folha de ponto.' : '');
    setForm(null);
    recarregar();
  }

  return (
    <>
      <h1>Folha de ponto</h1>
      <p className="suave">Horas extras do mês. Reuniões ficam na <Link to="/professor/media">planilha de média</Link>, que é semestral.</p>
      {aviso && <div className="alerta">{aviso}</div>}
      <div className="barra">
        <SeletorMes mes={mes} onChange={setMes} />
        <div className="linha">
          <button onClick={() => setExportando(true)}>Exportar</button>
          <button className="primario" onClick={() => setForm('novo')}>Adicionar atividade extra</button>
        </div>
      </div>
      <div className="cartoes">
        <Cartao tipo="extra" rotulo="Total de horas extras do mês" valor={formatarHoras(somaMinutos(doMes))} />
      </div>
      <div className="painel">
        <TabelaLancamentos
          lancamentos={doMes}
          usuario={usuario}
          onEditar={setForm}
          onExcluir={setExcluindo}
        />
      </div>
      {form && (
        <FormAtividade
          inicial={form === 'novo' ? null : form}
          onSalvar={salvar}
          onFechar={() => setForm(null)}
        />
      )}
      {excluindo && (
        <ConfirmarModal
          titulo="Excluir atividade"
          mensagem={`Excluir o registro de ${formatarData(excluindo.data)} (${formatarHoras(excluindo.duracaoMinutos)})?`}
          rotuloConfirmar="Excluir"
          perigo
          onFechar={() => setExcluindo(null)}
          onConfirmar={() => { lancamentosRepo.remover(excluindo.id); setExcluindo(null); recarregar(); }}
        />
      )}
      {exportando && (
        <ModalExportar
          periodoInicial={mes}
          onFechar={() => setExportando(false)}
          onExportar={(formato, m) =>
            exportarFolha({ formato, professor: usuario, mes: m, lancamentos: extrasDoProfessorNoMes(lancamentosRepo.listar(), usuario.uid, m) })
          }
        />
      )}
    </>
  );
}

/** Exporta por mês (folha de ponto) ou por semestre (planilha de média). */
export function ModalExportar({ tipo = 'mes', periodoInicial, onExportar, onFechar }) {
  const [periodo, setPeriodo] = useState(periodoInicial);
  const [erro, setErro] = useState('');
  async function gerar(formato) {
    setErro('');
    try {
      await onExportar(formato, periodo);
      onFechar();
    } catch (e) {
      setErro(`Falha ao gerar o arquivo: ${e.message}`);
    }
  }
  return (
    <Modal titulo={tipo === 'mes' ? 'Exportar folha de ponto' : 'Exportar planilha de média'} onFechar={onFechar}>
      {erro && <div className="erro-geral">{erro}</div>}
      {tipo === 'mes' ? (
        <div className="campo"><label>Mês de referência</label><input type="month" value={periodo} onChange={(e) => setPeriodo(e.target.value)} /></div>
      ) : (
        <div className="campo">
          <label>Semestre</label>
          <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
            {listarSemestres().map((s) => <option key={s} value={s}>{nomeSemestre(s)}</option>)}
          </select>
        </div>
      )}
      <div className="modal-acoes">
        <button onClick={onFechar}>Cancelar</button>
        <button onClick={() => gerar('xlsx')} disabled={!periodo}>Excel</button>
        <button className="primario" onClick={() => gerar('pdf')} disabled={!periodo}>PDF</button>
      </div>
    </Modal>
  );
}

// Planilha de média do próprio professor, por SEMESTRE, com totais por tipo de reunião (RN29).
export function MediaProfessor() {
  const { usuario } = useAuth();
  const [semestre, setSemestre] = useState(semestreAtual());
  const [lancamentos, recarregar] = useDados(() => lancamentosRepo.listar());
  const [form, setForm] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
  const [exportando, setExportando] = useState(false);
  const registros = mediaDoProfessorNoSemestre(lancamentos, usuario.uid, semestre);
  const por = (cat) => somaMinutos(registros.filter((l) => l.categoria === cat));

  return (
    <>
      <h1>Planilha de média</h1>
      <p className="suave">Reuniões pedagógicas, reuniões individuais e reuniões de pais. As horas são contabilizadas por semestre e exportadas ao final dele.</p>
      <div className="barra">
        <SeletorSemestre semestre={semestre} onChange={setSemestre} />
        <button onClick={() => setExportando(true)}>Exportar</button>
      </div>
      <div className="cartoes">
        <Cartao tipo="media" rotulo={`Total — ${nomeSemestre(semestre)}`} valor={formatarHoras(somaMinutos(registros))} />
        <Cartao rotulo="Reuniões coletivas" valor={formatarHoras(por('REUNIAO_COLETIVA'))} />
        <Cartao rotulo="Reuniões individuais" valor={formatarHoras(por('REUNIAO_INDIVIDUAL'))} />
        <Cartao rotulo="Reuniões de pais" valor={formatarHoras(por('REUNIAO_PAIS'))} />
      </div>
      <div className="painel">
        <TabelaLancamentos
          lancamentos={registros}
          usuario={usuario}
          onEditar={setForm}
          onExcluir={setExcluindo}
          vazio="Nenhum registro neste semestre."
        />
      </div>
      {excluindo && (
        <ConfirmarModal
          titulo="Excluir registro"
          mensagem={`Excluir o registro de ${formatarData(excluindo.data)} (${formatarHoras(excluindo.duracaoMinutos)})?`}
          rotuloConfirmar="Excluir"
          perigo
          onFechar={() => setExcluindo(null)}
          onConfirmar={() => { lancamentosRepo.remover(excluindo.id); setExcluindo(null); recarregar(); }}
        />
      )}
      {form && (
        <FormAtividade
          inicial={form}
          onFechar={() => setForm(null)}
          onSalvar={(d) => { lancamentosRepo.salvar(atualizarLancamento(form, d, usuario)); setForm(null); recarregar(); }}
        />
      )}
      {exportando && (
        <ModalExportar
          tipo="semestre"
          periodoInicial={semestre}
          onFechar={() => setExportando(false)}
          onExportar={(formato, s) =>
            exportarMedia({ formato, professor: usuario, semestre: s, lancamentos: mediaDoProfessorNoSemestre(lancamentosRepo.listar(), usuario.uid, s) })
          }
        />
      )}
    </>
  );
}

// Abas "Próximas" e "Anteriores"; clicar em uma reunião abre os detalhes (somente leitura).
export function ReunioesProfessor() {
  const { usuario } = useAuth();
  const [reunioes] = useDados(() => minhasReunioes(usuario));
  const [aba, setAba] = useState('proximas');
  const [detalhe, setDetalhe] = useState(null);
  const proximas = reunioes.filter((r) => r.data >= hoje() && r.status !== 'CANCELADA');
  const anteriores = reunioes.filter((r) => !(r.data >= hoje() && r.status !== 'CANCELADA')).reverse();
  const lista = aba === 'proximas' ? proximas : anteriores;

  return (
    <>
      <h1>Reuniões</h1>
      <div className="abas">
        <button className={aba === 'proximas' ? 'ativo' : ''} onClick={() => setAba('proximas')}>Próximas ({proximas.length})</button>
        <button className={aba === 'anteriores' ? 'ativo' : ''} onClick={() => setAba('anteriores')}>Anteriores ({anteriores.length})</button>
      </div>
      {lista.length === 0 ? <p className="suave">Nenhuma reunião.</p> : <div className="lista-cards">{lista.map((r) => <CartaoReuniao key={r.id} r={r} onClick={() => setDetalhe(r)} />)}</div>}
      {detalhe && (
        <Modal titulo={detalhe.titulo} onFechar={() => setDetalhe(null)}>
          <p>{detalhe.descricao || <span className="suave">Sem descrição.</span>}</p>
          <p className="suave">
            {formatarData(detalhe.data)} · {detalhe.horaEntrada}–{detalhe.horaSaida} ({formatarHoras(detalhe.duracaoMinutos)})<br />
            Modalidade: {MODALIDADES[detalhe.modalidade]} · Status: {STATUS_REUNIAO[detalhe.status]}
          </p>
          <div className="modal-acoes"><button onClick={() => setDetalhe(null)}>Fechar</button></div>
        </Modal>
      )}
    </>
  );
}

// Dias da semana usados nos plantões (1 = segunda ... 6 = sábado).
const DIAS = { 1: 'Segunda-feira', 2: 'Terça-feira', 3: 'Quarta-feira', 4: 'Quinta-feira', 5: 'Sexta-feira', 6: 'Sábado' };

// Consulta de plantões de dúvidas (dados de demonstração; sem agendamento nesta versão — RN25).
// Filtros combináveis: professor e dia da semana. Cada atendimento mostra aluno, turma, duração e status.
export function Plantoes() {
  const [plantoes] = useDados(() => plantoesRepo.listarPlantoes());
  const [agendamentos] = useDados(() => plantoesRepo.listarAgendamentos());
  const [prof, setProf] = useState('');
  const [dia, setDia] = useState(0);
  const [aberto, setAberto] = useState(null);

  // Lista de professores sem repetição (cada um pode ter vários plantões) + aplicação dos dois filtros.
  const professores = [...new Map(plantoes.map((p) => [p.professorRef, p.professorNome])).entries()];
  const visiveis = plantoes
    .filter((p) => (!prof || p.professorRef === prof) && (!dia || p.diaSemana === dia))
    .sort((a, b) => a.diaSemana - b.diaSemana || a.horaInicio.localeCompare(b.horaInicio));

  return (
    <>
      <h1>Plantões de dúvidas</h1>
      <p className="alerta">Dados de demonstração. Nesta versão não há agendamento nem alteração de status.</p>
      <div className="painel">
        <div className="grade2">
          <div className="campo">
            <label>Professor</label>
            <select value={prof} onChange={(e) => setProf(e.target.value)}>
              <option value="">Todos os professores</option>
              {professores.map(([ref, nome]) => <option key={ref} value={ref}>{nome}</option>)}
            </select>
          </div>
          <div className="campo">
            <label>Dia da semana</label>
            <div className="linha">
              <button className={`chip pequeno ${dia === 0 ? 'ativo' : ''}`} onClick={() => setDia(0)}>Todos</button>
              {Object.entries(DIAS).map(([n, nome]) => (
                <button key={n} className={`chip pequeno ${dia === +n ? 'ativo' : ''}`} onClick={() => setDia(+n)}>{nome.slice(0, 3)}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {visiveis.length === 0 ? <p className="suave">Nenhum plantão para os filtros selecionados.</p> : (
        <div className="agenda">
          {visiveis.map((p) => (
            <div className="bloco" key={p.id}>
              <strong>{DIAS[p.diaSemana]}</strong> · {p.horaInicio}–{p.horaFim}
              <div className="suave">{p.professorNome}</div>
              {agendamentos.filter((a) => a.plantaoId === p.id).sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)).map((a) => (
                <button key={a.id} className={`atendimento ${a.status}`} onClick={() => setAberto({ ...a, plantao: p })}>
                  <span><span className="nome-aluno">{a.horaInicio} · {a.alunoNome}</span><br /><span className="suave">{a.turma} · {a.duracaoMinutos} min</span></span>
                  <Badge tipo={a.status}>{a.status[0] + a.status.slice(1).toLowerCase()}</Badge>
                </button>
              ))}
              {agendamentos.every((a) => a.plantaoId !== p.id) && <p className="suave">Sem alunos agendados.</p>}
            </div>
          ))}
        </div>
      )}
      {aberto && (
        <Modal titulo="Atendimento" onFechar={() => setAberto(null)}>
          <p>
            <strong>{aberto.alunoNome}</strong> · {aberto.turma}<br />
            Professor: {aberto.plantao.professorNome}<br />
            {DIAS[aberto.plantao.diaSemana]}, {aberto.horaInicio} ({aberto.duracaoMinutos} min)<br />
            Status: <Badge tipo={aberto.status}>{aberto.status[0] + aberto.status.slice(1).toLowerCase()}</Badge>
          </p>
          <p><strong>Dúvida:</strong> {aberto.observacao}</p>
          <div className="modal-acoes"><button onClick={() => setAberto(null)}>Fechar</button></div>
        </Modal>
      )}
    </>
  );
}
