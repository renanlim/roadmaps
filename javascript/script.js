// --------------------------------------------------------
// 1. CLASSES E OOP (Etapa 7)
// Criando um modelo para as transações usando construtor e 'this'
// --------------------------------------------------------
class Transacao {
    // Usamos um valor padrão para o ID caso ele não seja passado na criação
    constructor(data, descricao, tipo, valor, id = Date.now()) {
        this.id = id;
        this.data = data;
        this.descricao = descricao;
        this.tipo = tipo;
        this.valor = Number(valor);
    }

    // Método encapsulado para formatar o valor
    obterValorFormatado() {
        return `R$ ${this.valor.toFixed(2)}`;
    }
}

const formTransacao = document.getElementById('form-transacao');
const tabelaTransacoes = document.getElementById('tabela-transacoes');
const elementoSaldo = document.querySelector('.saldo-destaque');
const botaoSubmit = formTransacao.querySelector('button');

const transacoesSalvas = localStorage.getItem('minhasTransacoes');

// Carregando do disco e mapeando os objetos genéricos para instâncias da classe Transacao
let transacoes = transacoesSalvas 
    ? JSON.parse(transacoesSalvas).map(t => new Transacao(t.data, t.descricao, t.tipo, t.valor, t.id)) 
    : [];

const atualizarInterface = () => {
    tabelaTransacoes.innerHTML = '';
    let saldoTotal = 0; 

    for (const transacao of transacoes) {
        
        // --------------------------------------------------------
        // 2. CONTROL FLOW: SWITCH STATEMENT (Etapa 7)
        // Substituindo o if/else para um código mais limpo e escalável
        // --------------------------------------------------------
        switch (transacao.tipo) {
            case 'credito':
                saldoTotal += transacao.valor;
                break;
            case 'debito':
                saldoTotal -= transacao.valor;
                break;
            default:
                console.warn("Tipo de transação desconhecido.");
        }

        const novaLinha = document.createElement('tr');
        novaLinha.innerHTML = `
            <td>${transacao.data}</td>
            <td>${transacao.descricao}</td>
            <td>${transacao.tipo === 'credito' ? 'Crédito' : 'Débito'}</td> 
            
            <td>${transacao.tipo === 'debito' ? '-' : ''}${transacao.obterValorFormatado()}</td>
            
            <td>
                <button 
                    style="
                    background-color: var(--cor-alerta); 
                    padding: 8px;
                    margin: 0; 
                    font-size: 0.8em; 
                    color: white; 
                    border: none; 
                    border-radius: 4px; 
                    cursor: pointer;" 
                    onclick="removerTransacao(${transacao.id})">
                    Excluir
                </button>
            </td>
        `;
        tabelaTransacoes.appendChild(novaLinha);
    }

    elementoSaldo.innerText = `R$ ${saldoTotal.toFixed(2)}`;
    
    if (saldoTotal >= 0) {
        elementoSaldo.style.color = 'var(--cor-sucesso)';
    } else {
        elementoSaldo.style.color = 'var(--cor-alerta)';
    }

    // --- ESTATÍSTICAS COM SET E MAP ---
    const painelEstatisticas = document.getElementById('painel-estatisticas');
    const debitos = transacoes.filter(t => t.tipo === 'debito');

    if (debitos.length === 0) {
        painelEstatisticas.innerHTML = '<p>Nenhum gasto registrado ainda. Parabéns!</p>';
    } else {
        const categoriasUnicas = new Set();
        const gastosPorCategoria = new Map();

        for (const debito of debitos) {
            categoriasUnicas.add(debito.descricao);

            if (gastosPorCategoria.has(debito.descricao)) {
                const valorAcumulado = gastosPorCategoria.get(debito.descricao);
                gastosPorCategoria.set(debito.descricao, valorAcumulado + debito.valor);
            } else {
                gastosPorCategoria.set(debito.descricao, debito.valor);
            }
        }

        let htmlStats = `<p>Você realizou gastos em <strong>${categoriasUnicas.size}</strong> categoria(s) diferente(s):</p>`;
        htmlStats += '<ul style="list-style-type: none; padding: 0;">';
        
        for (const [categoria, total] of gastosPorCategoria) {
            htmlStats += `<li style="margin-bottom: 5px;">
                <strong>${categoria}:</strong> R$ ${total.toFixed(2)}
            </li>`;
        }
        htmlStats += '</ul>';
        painelEstatisticas.innerHTML = htmlStats;
    }
};

// --- LÓGICA DE EXCLUSÃO ---
const simularExclusaoNaAPI = () => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const sucesso = Math.random() > 0.3;
            if (sucesso) {
                resolve();
            } else {
                reject(new Error("Falha na rede. O servidor não respondeu."));
            }
        }, 800); 
    });
};

window.removerTransacao = async (id) => {
    try {
        console.log("Iniciando requisição de exclusão...");
        await simularExclusaoNaAPI();
        transacoes = transacoes.filter((transacao) => transacao.id !== id);
        localStorage.setItem('minhasTransacoes', JSON.stringify(transacoes));
        atualizarInterface();
    } catch (erro) {
        console.error(`Ocorreu um erro: ${erro.message}`);
    } finally {
        console.log("Processo de exclusão finalizado (com ou sem sucesso).");
    }
};

// --- LÓGICA DE ADIÇÃO ---
const simularSalvamentoNaAPI = () => {
    return new Promise((resolve) => {
        setTimeout(() => resolve(), 1500); 
    });
};

const adicionarTransacao = async (evento) => {
    evento.preventDefault(); 

    const dataInput = document.getElementById('data').value;
    const descricaoInput = document.getElementById('descricao').value;
    const tipoInput = document.getElementById('tipo').value;
    const valorInput = document.getElementById('valor').value;

    if (!dataInput || !descricaoInput || !tipoInput || !valorInput) {
        console.warn('Por favor, preencha todos os campos!'); 
        return; 
    }

    botaoSubmit.innerText = 'Salvando...';
    botaoSubmit.disabled = true;
    botaoSubmit.style.backgroundColor = '#95a5a6'; 

    await simularSalvamentoNaAPI();

    // --------------------------------------------------------
    // INSTANCIANDO A CLASSE (Etapa 7)
    // --------------------------------------------------------
    const novaTransacao = new Transacao(dataInput, descricaoInput, tipoInput, valorInput);

    transacoes.push(novaTransacao);
    localStorage.setItem('minhasTransacoes', JSON.stringify(transacoes));

    atualizarInterface();
    formTransacao.reset();

    botaoSubmit.innerText = 'Adicionar Transação';
    botaoSubmit.disabled = false;
    botaoSubmit.style.backgroundColor = 'var(--cor-secundaria)';
};

formTransacao.addEventListener('submit', adicionarTransacao);
atualizarInterface();

// --------------------------------------------------------
// 3. FETCH API: CONSUMINDO DADOS REAIS (Etapa 7)
// --------------------------------------------------------
const buscarCotacaoDolar = async () => {
    try {
        console.log("Buscando cotação do dólar atual na API...");
        
        // Faz a requisição HTTP GET para a API pública
        const resposta = await fetch('https://economia.awesomeapi.com.br/last/USD-BRL');
        
        // Converte a resposta em JSON
        const dados = await resposta.json();
        
        // Navega no objeto de resposta para extrair o valor de compra (bid)
        const valorDolar = parseFloat(dados.USDBRL.bid);
        
        console.log(`%c[Mercado] Cotação atual do Dólar: R$ ${valorDolar.toFixed(2)}`, "color: #27ae60; font-weight: bold; font-size: 14px;");
        
    } catch (erro) {
        console.error("Não foi possível obter a cotação do dólar:", erro);
    }
};

// Chama a função da API assim que o script é lido
buscarCotacaoDolar();