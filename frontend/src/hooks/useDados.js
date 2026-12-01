/**
 * HOOKS DE DADOS
 * --------------
 * Ligam as telas aos repositórios, sem que elas conheçam o localStorage ou a API.
 *  - useDados:       dados locais (lançamentos, reuniões, plantões), com função para recarregar;
 *  - useProfessores: lista de professores ativos (vem do Firebase/API ou do modo demo).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { usuariosRepo } from '../repositories/usuariosRepo.js';

/**
 * Executa `leitor()` (leitura síncrona de um repositório) e guarda o resultado.
 * Retorna [dados, recarregar]: chame `recarregar()` depois de gravar algo para a tela atualizar.
 */
export function useDados(leitor) {
  const [versao, setVersao] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const dados = useMemo(leitor, [versao]);
  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  return [dados, recarregar];
}

/**
 * Carrega os professores ativos (busca assíncrona). Retorna:
 *   lista (array), porId (mapa uid -> professor, útil para mostrar nomes), carregando e erro.
 */
export function useProfessores() {
  const [estado, setEstado] = useState({ lista: [], carregando: true, erro: null });
  useEffect(() => {
    let vivo = true;
    usuariosRepo
      .listarProfessores()
      .then((l) => vivo && setEstado({ lista: l.filter((u) => u.ativo), carregando: false, erro: null }))
      .catch((e) => vivo && setEstado({ lista: [], carregando: false, erro: e.message }));
    return () => {
      vivo = false;
    };
  }, []);
  const porId = useMemo(() => Object.fromEntries(estado.lista.map((p) => [p.uid, p])), [estado.lista]);
  return { ...estado, porId };
}
