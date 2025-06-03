class PainelAlertasAluno {
    constructor() {
        // Inicializar o storage
        this.db = new GymFlowStorage("gymflow");

        this.alertasMotivacionais = [
            "💪 A diferença entre o possível e o impossível está na sua determinação!",
            "🔥 Cada gota de suor hoje é um passo mais perto do seu objetivo!",
            "⚡ Seus únicos limites são aqueles que você aceita!",
            "🎯 O sucesso é a soma de pequenos esforços repetidos dia após dia!",
            "🚀 Não pare quando estiver cansado, pare quando terminar!",
            "💎 Diamantes são formados sob pressão. Você também!",
            "🏆 Champions train, losers complain. Qual você escolhe ser hoje?",
            "🌟 A motivação te coloca em movimento, o hábito te mantém indo!",
            "⭐ Seja mais forte que suas desculpas!",
            "🔋 Energia positiva, resultados extraordinários!"
        ];

        this.diasSemana = {
            'dom': 0, 'seg': 1, 'ter': 2, 'qua': 3,
            'qui': 4, 'sex': 5, 'sab': 6
        };
        // Configurações de tempo de vida dos alertas (em dias)
        this.tempoVidaAlertas = {
            'treino': 1,        // Alertas de treino expiram em 1 dia
            'motivacional': 1,
            'performance': 1
        };

        this.init();
    }

    init() {

        this.atualizarAlertas();

        // Atualizar alertas a cada 5 minutos
        setInterval(() => this.atualizarAlertas(), 5 * 60 * 1000);
    }

    obterAlunoLogado() {
        // Assumindo que o ID do aluno logado está armazenado no localStorage
        const session = JSON.parse(sessionStorage.getItem('session'));

        if (!session.id) return null;

        return this.db.getById('alunos', session.id);
    }

    obterDiaAtual() {
        const hoje = new Date();
        const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
        return dias[hoje.getDay()];
    }

    obterHoraAtual() {
        const agora = new Date();
        return agora.getHours().toString().padStart(2, '0') + ':' +
            agora.getMinutes().toString().padStart(2, '0');
    }

    formatarTempo(data) {
        const agora = new Date();
        const dataAlerta = new Date(data);
        const diferenca = agora - dataAlerta;
        const minutos = Math.floor(diferenca / (1000 * 60));
        const horas = Math.floor(diferenca / (1000 * 60 * 60));
        const dias = Math.floor(diferenca / (1000 * 60 * 60 * 24));

        if (minutos < 60) {
            return `${minutos} min atrás`;
        } else if (horas < 24) {
            return `${horas}h atrás`;
        } else if (dias === 1) {
            return 'Ontem';
        } else if (dias < 7) {
            return `${dias} dias atrás`;
        } else {
            return dataAlerta.toLocaleDateString('pt-BR');
        }
    }

    criarAlertaTreino(aluno, ficha) {
        const diaAtual = this.obterDiaAtual();
        const horaAtual = this.obterHoraAtual();

        // Verificar se hoje é dia de treino
        console.log(diaAtual, ficha.diasSemana)
        if (!ficha.diasSemana.includes(diaAtual)) {
            console.log("deu null")
            return null;
        }



        // Verificar se já existe um alerta de treino para hoje
        const hoje = new Date().toDateString();
        const alertasHoje = this.db.find('alertas', 'user_id', aluno.id).filter(alerta => {            
           return alerta.tipo === 'treino' && new Date(alerta.created).toDateString() === hoje && alerta.titulo != undefined
        }

        );

        if (alertasHoje.length > 0) {
            return null;
        }

        // Criar novo alerta de treino
        const novoAlerta = {
            user_id: aluno.id,
            tipo: 'treino',
            titulo: 'Lembrete de Treino',
            texto: `Não se esqueça do seu treino de hoje! ${ficha.nome} - ${this.obterExerciciosFicha(ficha)}`,
            agenda_dia: diaAtual,
            agenda_hora: horaAtual,
            created: new Date().toISOString(),
            expiresAt: this.calcularDataExpiracao('treino'), // Data de expiração
            lido: false
        };

        this.db.insert('alertas', novoAlerta);
        return novoAlerta;
    }

    criarAlertaMotivacional(aluno) {
        // Criar alerta motivacional aleatório uma vez por dia
        const hoje = new Date().toDateString();
        const alertasHoje = this.db.find('alertas', 'user_id', aluno.id)
            .filter(alerta =>
                alerta.tipo === 'motivacional' &&
                new Date(alerta.created).toDateString() === hoje
            );

        if (alertasHoje.length > 0) {
            return null;
        }

        const mensagemAleatoria = this.alertasMotivacionais[
            Math.floor(Math.random() * this.alertasMotivacionais.length)
        ];

        const novoAlerta = {
            user_id: aluno.id,
            tipo: 'motivacional',
            titulo: 'Mensagem Motivacional',
            texto: mensagemAleatoria,
            created: new Date().toISOString(),
            expiresAt: this.calcularDataExpiracao('motivacional'), // Data de expiração
            lido: false
        };

        this.db.insert('alertas', novoAlerta);
        return novoAlerta;
    }

    criarAlertaPerformance(aluno, mensagem) {
        const novoAlerta = {
            user_id: aluno.id,
            tipo: 'performance',
            titulo: 'Atualização de Performance',
            texto: mensagem,
            created: new Date().toISOString(),
            expiresAt: this.calcularDataExpiracao('performance'), // Data de expiração
            lido: false
        };

        this.db.insert('alertas', novoAlerta);
        return novoAlerta;
    }

    obterExerciciosFicha(ficha) {
        if (!ficha.exercicios || ficha.exercicios.length === 0) {
            return "Exercícios programados";
        }

        const nomesExercicios = ficha.exercicios.slice(0, 2).map(ex => {
            const exercicio = this.db.getById('exercicios', ex.exercicio_id);
            return exercicio ? exercicio.nome : "Exercício";
        });

        if (ficha.exercicios.length > 2) {
            return nomesExercicios.join(', ') + ' e mais...';
        }

        return nomesExercicios.join(' e ');
    }

    obterAlertasAluno(alunoId) {
        // Buscar todos os alertas do aluno
        const alertasAluno = this.db.find('alertas', 'user_id', alunoId);

        // Filtrar alertas agendados que ainda não devem ser exibidos
        const alertasFiltrados = alertasAluno.filter(alerta => {
            // Se o alerta está expirado, não exibir
            if (alerta.agendado && this.alertaAgendadoExpirado(alerta)) {
                return false;
            } else if (!alerta.agendado && this.alertaExpirado(alerta)) {
                return false;
            }

            // Se tem agendamento, verificar se deve ser exibido
            if (alerta.agenda_dia && alerta.agenda_hora) {
                return this.deveExibirAlertaAgendado(alerta);
            }

            // Alertas sem agendamento sempre são exibidos (se não estão expirados)
            return true;
        });

        // Ordenar por data (mais recentes primeiro) e limitar a 10
        return alertasFiltrados
            .sort((a, b) => new Date(b.created) - new Date(a.created))
            .slice(0, 10);
    }

    // Verificar se um alerta agendado deve ser exibido agora
    deveExibirAlertaAgendado(alerta) {
        // Se não tem agendamento, exibe normalmente
        if (!alerta.agenda_dia || !alerta.agenda_hora) {
            return true;
        }

        const diaAtual = this.obterDiaAtual();
        const horaAtual = this.obterHoraAtual();

        // Verificar se é o dia correto
        if (alerta.agenda_dia !== diaAtual) {
            return false;
        }

        // Verificar se já passou da hora agendada
        const [horaAgenda, minutoAgenda] = alerta.agenda_hora.split(':').map(Number);
        const [horaAtualNum, minutoAtualNum] = horaAtual.split(':').map(Number);

        const minutosAgenda = horaAgenda * 60 + minutoAgenda;
        const minutosAtuais = horaAtualNum * 60 + minutoAtualNum;

        return minutosAtuais >= minutosAgenda;
    }

    // Verificar se alerta agendado está expirado
    alertaAgendadoExpirado(alerta) {
        if (!alerta.agenda_dia || !alerta.agenda_hora) {
            // Para alertas sem agendamento, usar verificação normal
            return this.alertaExpirado(alerta);
        }

        // Para alertas agendados, verificar se já passou do período de vida após o dia agendado
        if (!alerta.expiresAt) {
            return false;
        }

        const agora = new Date();
        const dataExpiracao = new Date(alerta.expiresAt);
        return agora > dataExpiracao;
    }


    marcarComoLido(alertaId) {
        // Atualizar o alerta para marcado como lido
        this.db.update('alertas', alertaId, { lido: true });
        this.renderizarAlertas();
    }

    excluirAlerta(alertaId) {
        // Excluir o alerta
        this.db.delete('alertas', alertaId);
        this.renderizarAlertas();
    }

    obterIconeAlerta(tipo) {
        const icones = {
            'treino': '🏋️',
            'performance': '📈',
            'motivacional': '🔥'
        };
        return icones[tipo] || '📢';
    }

    renderizarAlertas() {
        const alunoLogado = this.obterAlunoLogado();
        if (!alunoLogado) {
            console.log('Nenhum aluno logado encontrado');
            return;
        }

        const alertasAluno = this.obterAlertasAluno(alunoLogado.id);
        const container = document.querySelector('.painel-alerta-content');

        if (!container) {
            console.log('Container de alertas não encontrado');
            return;
        }

        if (alertasAluno.length === 0) {
            container.innerHTML = `
                <div class="sem-alertas">
                    <div class="sem-alertas-icon">📭</div>
                    <div class="sem-alertas-texto">Nenhum alerta no momento</div>
                </div>
            `;
            return;
        }

        const alertasHtml = alertasAluno.map(alerta => `
            <div class="alerta ${alerta.tipo} ${alerta.lido ? 'read' : 'unread'}" data-alerta-id="${alerta.id}">
                <div class="alerta-icon">${this.obterIconeAlerta(alerta.tipo)}</div>
                <div class="alerta-content">
                    <div class="alerta-title">${alerta.titulo ? alerta.titulo : 'Alerta do personal trainer'}</div>
                    <div class="alerta-message">${alerta.texto}</div>
                    <div class="alerta-time">${this.formatarTempo(alerta.created)}</div>
                </div>
                <div class="alerta-actions">
                    ${!alerta.lido ? `<div class="action-btn mark-read" title="Marcar como lida" onclick="painelAlertaAluno.marcarComoLido('${alerta.id}')">✓</div>` : ''}
                    <div class="action-btn delete" title="Excluir" onclick="painelAlertaAluno.excluirAlerta('${alerta.id}')">×</div>
                </div>
            </div>
        `).join('');

        container.innerHTML = alertasHtml;
    }
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async atualizarAlertas() {
        const alunoLogado = this.obterAlunoLogado();
        if (!alunoLogado) return;


        // Limpar alertas expirados antes de atualizar
        this.limparAlertasExpirados();

        // Buscar fichas do aluno usando a função find
        const fichasAluno = this.db.find('fichas', 'alunoId', alunoLogado.id);

        // Criar alertas de treino para cada ficha
        fichasAluno.forEach(ficha => {
            this.criarAlertaTreino(alunoLogado, ficha);
        });


        await this.delay(1000); // como o id é gerado por timestamp Date.now().toString(), esperar um tempo para garantir que os IDs dos alertas sejam únicos

        // Criar alerta motivacional (uma vez por dia)
        this.criarAlertaMotivacional(alunoLogado);

        // Renderizar os alertas atualizados
        this.renderizarAlertas();
    }



    // Método para adicionar alerta de performance personalizado
    adicionarAlertaPerformance(mensagem) {
        const alunoLogado = this.obterAlunoLogado();
        if (alunoLogado) {
            this.criarAlertaPerformance(alunoLogado, mensagem);
            this.renderizarAlertas();
        }
    }
    // Calcular data de expiração baseada no tipo de alerta
    calcularDataExpiracao(tipoAlerta) {
        const agora = new Date();
        const diasVida = this.tempoVidaAlertas[tipoAlerta] || 7; // Padrão: 7 dias
        const dataExpiracao = new Date(agora.getTime() + (diasVida * 24 * 60 * 60 * 1000));
        return dataExpiracao.toISOString();
    }

    // Verificar se um alerta está expirado
    alertaExpirado(alerta) {
        if (!alerta.expiresAt) {
            return false; // Se não tem data de expiração, não expira
        }

        const agora = new Date();
        const dataExpiracao = new Date(alerta.expiresAt);
        return agora > dataExpiracao;
    }


    limparAlertasExpirados() {
        const todosAlertas = this.db.get('alertas');
        let removidos = 0;

        todosAlertas.forEach(alerta => {
            if (this.alertaExpirado(alerta)) {
                this.db.delete('alertas', alerta.id);
                removidos++;
            }
        });

        if (removidos > 0) {
            console.log(`🗑️ ${removidos} alertas expirados foram removidos automaticamente`);
            // Atualizar a renderização se houver alertas removidos
            this.renderizarAlertas();
        }

        return removidos;
    }

    // Obter todos os alertas não lidos de um aluno
    obterAlertasNaoLidos(alunoId) {
        return this.db.find('alertas', 'user_id', alunoId)
            .filter(alerta => !alerta.lido);
    }

    // Marcar todos os alertas como lidos
    marcarTodosComoLidos(alunoId) {
        const alertasNaoLidos = this.obterAlertasNaoLidos(alunoId);
        alertasNaoLidos.forEach(alerta => {
            this.db.update('alertas', alerta.id, { lido: true });
        });
        this.renderizarAlertas();
    }


}

// Inicializar o sistema quando a página carregar
let painelAlertaAluno = new PainelAlertasAluno();

