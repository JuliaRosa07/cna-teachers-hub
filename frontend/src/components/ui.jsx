/**
 * COMPONENTES DE INTERFACE REUTILIZÁVEIS
 * --------------------------------------
 * Pecinhas usadas em várias telas: Marca (logo), SeletorSemestre e SeletorMes (setas ◀ ▶),
 * Modal e ConfirmarModal (janelas), Campo (rótulo + erro de um input), Cartao (indicador) e Badge (etiqueta).
 * Mantê-los aqui deixa o visual consistente e evita repetir código nas páginas.
 */
import { useEffect, useState } from 'react';
import { deslocarMes, deslocarSemestre, nomeMes, nomeSemestre } from '../domain/horas.js';

/**

 * Marca do sistema: exibe o logo `public/logo-cna.png`. Se a imagem não carregar
 * (arquivo ausente), cai para uma marca em texto.
 */
export function Marca() {
  const [imagemOk, setImagemOk] = useState(true);
  if (imagemOk) {
    return (
      <span className="marca" aria-label="CNA Teachers Hub">
        <img src="/logo-cna.png" alt="CNA Teachers Hub" onError={() => setImagemOk(false)} />
      </span>
    );
  }
  return (
    <span className="marca" aria-label="CNA Teachers Hub">
      <span className="texto">CNA</span>
      <span className="selo">Hub</span>
    </span>
  );
}

// Navegação por semestre com setas (usado na planilha de média). `onChange` recebe 'AAAA-S1'/'AAAA-S2'.
export function SeletorSemestre({ semestre, onChange }) {
  return (
    <div className="seletor-mes">
      <button onClick={() => onChange(deslocarSemestre(semestre, -1))} aria-label="Semestre anterior">◀</button>
      <strong>{nomeSemestre(semestre)}</strong>
      <button onClick={() => onChange(deslocarSemestre(semestre, 1))} aria-label="Próximo semestre">▶</button>
    </div>
  );
}

// Janela sobreposta. Fecha ao apertar Esc ou clicar no fundo escuro.
export function Modal({ titulo, onFechar, children }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onFechar]);
  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo}>
        <h2>{titulo}</h2>
        {children}
      </div>
    </div>
  );
}

// Pergunta de confirmação para ações destrutivas (excluir, desativar...). `perigo` deixa o botão vermelho.
export function ConfirmarModal({ titulo, mensagem, rotuloConfirmar = 'Confirmar', perigo, onConfirmar, onFechar }) {
  return (
    <Modal titulo={titulo} onFechar={onFechar}>
      <p>{mensagem}</p>
      <div className="modal-acoes">
        <button onClick={onFechar}>Cancelar</button>
        <button className={perigo ? 'perigo' : 'primario'} onClick={onConfirmar}>{rotuloConfirmar}</button>
      </div>
    </Modal>
  );
}

// Navegação por mês com setas (folha de ponto e relatórios). `onChange` recebe 'AAAA-MM'.
export function SeletorMes({ mes, onChange }) {
  return (
    <div className="seletor-mes">
      <button onClick={() => onChange(deslocarMes(mes, -1))} aria-label="Mês anterior">◀</button>
      <strong>{nomeMes(mes)}</strong>
      <button onClick={() => onChange(deslocarMes(mes, 1))} aria-label="Próximo mês">▶</button>
    </div>
  );
}

// Agrupa um rótulo, o input (children) e a mensagem de erro de validação, quando houver.
export function Campo({ rotulo, erro, children }) {
  return (
    <div className="campo">
      <label>{rotulo}</label>
      {children}
      {erro && <div className="erro">{erro}</div>}
    </div>
  );
}

// Cartão de indicador (ex.: "Total de horas extras"). `tipo` 'extra' (vermelho) ou 'media' (azul) colore o cartão.
export function Cartao({ rotulo, valor, tipo = '', detalhe }) {
  return (
    <div className={`cartao ${tipo}`}>
      <div className="rotulo">{rotulo}</div>
      <div className="valor">{valor}</div>
      {detalhe && <div className="suave">{detalhe}</div>}
    </div>
  );
}

// Etiqueta arredondada; a cor vem do `tipo` (ex.: CONFIRMADO, PENDENTE, CANCELADA...) no CSS.
export const Badge =({ tipo, children }) => <span className={`badge ${tipo || ''}`}>{children}</span>;
