/*
===================================================================================
CONTROLADOR PRINCIPAL DO MINI-LEDGER (main.js)
===================================================================================

Este arquivo atua como o "Cérebro" (Controlador) da nossa aplicação. 
Ele utiliza a arquitetura de Módulos (ESM - ECMAScript Modules) para manter o código 
organizado, importando regras de negócio e funções de comunicação de outros arquivos.

Responsabilidades principais:
1. Conectar a interface visual (HTML/DOM) com a lógica de dados.
2. Gerenciar o "Estado" da aplicação (a lista de transações em memória).
3. Persistir dados no disco do navegador (localStorage) usando JSON.
4. Renderizar dinamicamente a tabela e o painel de estatísticas avançadas.
5. Lidar com a assincronicidade (Promises, async/await) ao salvar ou excluir dados.
===================================================================================
*/

// Importa a classe Transacao (nosso modelo de dados) do arquivo models.js
import { Transacao } from './models.js';

// Importa as funções que simulam o backend e buscam dados reais (API do Dólar)
import { buscarCotacaoDolar, simularSalvamentoNaAPI, simularExclusaoNaAPI } from './api.js';

/* ================================================================================
   1. MAPEAMENTO DO DOM (Document Object Model)
   Aqui nós criamos "pontes" entre o JavaScript e os elementos visuais do HTML.
   Usamos 'const' porque a referência a esses elementos na memória nunca mudará.
   ================================================================================ */

const formTransacao = document.getElementById('form-transacao'); // Captura o formulário de entrada
const tabelaTransacoes = document.getElementById('tabela-transacoes'); // Captura o corpo (<tbody>) onde as linhas entrarão
const elementoSaldo = document.querySelector('.saldo-destaque'); // querySelector busca pela classe CSS (o '.'), útil para estilização
const elementoSaldoDolar = document.getElementById('saldo-dolar'); // Elemento onde exibiremos a conversão
const botaoSubmit = formTransacao.querySelector('button'); // Captura o botão ESPECÍFICO que está dentro do formulário

// Variável global de estado (usamos 'let' pois esse valor mudará após a chamada da API)
let valorDolarAtual = null;

/* ================================================================================
   2. GERENCIAMENTO DE ESTADO E PERSISTÊNCIA (localStorage & JSON)
   Sistemas web perdem os dados ao atualizar a página (F5). Para evitar isso,
   salvamos os dados no HD do usuário em formato de texto (JSON).
   ================================================================================ */

// Tenta buscar a string (texto) salva no navegador com a chave 'minhasTransacoes'
const transacoesSalvas = localStorage.getItem('minhasTransacoes');

/*
  Abaixo usamos o Operador Ternário (condição ? verdadeiro : falso).
  Se houver dados salvos (transacoesSalvas for 'true'):
    1. JSON.parse() converte o texto de volta para um Array de Objetos genéricos.
    2. .map() percorre cada objeto genérico e o reconstrói usando a palavra 'new Transacao(...)'.
       ISSO É VITAL: Se não fizermos isso, perderemos os métodos da classe (como formatar moeda).
  Se não houver dados (for 'null' ou 'false'):
    Retornamos um Array vazio [].
*/
let transacoes = transacoesSalvas 
    ? JSON.parse(transacoesSalvas).map(
        t => new Transacao(t.data, t.descricao, t.tipo, t.valor, t.id)
      )
    : [];

/* ================================================================================
   3. FUNÇÕES AUXILIARES (Lógica de Negócio)
   ================================================================================ */

/*
  obterSaldoAtual():
  Utiliza o método funcional avançado '.reduce()'.
  Ele pega o nosso Array de transações e "reduz" tudo a um único valor numérico (o saldo).
  - 'acumulador': É o valor que vai sendo somado a cada passada do loop.
  - 'transacao': É o item atual sendo lido.
  - '0': É o valor inicial do nosso acumulador.
*/
const obterSaldoAtual = () => {
    return transacoes.reduce((acumulador, transacao) => {
        // Se for crédito, soma ao acumulador. Se for débito, subtrai.
        return transacao.tipo === 'credito'
            ? acumulador + transacao.valor
            : acumulador - transacao.valor;
    }, 0); 
};

/*
  obterDataDeHoje():
  Cria um novo objeto Date com o dia de hoje, converte para o formato internacional ISO 
  (ex: "2026-03-16T12:00:00.000Z"), divide o texto na letra 'T' e pega a primeira parte,
  que é a data exata ("2026-03-16") aceita pelo input type="date" do HTML.
*/
const obterDataDeHoje = () => new Date().toISOString().split('T')[0];

/* ================================================================================
   4. RENDERIZAÇÃO DA INTERFACE VISUAL (O Core do Frontend)
   Toda vez que uma transação é adicionada ou excluída, nós chamamos esta função
   para "redesenhar" a tela com os dados mais recentes.
   ================================================================================ */

const atualizarInterface = () => {

    // 1. Limpa todo o HTML que estava dentro da tabela (evita duplicação de dados)
    tabelaTransacoes.innerHTML = '';

    // 2. Calcula o saldo atual usando nossa função auxiliar
    let saldoTotal = obterSaldoAtual();

    /*
      3. Renderizando as linhas da tabela:
      O loop 'for...of' é excelente para percorrer Arrays. Para cada item da lista,
      criamos um elemento <tr> (Table Row - linha da tabela) na memória do JS.
    */
    for (const transacao of transacoes) {

        const novaLinha = document.createElement('tr');

        // Usamos Template Strings (crases ` `) para injetar variáveis do JS direto no texto do HTML
        novaLinha.innerHTML = `
            <td>${transacao.data}</td>
            <td>${transacao.descricao}</td>
            <td>${transacao.tipo === 'credito' ? 'Crédito' : 'Débito'}</td> 
            
            <td>${transacao.tipo === 'debito' ? '-' : ''}${transacao.obterValorFormatado()}</td>
            
            <td>
                <button 
                    style="background-color: var(--cor-alerta); padding: 8px;"
                    onclick="removerTransacao(${transacao.id})">
                    Excluir
                </button>
            </td>
        `;

        // Pega a linha que estava só na memória e anexa de fato ao HTML visível da página
        tabelaTransacoes.appendChild(novaLinha);
    }

    // 4. Atualiza o texto do saldo na tela, forçando 2 casas decimais (toFixed)
    elementoSaldo.innerText = `R$ ${saldoTotal.toFixed(2)}`;

    // 5. Modifica a cor do saldo dinamicamente manipulando o CSS via JavaScript
    elementoSaldo.style.color =
        saldoTotal >= 0 ? 'var(--cor-sucesso)' : 'var(--cor-alerta)';

    // 6. Se a API do Dólar já tiver respondido e preenchido nossa variável, mostramos a conversão
    if (valorDolarAtual) {
        const saldoEmDolar = saldoTotal / valorDolarAtual;
        elementoSaldoDolar.innerText = `(≈ US$ ${saldoEmDolar.toFixed(2)})`;
    }

    /* ============================================================================
       PAINEL DE ESTATÍSTICAS (Coleções Avançadas: SET e MAP)
       Este bloco demonstra inteligência de dados. Em vez de apenas exibir listas,
       ele agrupa, consolida e filtra as informações.
       ============================================================================ */

    const painelEstatisticas = document.getElementById('painel-estatisticas');

    // Cria um novo Array contendo APENAS as transações que têm o tipo 'debito'
    const debitos = transacoes.filter(t => t.tipo === 'debito');

    // Prevenção de quebra de layout: se não houver débitos, exibe mensagem padrão
    if (debitos.length === 0) {
        painelEstatisticas.innerHTML = '<p>Nenhum gasto registrado ainda.</p>';
    } else {

        /*
          SET: É uma coleção que SÓ aceita valores únicos.
          Se tentarmos adicionar "Luz", "Água", e "Luz" de novo, o Set ignorará a segunda "Luz".
          Isso é perfeito para saber quantas categorias diferentes de gastos nós temos.
        */
        const categoriasUnicas = new Set();

        /*
          MAP: É um dicionário avançado de Chave -> Valor.
          Ele permite associar o nome da categoria com a SOMA total de dinheiro gasta nela.
          Ex: "Supermercado" -> 450.00
        */
        const gastosPorCategoria = new Map();

        // Para cada transação de débito isolada...
        for (const debito of debitos) {

            // Adiciona a descrição no Set de categorias únicas
            categoriasUnicas.add(debito.descricao);

            // Verifica se o Map já possui um registro com esse nome de categoria
            if (gastosPorCategoria.has(debito.descricao)) {
                // Se sim, pegamos o valor que estava acumulado lá e SOMAMOS com o valor do débito atual
                gastosPorCategoria.set(
                    debito.descricao,
                    gastosPorCategoria.get(debito.descricao) + debito.valor
                );
            } else {
                // Se for a primeira vez que vemos essa categoria, apenas criamos o registro inicial no Map
                gastosPorCategoria.set(
                    debito.descricao,
                    debito.valor
                );
            }
        }

        // Montamos o HTML do painel. 'categoriasUnicas.size' nos diz a quantidade exata de itens únicos
        let htmlStats = `<p>Você realizou gastos em <strong>${categoriasUnicas.size}</strong> categoria(s):</p><ul>`;

        // O 'for...of' também serve para desconstruir e percorrer as Chaves e Valores de um Map!
        for (const [categoria, total] of gastosPorCategoria) {
            htmlStats += `<li><strong>${categoria}:</strong> R$ ${total.toFixed(2)}</li>`;
        }

        // Injeta o código final renderizando as estatísticas na tela
        painelEstatisticas.innerHTML = htmlStats + '</ul>';
    }
};

/* ================================================================================
   5. AÇÕES DE INTERATIVIDADE (Deletar e Adicionar)
   Ambas as funções são 'async' (assíncronas) porque simulam chamadas de rede que
   levam um certo tempo para acontecer.
   ================================================================================ */

/*
  window.removerTransacao:
  Anexamos a função ao objeto global 'window' para que o HTML consiga enxergá-la no
  evento "onclick". Em módulos fechados, as variáveis são protegidas e não vazam para o HTML.
*/
window.removerTransacao = async (id) => {

    try {
        // Pausa a execução (await) esperando a função da API responder (simulação de delay/erro)
        await simularExclusaoNaAPI();

        /*
          Se a API não der erro, o código continua aqui.
          O método '.filter()' recria o nosso Array principal de transações, incluindo
          TODAS as transações, EXCETO aquela que possui o ID que acabamos de pedir para excluir.
        */
        transacoes = transacoes.filter(
            (transacao) => transacao.id !== id
        );

        // Atualiza a memória permanente do navegador com a nova lista (agora menor)
        localStorage.setItem(
            'minhasTransacoes',
            JSON.stringify(transacoes)
        );

        // Chama a função para redesenhar a tela inteira sem o item apagado
        atualizarInterface();

    } catch (erro) {
        // Se a API simulada lançar um erro (reject), o código pula direto para este bloco
        console.error(`Ocorreu um erro: ${erro.message}`);
    }
};

/*
  adicionarTransacao:
  Função ativada quando o usuário clica em "Adicionar Transação" no formulário.
*/
const adicionarTransacao = async (evento) => {

    // PREVINE O COMPORTAMENTO PADRÃO do formulário, que seria recarregar a página inteira
    evento.preventDefault();

    // Captura o que o usuário digitou no momento exato do clique
    const dataInput = document.getElementById('data').value;
    const descricaoInput = document.getElementById('descricao').value;
    const tipoInput = document.getElementById('tipo').value;
    const valorInput = document.getElementById('valor').value;

    // Validação extra: Se qualquer campo estiver vazio, interrompe a execução imediatamente ('return' seco)
    if (!dataInput || !descricaoInput || !tipoInput || !valorInput) return;

    /*
      Feedback visual e prevenção de bugs:
      Mudamos o texto e desabilitamos o botão para que o usuário não clique 10 vezes seguidas 
      enquanto a internet carrega, o que duplicaria a transação.
    */
    botaoSubmit.innerText = 'Salvando...';
    botaoSubmit.disabled = true;

    // Pausa a função esperando o backend processar (simulação)
    await simularSalvamentoNaAPI();

    /*
      Cria uma NOVA INSTÂNCIA do nosso modelo de dados.
      Isso garante que o objeto 'novaTransacao' terá todos os métodos e propriedades corretas.
    */
    const novaTransacao = new Transacao(
        dataInput,
        descricaoInput,
        tipoInput,
        valorInput
    );

    // Empurra a nova transação para o final da nossa lista em memória
    transacoes.push(novaTransacao);

    // Converte a lista inteira para String (JSON) e salva no disco do navegador
    localStorage.setItem(
        'minhasTransacoes',
        JSON.stringify(transacoes)
    );

    // Redesenha a tela para a nova transação aparecer
    atualizarInterface();
    
    // Limpa todos os campos do formulário para o usuário não precisar apagar na mão
    formTransacao.reset();

    // Restaura o botão ao estado normal e o rehabilita para futuros cliques
    botaoSubmit.innerText = 'Adicionar Transação';
    botaoSubmit.disabled = false;
};

// "Ouvinte de Eventos": Fica monitorando o formulário. Quando ouvir um evento de 'submit' (envio), dispara a nossa função.
formTransacao.addEventListener('submit', adicionarTransacao);

/* ================================================================================
   6. INICIALIZAÇÃO DA APLICAÇÃO (Ciclo de Vida)
   Esta é a primeira coisa que de fato "roda" quando a página termina de ser lida.
   ================================================================================ */

const inicializarApp = async () => {

    // 1º Passo: Renderiza a tela rapidamente com os dados salvos no localStorage (se existirem)
    atualizarInterface();

    // 2º Passo: Vai até a internet (AwesomeAPI) buscar o valor real do dólar agora
    valorDolarAtual = await buscarCotacaoDolar();

    // 3º Passo: Se a API do Dólar não falhou e nos devolveu um valor, renderizamos a tela de novo
    // para que a tagzinha de conversão (US$) apareça ao lado do saldo do usuário.
    if (valorDolarAtual) atualizarInterface();
};

// Chama a função de inicialização assim que o script terminar de ser processado pelo navegador.
inicializarApp();