class GymFlowDB {
    constructor() {
        this.dbName = 'GymFlowDB';
        this.dbVersion = 1;
        this.db = null;
    }

    // Inicializa o banco de dados
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = (event) => {
                console.error('Erro ao abrir o banco de dados:', event.target.error);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('Banco de dados aberto com sucesso');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Cria a store de usuários se não existir
                if (!db.objectStoreNames.contains('usuarios')) {
                    const usuariosStore = db.createObjectStore('usuarios', { keyPath: 'id', autoIncrement: true });
                    usuariosStore.createIndex('email', 'email', { unique: true });
                }

                // Cria a store de treinos se não existir
                if (!db.objectStoreNames.contains('treinos')) {
                    const treinosStore = db.createObjectStore('treinos', { keyPath: 'id', autoIncrement: true });
                    treinosStore.createIndex('usuarioId', 'usuarioId', { unique: false });
                }
            };
        });
    }

    // Função de exemplo: Adiciona um novo usuário
    async adicionarUsuario(usuario) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['usuarios'], 'readwrite');
            const store = transaction.objectStore('usuarios');
            
            const request = store.add(usuario);

            request.onsuccess = () => {
                console.log('Usuário adicionado com sucesso');
                resolve(request.result);
            };

            request.onerror = (event) => {
                console.error('Erro ao adicionar usuário:', event.target.error);
                reject(event.target.error);
            };
        });
    }

    // Função de exemplo: Busca um usuário por email
    async buscarUsuarioPorEmail(email) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['usuarios'], 'readonly');
            const store = transaction.objectStore('usuarios');
            const index = store.index('email');
            
            const request = index.get(email);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = (event) => {
                console.error('Erro ao buscar usuário:', event.target.error);
                reject(event.target.error);
            };
        });
    }
}

