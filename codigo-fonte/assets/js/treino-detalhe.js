document.addEventListener('DOMContentLoaded', function() {
    // Elementos do DOM
    const elements = {
        exerciciosContainer: document.getElementById('exerciciosContainer'),
        treinoNome: document.getElementById('treino-nome'),
        breadcrumbTreinoNome: document.getElementById('breadcrumb-treino-nome'),
        startButton: document.querySelector('.start-training-btn'),
        endButton: document.querySelector('.end-training-btn'),
        timerDisplay: document.querySelector('.timer-display'),
        progressBar: document.querySelector('.progress-bar'),
        progressText: document.querySelector('.progress-text'),
        treinoContainer: document.getElementById('treinoContainer')
    };

    // Estado do treino
    let trainingState = {
        active: false,
        startTime: null,
        timerInterval: null,
        totalExercises: 0,
        completedExercises: 0,
        exerciseCards: []
    };

    // Inicialização
    init();

    function init() {
        // Verificar se estamos na página de detalhes do treino
        if (elements.exerciciosContainer) {
            // Obter os parâmetros da URL
            const urlParams = new URLSearchParams(window.location.search);
            const treinoNome = urlParams.get('treino');
            const treinoId = urlParams.get('id');
            
            if (treinoNome || treinoId) {
                loadExerciciosPorTreino(treinoNome, treinoId);
            } else {
                elements.exerciciosContainer.innerHTML = '<div class="alert alert-warning">Treino não especificado ou inválido.</div>';
            }
        }
        
        // Adicionar event listeners para os botões de controle
        if (elements.startButton) {
            elements.startButton.addEventListener('click', startTraining);
        }
        
        if (elements.endButton) {
            elements.endButton.addEventListener('click', endTraining);
        }
    }

    // Função para iniciar o modo de treino
    function startTraining() {
        if (trainingState.active) return;
        
        trainingState.active = true;
        trainingState.startTime = new Date();
        
        // Adicionar classe para ativar o modo de treino
        elements.treinoContainer.classList.add('training-mode-active');
        
        // Iniciar o timer
        startTimer();
        
        // Atualizar os cards de exercício para o modo de treino
        updateExerciseCardsForTraining();
    }
    
    // Função para iniciar o timer
    function startTimer() {
        // Limpar qualquer intervalo existente
        if (trainingState.timerInterval) {
            clearInterval(trainingState.timerInterval);
        }
        
        // Atualizar o timer imediatamente
        updateTimer();
        
        // Configurar o intervalo para atualizar o timer a cada segundo
        trainingState.timerInterval = setInterval(updateTimer, 1000);
    }
    
    // Função para atualizar o timer
    function updateTimer() {
        if (!trainingState.active || !trainingState.startTime) return;
        
        const currentTime = new Date();
        const elapsedTime = Math.floor((currentTime - trainingState.startTime) / 1000); // em segundos
        
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = elapsedTime % 60;
        
        // Formatar o tempo para exibição (MM:SS)
        const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Atualizar o display do timer
        elements.timerDisplay.textContent = formattedTime;
    }
    
    // Função para finalizar o treino
    function endTraining() {
        if (!trainingState.active) return;
        
        // Calcular estatísticas do treino para uso posterior
        const endTime = new Date();
        const totalTime = Math.floor((endTime - trainingState.startTime) / 1000); // em segundos
        const minutes = Math.floor(totalTime / 60);
        const seconds = totalTime % 60;
        const percentCompleted = Math.round((trainingState.completedExercises / trainingState.totalExercises) * 100);
        
        // Mostrar o modal de feedback
        feedbackModal.show();
    }
    
    // Função para resetar o estado do treino
    function resetTrainingState() {
        trainingState = {
            active: false,
            startTime: null,
            timerInterval: null,
            totalExercises: trainingState.totalExercises,
            completedExercises: 0,
            exerciseCards: trainingState.exerciseCards
        };

        // Remover classe do modo de treino
        elements.treinoContainer.classList.remove('training-mode-active');

        // Remover o timer
        if (trainingState.timerInterval) {
            clearInterval(trainingState.timerInterval);
            trainingState.timerInterval = null;
        }
        
        // Resetar UI
        elements.progressBar.style.width = '0%';
        elements.progressText.textContent = '0%';
        elements.timerDisplay.textContent = '00:00';
        
        // Resetar status dos exercícios
        trainingState.exerciseCards.forEach(card => {
            card.classList.remove('completed');
            const checkElement = card.querySelector('.exercise-check');
            if (checkElement) {
                checkElement.classList.remove('completed');
                const checkIcon = card.querySelector('.bi-check-lg');
                if (checkIcon) {
                    checkIcon.remove();
                }
                const exerciseNumber = card.querySelector('.exercise-number');
                if (exerciseNumber) {
                    exerciseNumber.remove();
                }

            }

            checkElement.remove();
        });
    }
    
    // Função para atualizar os cards de exercício para o modo de treino
    function updateExerciseCardsForTraining() {
        // Resetar contadores
        trainingState.totalExercises = 0;
        trainingState.completedExercises = 0;
        trainingState.exerciseCards = [];
        
        // Obter todos os cards de exercício
        const exerciseCards = elements.exerciciosContainer.querySelectorAll('.exercise-card');
        trainingState.totalExercises = exerciseCards.length;
        
        // Adicionar elementos de check e número para cada card
        exerciseCards.forEach((card, index) => {
            // Adicionar ao estado
            trainingState.exerciseCards.push(card);
            
            // Adicionar número do exercício
            const exerciseNumber = document.createElement('div');
            exerciseNumber.className = 'exercise-number';
            exerciseNumber.textContent = (index + 1).toString();
            
            // Se o card já não tiver o número, adicionar
            if (!card.querySelector('.exercise-number')) {
                card.querySelector('.exercise-image').appendChild(exerciseNumber);
            }
            
            // Adicionar botão de check
            if (!card.querySelector('.exercise-check')) {
                const checkButton = document.createElement('div');
                checkButton.className = 'exercise-check';
                
                const checkIcon = document.createElement('i');
                checkIcon.className = 'bi bi-check-lg';
                checkButton.appendChild(checkIcon);
                
                // Adicionar evento de clique para marcar como concluído
                checkButton.addEventListener('click', function() {
                    toggleExerciseCompletion(card, index);
                });
                
                card.appendChild(checkButton);
            }
        });
        
        // Atualizar o progresso
        updateTrainingProgress();
    }
    
    // Função para alternar a conclusão de um exercício
    function toggleExerciseCompletion(card, index) {
        // Se o treino não estiver ativo, não fazer nada
        if (!trainingState.active) return;
        
        const checkElement = card.querySelector('.exercise-check');
        
        if (card.classList.contains('completed')) {
            // Se já estiver completo, desmarcar
            card.classList.remove('completed');
            checkElement.classList.remove('completed');
            trainingState.completedExercises--;
        } else {
            // Se não estiver completo, marcar
            card.classList.add('completed');
            checkElement.classList.add('completed');
            trainingState.completedExercises++;
        }
        
        // Atualizar o progresso
        updateTrainingProgress();
    }
    
    // Função para atualizar o progresso do treino
    function updateTrainingProgress() {
        // Calcular a porcentagem de conclusão
        const percentCompleted = trainingState.totalExercises > 0 
            ? Math.round((trainingState.completedExercises / trainingState.totalExercises) * 100) 
            : 0;
        
        // Atualizar a barra de progresso
        elements.progressBar.style.width = `${percentCompleted}%`;
        elements.progressText.textContent = `${percentCompleted}%`;
    }

    function loadExerciciosPorTreino(treinoNome, treinoId) {
        // Recuperar o usuário atual do localStorage
        const currentUser = JSON.parse(sessionStorage.getItem('session'))
        
        if (!currentUser || !currentUser.id) {
            elements.exerciciosContainer.innerHTML = '<div class="alert alert-warning">Usuário não identificado. Por favor, faça login novamente.</div>';
            return;
        }
        
       
        
        // Buscar fichas relacionadas ao aluno atual
        const todasFichas = db.get('fichas') || [];
        const fichasDoAluno = todasFichas.filter(ficha => ficha.alunoId === currentUser.id);
        
        // Tentar encontrar a ficha pelo ID primeiro (mais confiável)
        let ficha = null;
        
        if (treinoId) {
            ficha = fichasDoAluno.find(f => f.id === treinoId);
        }

        console.log(fichasDoAluno);
        
        // Se não encontrou pelo ID, tenta pelo nome na URL (normalizado para comparação)
        if (!ficha && treinoNome) {
            const treinoNomeNormalizado = normalizarTexto(treinoNome);
            ficha = fichasDoAluno.find(f => {
                const fichaNomeNormalizado = normalizarTexto(f.nome || '');
                return fichaNomeNormalizado === treinoNomeNormalizado || 
                       fichaNomeNormalizado.includes(treinoNomeNormalizado) || 
                       treinoNomeNormalizado.includes(fichaNomeNormalizado);
            });
        }
        
        if (ficha) {
            console.log('ficha');
            console.log(ficha);
            // Atualizar o título da página com o nome do treino
            updateTreinoNome(ficha.nome || 'Treino');
            
            // Renderizar exercícios
            renderExercicios(ficha);
        } else {
            elements.exerciciosContainer.innerHTML = '<div class="alert alert-warning">Treino não encontrado ou você não tem permissão para acessá-lo.</div>';
        }
    }
    
    function normalizarTexto(texto) {
        // Normaliza um texto para comparação (remove acentos, espaços e converte para minúsculas)
        return texto
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Remove acentos
            .toLowerCase() // Converte para minúsculas
            .replace(/[^a-z0-9]/g, '') // Remove caracteres especiais
            .trim(); // Remove espaços em branco
    }
    
    function updateTreinoNome(nome) {
        // Atualizar o título da página
        if (elements.treinoNome) {
            elements.treinoNome.textContent = nome;
        }
        
        // Atualizar o breadcrumb
        if (elements.breadcrumbTreinoNome) {
            elements.breadcrumbTreinoNome.textContent = nome;
        }
        
        // Atualizar o título do documento
        document.title = `GymFlow - ${nome}`;
    }
    
    function renderExercicios(ficha) {
        // Limpar o container
        elements.exerciciosContainer.innerHTML = '';
        
        // Verificar se existem exercícios
        const exercicios = ficha.exercicios || [];
        console.log('exercicios');
        console.log(exercicios);
        
        if (exercicios.length === 0) {
            elements.exerciciosContainer.innerHTML = '<div class="alert alert-info">Não há exercícios cadastrados para este treino.</div>';
            return;
        }
        
        // Adicionar cada exercício ao container
        exercicios.forEach((exercicio, index) => {
            console.log('exercicio on renderExercicios');
            console.log(exercicio)
            const exercicioCard = createExercicioCard(exercicio, index);
            elements.exerciciosContainer.appendChild(exercicioCard);
        });
    }
    
    function createExercicioCard(exercicio, index) {
        console.log('exercicio on createExercicioCard');
        console.log(exercicio);
        // Criar o card do exercício
        const card = document.createElement('div');
        card.className = 'exercise-card';
        
        // Adicionar cursor pointer e evento de clique
        card.style.cursor = 'pointer';
        card.addEventListener('click', (event) => {
            // Check if the click was on the exercise-check element or its children
            if (event.target.closest('.exercise-check')) {
                // If clicking the checkbox, don't navigate
                return;
            }
            
            const urlParams = new URLSearchParams(window.location.search);
            const treinoId = urlParams.get('id');
            window.location.href = `exercicio-detalhe.html?treino=${treinoId}&exercicio=${exercicio.exercicio_id}`;
        });
        
        // Criar a área da imagem
        const imageContainer = document.createElement('div');
        imageContainer.className = 'exercise-image';
       
        exercicio.nome = (db.getById('exercicios', exercicio.exercicio_id)).nome
        // Tentar carregar uma imagem para o exercício ou usar um ícone de placeholder
        const imageSrc = exercicio.imagem;
        if (imageSrc) {
            const img = document.createElement('img');
            img.src = imageSrc;
            img.alt = exercicio.nome;
            imageContainer.appendChild(img);
        } else {
            // Se não tiver imagem, usar um ícone placeholder
            const icon = document.createElement('i');
            icon.className = 'bi bi-body-text placeholder-icon';
            imageContainer.appendChild(icon);
        }
        
        // Criar a área de detalhes
        const detailsContainer = document.createElement('div');
        detailsContainer.className = 'exercise-details';
        
        // Nome do exercício
        const exercicioNome = document.createElement('div');
        exercicioNome.className = 'exercise-name';
        exercicioNome.textContent = `#${(index + 1)} ${exercicio.nome}` || 'Exercício ' + (index + 1);
        
        // Metadados do exercício
        const metaContainer = document.createElement('div');
        metaContainer.className = 'exercise-meta';
        
        // Séries
        const seriesElement = document.createElement('div');
        seriesElement.className = 'exercise-series';
        seriesElement.innerHTML = `
            <i class="bi bi-bar-chart meta-icon"></i>
            Series: ${exercicio.instrucoes.seriesReps || '-'}
        `;
        
        // Carga
        const weightElement = document.createElement('div');
        weightElement.className = 'exercise-weight';
        weightElement.innerHTML = `
            <i class="bi bi-fire meta-icon"></i>
            Carga: ${exercicio.instrucoes.carga || '-'}
        `;
        
        // Descanso
        const restElement = document.createElement('div');
        restElement.className = 'exercise-rest';
        restElement.innerHTML = `
            <i class="bi bi-stopwatch meta-icon"></i>
            Descanso: ${exercicio.instrucoes.descanso || '-'}
        `;
        
        // Adicionar os elementos ao card
        metaContainer.appendChild(seriesElement);
        metaContainer.appendChild(weightElement);
        metaContainer.appendChild(restElement);
        
        detailsContainer.appendChild(exercicioNome);
        detailsContainer.appendChild(metaContainer);
        
        card.appendChild(imageContainer);
        card.appendChild(detailsContainer);
        
        return card;
    }
    
    // function getExerciseImage(exerciseName) {
    //     // Esta função pode ser expandida para incluir mais imagens específicas
    //     // para diferentes tipos de exercícios
    //     if (!exerciseName) return null;
        
    //     const exerciseNameLower = exerciseName.toLowerCase();
        
    //     // Mapear nomes de exercícios para imagens
    //     // No futuro, isso poderia vir de uma base de dados
    //     if (exerciseNameLower.includes('agachamento')) {
    //         return '../../../assets/img/exercicios/agachamento.jpg';
    //     } else if (exerciseNameLower.includes('leg') || exerciseNameLower.includes('perna')) {
    //         return '../../../assets/img/exercicios/leg.jpg';
    //     } else if (exerciseNameLower.includes('elevação') || exerciseNameLower.includes('gluteo')) {
    //         return '../../../assets/img/exercicios/hip.jpg';
    //     } else if (exerciseNameLower.includes('extensora') || exerciseNameLower.includes('cadeira')) {
    //         return '../../../assets/img/exercicios/extensora.jpg';
    //     }
        
    //     // Se não encontrou uma imagem específica
    //     return null;
    // }

    // Feedback Modal Functionality
    const endTrainingBtn = document.querySelector('.end-training-btn');
    const feedbackModal = new bootstrap.Modal(document.getElementById('feedbackModal'));
    const emojiOptions = document.querySelectorAll('.emoji-option');
    const submitFeedbackBtn = document.getElementById('submitFeedback');
    let selectedEmoji = null;

    // Show feedback modal when end training button is clicked
    if (endTrainingBtn) {
        endTrainingBtn.addEventListener('click', function() {
            feedbackModal.show();
        });
    }

    // Handle emoji selection
    emojiOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all options
            emojiOptions.forEach(opt => opt.classList.remove('selected'));
            // Add selected class to clicked option
            this.classList.add('selected');
            selectedEmoji = this.getAttribute('data-value');
        });
    });

    // Handle feedback submission
    if (submitFeedbackBtn) {
        submitFeedbackBtn.addEventListener('click', function() {
            const feedbackText = document.getElementById('feedbackText').value;
            
            // Get the current user and ficha information
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (!currentUser || !currentUser.id) {
                console.error('Usuário não identificado. Por favor, faça login novamente.');
                return;
            }
            
            // Get URL parameters to find the current treino
            const urlParams = new URLSearchParams(window.location.search);
            const treinoId = urlParams.get('id');
            
            // Create a database instance
            const db = new GymFlowStorage('gymflow');
            
            // Find the current ficha to get the personal trainer ID
            const todasFichas = db.get('fichas') || [];
            const ficha = todasFichas.find(f => f.id === treinoId && f.alunoId === currentUser.id);
            
            if (!ficha) {
                console.error('Treino não encontrado ou você não tem permissão para acessá-lo.');
                return;
            }
            
            // Calcular estatísticas do treino
            const endTime = new Date();
            const totalTime = Math.floor((endTime - trainingState.startTime) / 1000); // em segundos
            const percentCompleted = Math.round((trainingState.completedExercises / trainingState.totalExercises) * 100);
            console.log(ficha);
            // Create the feedback object
            const feedback = {
                treinoId: treinoId,
                treinoNome: ficha.nome,
                alunoId: currentUser.id,
                alunoNome: currentUser.nome,
                personalId: ficha.createdBy, // Link to the personal trainer
                texto: feedbackText,
                avaliacao: selectedEmoji,
                dataCriacao: new Date().toISOString(),
                estatisticas: {
                    tempoTotal: totalTime,
                    exerciciosConcluidos: trainingState.completedExercises,
                    totalExercicios: trainingState.totalExercises,
                    percentualConcluido: percentCompleted
                }
            };

            console.log(feedback);
            
            // Get existing feedbacks or create a new array
            const feedbacks = db.get('feedbacks') || [];
            
            // Add the new feedback
            feedbacks.push(feedback);
            
            // Save back to storage
            db.db['feedbacks'] = feedbacks;
            db._save();
            
            // Log the feedback for debugging
            console.log('Feedback saved:', feedback);
            
            // Close the modal
            feedbackModal.hide();
            
            // Reset the training state
            resetTrainingState();
        });
    }
}); 