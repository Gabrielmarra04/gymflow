document.addEventListener('DOMContentLoaded', function() {
    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const exercicioId = urlParams.get('exercicio');
    const treinoId = urlParams.get('treino');

    // Elements
    const elements = {
        exercicioTitulo: document.getElementById('exercicio-titulo'),
        exercicioNome: document.getElementById('exercicio-nome'),
        exercicioImagem: document.getElementById('exercicio-imagem'),
        exercicioSeries: document.getElementById('exercicio-series'),
        exercicioCarga: document.getElementById('exercicio-carga'),
        exercicioDescanso: document.getElementById('exercicio-descanso'),
        exercicioInstrucoes: document.getElementById('exercicio-instrucoes'),
        treinoLink: document.getElementById('treino-link'),
        backButton: document.getElementById('back-button'),
        saveButton: document.querySelector('.save-button'),
        // New elements for carga editing
        editCargaBtn: document.getElementById('edit-carga-btn'),
        cargaInput: document.getElementById('carga-input'),
        confirmCargaBtn: document.getElementById('confirm-carga'),
        cancelCargaBtn: document.getElementById('cancel-carga'),
        cargaEditContainer: document.querySelector('.carga-edit-container'),
        cargaValue: document.getElementById('exercicio-carga')
    };

    // Initialize
    init();

    function init() {
        console.log('init');
        if (!exercicioId || !treinoId) {
            showError('Exercício não especificado ou inválido.');
            return;
        }
        console.log('init2');
        setupSaveButton();
        setupCargaEditing();
        loadExercicioDetails(exercicioId, treinoId);
        setupBackButton(treinoId);
        setupTreinoLink(treinoId);
    }

    function loadExercicioDetails(exercicioId, treinoId) {
        // Get current user from localStorage
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        if (!currentUser || !currentUser.id) {
            showError('Usuário não identificado. Por favor, faça login novamente.');
            return;
        }

        // Create GymFlowStorage instance
        const db = new GymFlowStorage('gymflow');
        
        // Get ficha
        const todasFichas = db.get('fichas') || [];
        const ficha = todasFichas.find(f => f.id === treinoId && f.alunoId === currentUser.id);
        console.log(ficha);
        console.log(todasFichas);

        if (!ficha) {
            showError('Treino não encontrado ou você não tem permissão para acessá-lo.');
            return;
        }

        console.log(ficha.exercicios);
        console.log(exercicioId);

        // Find exercicio
        const exercicio = ficha.exercicios?.find(e => e.exercicio_id === exercicioId);

        if (!exercicio) {
            showError('Exercício não encontrado.');
            return;
        }

        // Load annotation for this exercise and user
        const anotacoes = db.get('anotacoes') || [];
        const anotacao = anotacoes.find(a => 
            a.exercicioId === exercicioId && a.userId === currentUser.id
        );

        // Update UI with exercise details and annotation
        updateUI(exercicio, ficha.nome, anotacao?.texto || '');
    }

    function updateUI(exercicio, treinoNome, anotacao = '') {
       // Update title and breadcrumb
        elements.exercicioTitulo.textContent = exercicio.nome;
        elements.exercicioNome.textContent = exercicio.nome.toUpperCase();
        document.title = `GymFlow - ${exercicio.nome}`;

        // Update training name in breadcrumb
        if (elements.treinoLink) {
            elements.treinoLink.textContent = treinoNome.toUpperCase();
        }

        // Update image
        if (exercicio.imagem) {
            elements.exercicioImagem.src = exercicio.imagem;
            elements.exercicioImagem.alt = exercicio.nome;
        } else {
            elements.exercicioImagem.src = '../../../assets/img/exercicios/placeholder.jpg';
        }

        // Update meta information
        elements.exercicioSeries.textContent = exercicio.seriesReps || '3x12';
        // Remove 'kg' from display if it exists in the stored value
        const cargaValue = (exercicio.carga || '0.0').replace(' kg', '');
        elements.exercicioCarga.textContent = cargaValue;
        elements.exercicioDescanso.textContent = '01:00';

        // Update instructions/notes with saved annotation
        if (elements.exercicioInstrucoes) {
            elements.exercicioInstrucoes.value = anotacao;
        }
    }

    function setupTreinoLink(treinoId) {
        if (elements.treinoLink) {
            elements.treinoLink.href = `treino-detalhe.html?id=${treinoId}`;
        }
    }

    function setupBackButton(treinoId) {
        if (elements.backButton) {
            elements.backButton.href = `treino-detalhe.html?id=${treinoId}`;
        }
    }

    function setupSaveButton() {
        console.log('setupSaveButton');
        if (elements.saveButton && elements.exercicioInstrucoes) {
            elements.saveButton.addEventListener('click', saveNotes);
        }
    }

    function saveNotes() {
        console.log('saveNotes');
        const notes = elements.exercicioInstrucoes.value;
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        if (!currentUser || !currentUser.id) {
            showError('Usuário não identificado. Por favor, faça login novamente.');
            return;
        }

        const db = new GymFlowStorage('gymflow');
        
        // Save the annotation in the new 'anotacoes' table
        const anotacao = {
            exercicioId: exercicioId,
            userId: currentUser.id,
            texto: notes,
            dataCriacao: new Date().toISOString()
        };

        // Get existing annotations
        const anotacoes = db.get('anotacoes') || [];
        
        // Check if there's an existing annotation for this exercise and user
        const existingIndex = anotacoes.findIndex(a => 
            a.exercicioId === exercicioId && a.userId === currentUser.id
        );

        if (existingIndex !== -1) {
            // Update existing annotation
            anotacoes[existingIndex] = {
                ...anotacoes[existingIndex],
                texto: notes,
                dataAtualizacao: new Date().toISOString()
            };
        } else {
            // Add new annotation
            anotacoes.push(anotacao);
        }

        // Save back to storage
        db.db['anotacoes'] = anotacoes;
        db._save();

        // Show success message
        alert('Anotações salvas com sucesso!');
    }

    function setupCargaEditing() {
        if (!elements.editCargaBtn) return;

        elements.editCargaBtn.addEventListener('click', startCargaEdit);
        elements.confirmCargaBtn.addEventListener('click', saveCargaEdit);
        elements.cancelCargaBtn.addEventListener('click', cancelCargaEdit);
    }

    function startCargaEdit() {
        // Remove 'kg' if it exists in the stored value
        const currentValue = elements.cargaValue.textContent.replace(' kg', '').trim();
        elements.cargaInput.value = currentValue;
        elements.cargaValue.style.display = 'none';
        elements.cargaEditContainer.style.display = 'flex';
        elements.cargaInput.focus();
    }

    function cancelCargaEdit() {
        elements.cargaValue.style.display = 'block';
        elements.cargaEditContainer.style.display = 'none';
    }

    function saveCargaEdit() {
        const newValue = elements.cargaInput.value;
        
        if (!newValue || isNaN(newValue) || newValue < 0) {
            alert('Por favor, insira um valor válido para a carga.');
            return;
        }

        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        if (!currentUser || !currentUser.id) {
            showError('Usuário não identificado. Por favor, faça login novamente.');
            return;
        }

        const db = new GymFlowStorage('gymflow');
        const todasFichas = db.get('fichas') || [];
        const fichaIndex = todasFichas.findIndex(f => f.id === treinoId && f.alunoId === currentUser.id);

        if (fichaIndex === -1) {
            showError('Treino não encontrado ou você não tem permissão para acessá-lo.');
            return;
        }

        const exercicioIndex = todasFichas[fichaIndex].exercicios.findIndex(e => e.exercicio_id === exercicioId);


        if (exercicioIndex === -1) {
            showError('Exercício não encontrado.');
            return;
        }

        // Store the value with 'kg' in the database
        todasFichas[fichaIndex].exercicios[exercicioIndex].carga = `${newValue} kg`;

        // Save back to storage
        db.db['fichas'] = todasFichas;
        db._save();

        // Update UI without 'kg'
        elements.cargaValue.textContent = newValue;
        cancelCargaEdit();

        // Show success message
        alert('Carga atualizada com sucesso!');
    }

    function showError(message) {
        const container = document.querySelector('.exercise-content');
        if (container) {
            container.innerHTML = `<div class="alert alert-warning mt-4">${message}</div>`;
        }
    }
}); 