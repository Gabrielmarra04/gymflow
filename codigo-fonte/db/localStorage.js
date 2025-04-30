class GymFlowStorage {
    constructor(dbNome) {
        
        this.dbNome = dbNome;      
        this.db = JSON.parse(localStorage.getItem(dbNome)) || {}; 
    }

   
    _save() {
        localStorage.setItem(this.dbNome, JSON.stringify(this.db));  
    }

    get(tabela){
       return this.db[tabela] || []; // Retorna os dados da tabela especificada ou um array vazio se a tabela não existir
    }
    insert(tabela, dados) {
      
       if(this.db[tabela] == undefined) {
            this.db[tabela] = []; // Cria a tabela se não existir
        }
        let exercicio ={
            id: Date.now().toString(), // Adiciona um ID único aos dados
            ... dados // Adiciona os dados passados como parâmetro
           
        }
      
        this.db[tabela].push(exercicio); // Adiciona o novo dado à tabela
      
        this._save(); // Salva as alterações no localStorage
    }
  

    delete(tabela, id) {
        if (this.db[tabela] == undefined) {
            return; // Se a tabela não existir, não faz nada
        }
        this.db[tabela] = this.db[tabela].filter(item => item.id !== id); // Remove o item com o ID especificado
        this._save(); // Salva as alterações no localStorage

    }
    update(tabela, id, dados) {
        if (this.db[tabela] == undefined) {
            return; // Se a tabela não existir, não faz nada
        }
        let index = this.db[tabela].findIndex(item => item.id === id); // Encontra o índice do item com o ID especificado
        if (index !== -1) {
            this.db[tabela][index] = { ...this.db[tabela][index], ...dados }; // Atualiza os dados do item
            this._save(); // Salva as alterações no localStorage
        }
    }

}