/**
 * CALENDÁRIO MENSAL DE REUNIÕES
 * -----------------------------
 * Grade de 7 colunas (dom–sáb) para o mês `mes` ('AAAA-MM'). Cada reunião não cancelada vira
 * um botão dentro do dia; clicar chama `onSelecionar(reuniao)`. Reuniões coletivas aparecem em
 * vermelho e individuais em azul. `onMes` é chamado ao trocar de mês pelas setas.
 */
import { SeletorMes } from './ui.jsx';

const CAB = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function Calendario({ mes, onMes, reunioes, onSelecionar }) {
  // Descobre em que dia da semana o mês começa e quantos dias ele tem, para montar a grade.
  const [a, m] = mes.split('-').map(Number);
  const primeiro = new Date(a, m - 1, 1).getDay();
  const diasNoMes = new Date(a, m, 0).getDate();
  // Células vazias antes do dia 1 + dias do mês + vazias no fim, para completar semanas inteiras.
  const celulas =[...Array(primeiro).fill(null), ...Array.from({ length: diasNoMes }, (_, i) => i + 1)];
  while (celulas.length % 7) celulas.push(null);
  const iso = (d) => `${mes}-${String(d).padStart(2, '0')}`;

  return (
    <div className="painel">
      <div className="barra"><SeletorMes mes={mes} onChange={onMes} /></div>
      <div className="calendario">
        {CAB.map((c) => <div key={c} className="cab">{c}</div>)}
        {celulas.map((d, i) => (
          <div key={i} className={`dia ${d ? '' : 'fora'}`}>
            {d}
            {d && reunioes.filter((r) => r.data === iso(d) && r.status !== 'CANCELADA').map((r) => (
              <button key={r.id} className={`evento ${r.modalidade}`} onClick={() => onSelecionar(r)} title={r.titulo}>
                {r.horaEntrada} {r.titulo}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
