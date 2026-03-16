/*
===================================================================================
MODELO DE DADOS: TRANSAÇÃO (models.js)
===================================================================================

Este arquivo isola a "planta" (molde) dos nossos dados. 
Ele utiliza o conceito de Módulos (ESM - ECMAScript Modules) e 
Programação Orientada a Objetos (OOP) introduzidos nas versões modernas do JavaScript.

Responsabilidade:
Definir o que é uma transação financeira no nosso sistema e garantir que 
toda nova transação criada tenha a mesma estrutura e os mesmos comportamentos.
===================================================================================
*/

/*
  A palavra-chave 'export' torna esta classe pública. 
  Isso permite que outros arquivos (como o nosso main.js) usem o comando 'import' 
  para trazê-la para dentro deles.
*/
export class Transacao {
    
    /*
      O 'constructor' é um método especial que é executado automaticamente 
      toda vez que usamos a palavra 'new' para criar uma nova transação (ex: new Transacao(...)).
      
      Conceito de "Default Params" (Parâmetros Padrão):
      Repare no 'id = Date.now()'. Se nós não passarmos um ID ao criar a transação 
      (o que acontece quando o usuário preenche o formulário), o JavaScript gera 
      automaticamente um ID único baseado na data e hora exata daquele milissegundo.
      Se nós passarmos um ID (o que acontece quando carregamos os dados do disco), 
      ele usa o ID antigo que foi passado.
    */
    constructor(data, descricao, tipo, valor, id = Date.now()) {
        
        /*
          A palavra-chave 'this' (isto) refere-se à instância ESPECÍFICA que está 
          sendo criada naquele exato momento. 
          Lê-se: "O ID Desta transação recebe o id que veio como parâmetro".
        */
        this.id = id;
        this.data = data;
        this.descricao = descricao;
        this.tipo = tipo;
        
        /*
          Explicit Type Casting (Conversão Explícita de Tipo):
          O HTML sempre nos envia o valor dos inputs como texto (String), mesmo 
          que o tipo seja 'number'. Usamos o objeto global 'Number()' para forçar 
          a conversão desse texto em um número real, permitindo fazer contas matemáticas depois.
        */
        this.valor = Number(valor);
    }

    /*
      MÉTODOS DA CLASSE:
      Além de guardar dados (atributos), as classes podem ter comportamentos (métodos).
      Este método é responsável por formatar como o dinheiro deve aparecer na tela.
      O encapsulamento aqui é ótimo: se amanhã o banco mudar a moeda de 'R$' para 'US$', 
      só precisamos alterar o código nesta única linha.
    */
    obterValorFormatado() {
        /*
          Usamos Template Strings (as crases ` `) para poder injetar código JavaScript 
          dentro do texto usando o ${}.
          O '.toFixed(2)' é uma função nativa dos números no JS que garante que o valor 
          terá exatamente 2 casas decimais (ex: de '150' para '150.00').
        */
        return `R$ ${this.valor.toFixed(2)}`;
    }
}