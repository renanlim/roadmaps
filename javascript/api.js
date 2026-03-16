/*
====================================================
MÓDULO DE COMUNICAÇÃO COM API E SIMULAÇÃO DE BACKEND
====================================================

Este arquivo possui funções responsáveis por:

1. Buscar a cotação atual do dólar em uma API externa.
2. Simular o salvamento de dados em uma API.
3. Simular a exclusão de dados com possibilidade de erro.

O objetivo é representar como um sistema real de backend
funcionaria, mesmo que aqui algumas ações sejam apenas simuladas.

Conceitos usados:
- fetch() para requisições HTTP
- async/await para trabalhar com operações assíncronas
- Promise para simular respostas de servidor
- try/catch para tratamento de erros
*/


/*
Função assíncrona que busca a cotação do dólar em uma API pública.
Exportamos a função para que outros arquivos possam utilizá-la.
*/
export const buscarCotacaoDolar = async () => {

    try {
        // Faz uma requisição HTTP para a API de cotação
        const resposta = await fetch('https://economia.awesomeapi.com.br/last/USD-BRL');

        // Converte a resposta da API (JSON) para um objeto JavaScript
        const dados = await resposta.json();

        // Retorna o valor da cotação convertido para número
        return parseFloat(dados.USDBRL.bid);

    } catch (erro) {

        // Caso ocorra algum erro (ex: sem internet ou API fora do ar)
        console.error("Não foi possível obter a cotação do dólar:", erro);

        // Retorna null para evitar quebrar o sistema
        return null;
    }
};


/*
Função que simula o salvamento de dados em um servidor.

Em um sistema real, aqui haveria um fetch() ou axios
enviando dados para um backend.

Estamos usando Promise + setTimeout apenas para simular
um tempo de resposta da rede.
*/
export const simularSalvamentoNaAPI = () => {

    // Retorna uma Promise (representa uma operação que terminará no futuro)
    return new Promise((resolve) => {

        // Simula atraso de 1.5 segundos como se fosse uma chamada de API
        setTimeout(() => resolve(), 1500); 

        // resolve() significa que a operação terminou com sucesso
    });
};


/*
Função que simula exclusão de dados em uma API.

Aqui adicionamos um detalhe interessante:
nem sempre a operação dá certo.
*/
export const simularExclusaoNaAPI = () => {

    return new Promise((resolve, reject) => {

        // Simula tempo de resposta da rede
        setTimeout(() => {

            // Gera um número aleatório
            const sucesso = Math.random() > 0.3;

            /*
            Se for maior que 0.3:
            cerca de 70% de chance de sucesso
            */
            if (sucesso) resolve();

            /*
            Caso contrário:
            simula falha de rede ou servidor
            */
            else reject(new Error("Falha na rede. O servidor não respondeu."));

        }, 800); 
    });
};