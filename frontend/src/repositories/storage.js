/**
 * ARMAZENAMENTO LOCAL (localStorage)
 * ----------------------------------
 * Camada mais baixa de persistência: lê/grava JSON no localStorage do navegador.
 * Todos os repositórios passam por aqui, então é o ÚNICO lugar a trocar se um dia
 * os dados forem para um banco de dados.
 * LIMITAÇÃO: os dados ficam apenas neste navegador/dispositivo e podem ser lidos ou
 * alterados por quem usa o navegador (não é um banco compartilhado nem seguro).
 */
const PREFIXO = 'cth:v1:'; // prefixo das chaves; "v1" permite migrar a estrutura no futuro
export const SCHEMA_VERSION = 1;

/** Lê e converte o JSON de uma chave. Devolve `padrao` se não existir ou se houver erro. */
export function ler(chave, padrao) {
  try {
    const bruto = localStorage.getItem(PREFIXO + chave);
    return bruto === null ? padrao : JSON.parse(bruto);
  } catch {
    return padrao;
  }
}

/** Grava um valor (convertido em JSON). Retorna false se o navegador recusar (ex.: sem espaço/modo privado). */
export function gravar(chave, valor) {
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
    return true;
  } catch (e) {
    console.error('Falha ao gravar no localStorage', e);
    return false;
  }
}

/** Apaga uma chave. */
export function remover(chave) {
  try {
    localStorage.removeItem(PREFIXO + chave);
  } catch {
    /* ignora */
  }
}
