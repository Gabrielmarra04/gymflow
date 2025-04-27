class Database {
    constructor(dbNome) {
        
        this.dbNome = dbNome;      
        this.db = JSON.parse(localStorage.getItem(dbNome)) || {}; 
    }

   
    _save() {
        localStorage.setItem(this.dbNome, JSON.stringify(this.db));  
    }

    get(tabela){
       return this.db[tabela]
    }
    insert(tabela, dados) {
      
       if(this.db[tabela] == undefined) {
            this.db[tabela] = []; // Cria a tabela se não existir
        }
        this.db[tabela].push(dados); // Adiciona os dados à tabela
      
        this._save(); // Salva as alterações no localStorage
    }
    insert("usuarios", { nome: "Lucas", email: ""})

    delete(tabela, id) {

    }
    update(tabela, id, dados) {
    }

}