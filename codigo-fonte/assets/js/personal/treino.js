


let db = new GymFlowStorage("gymflow"); // Cria uma nova instância do banco de dados

novoExercicioModal = document.getElementById('novoExercicioModal'); // Seleciona o modal de novo exercício
/* salvar exercicio */
document.querySelector("#salvarExercicio").addEventListener("click", function () {

    let form_name_exercicio = document.querySelector("#form_name_exercicio");
    let form_name_grupo = document.querySelector("#form_name_grupo");

    if (form_name_exercicio.value == "" || form_name_grupo.value == "") {
        document.querySelector('.form-text-erro').style.opacity = "1"; // Exibe o erro
        setTimeout(function () {
            document.querySelector('.form-text-erro').style.opacity = "0";
        }, 2000);


    }
    else {

        db.insert("exercicios", { 
            nome: form_name_exercicio.value, 
            grupo: form_name_grupo.value,
            imagem: "../../../assets/img/treinos/subindo.png" // Default image path
        });
        form_name_exercicio.value = ""; // Limpa o campo de entrada
        form_name_grupo.value = ""; // Limpa o campo de entrada
        alert("Exercício salvo com sucesso!");
        // Fecha o modal
        bootstrap.Modal.getInstance(novoExercicioModal).hide(); // Fecha o modal de adicionar exercício
       
        showListaExercicios(); // Atualiza a lista de exercícios exibida

    }
})

// Evento para monitorar o modal com id updateExercicioModal e capturar o data-id do botão que o disparou
const updateExercicioModal = document.getElementById('updateExercicioModal');
updateExercicioModal.addEventListener('show.bs.modal', function (event) {
    const button = event.relatedTarget;
    const exercicioId = button.getAttribute('data-id');
    
    // Verifica se está editando da lista geral OU da ficha
    const exercicioGeral = db.get("exercicios").find(ex => ex.id == exercicioId);
    const exercicioFicha = exerciciosNaFicha.find(ex => ex.id == exercicioId);
    
    exercicioEditando = exercicioFicha ? 'ficha' : 'geral';
    
    // Preenche o modal com os dados
    document.querySelector("#form_id_exercicio").value = exercicioId;
    if (exercicioFicha) {
        document.querySelector("#form_series_repeticao").value = exercicioFicha.seriesReps || '';
        document.querySelector("#form_carga").value = exercicioFicha.carga || '';
        document.querySelector("#form_descanso").value = exercicioFicha.descanso || '';
    } else if (exercicioGeral) {
        document.querySelector("#form_series_repeticao").value = exercicioGeral.series_repeticao || '';
        document.querySelector("#form_carga").value = exercicioGeral.carga || '';
        document.querySelector("#form_descanso").value = exercicioGeral.descanso || '';
    }
});

/* Atualizar exercicio */
document.querySelector("#atualizarExercicio").addEventListener("click", function() {
    const exercicioId = document.querySelector("#form_id_exercicio").value;
    const seriesReps = document.querySelector("#form_series_repeticao").value;
    const carga = document.querySelector("#form_carga").value;
    const descanso = document.querySelector("#form_descanso").value;

    if (!seriesReps || !carga || !descanso) {
        document.querySelector('.form-text-erro').style.opacity = "1";
        setTimeout(() => document.querySelector('.form-text-erro').style.opacity = "0", 2000);
        return;
    }

    // Atualiza o exercício na ficha
    const exercicioIndex = exerciciosNaFicha.findIndex(ex => ex.id == exercicioId);
    if (exercicioIndex !== -1) {
        exerciciosNaFicha[exercicioIndex] = {
            ...exerciciosNaFicha[exercicioIndex],
            seriesReps,
            carga,
            descanso
        };
        atualizarFichaTreinamento();
    }

    bootstrap.Modal.getInstance(updateExercicioModal).hide();
});




class Fichas {

    constructor() {

        this.dias = [];
        this.user_id = "";
        this.dataCriacao = new Date().toLocaleDateString();
        this.exercicios = [];
    }


    updateInputDias() {
        const form_input_dias = document.querySelector("#form_input_dias");

        if (this.dias.length > 0) {
            form_input_dias.innerText = this.dias.join(", "); // Atualiza o valor do input oculto com os dias selecionados
        } else {
            form_input_dias.innerText = "Dias"; // Limpa o valor do input oculto se nenhum dia estiver selecionado
        }

    }
    adicionarExercicio(exercicio_id) {
        this.exercicios.push({
            exercicio_id: exercicio_id,
            instrucoes: {
                seriesReps: "3x10", // Valor padrão
                carga: "10kg",      // Valor padrão
                descanso: "1:00"    // Valor padrão
            },

        });

        this.listarExercicios();

    }
    removerExercicio(exercicio_id) {
        this.exercicios = this.exercicios.filter(ex => ex.id !== exercicioId);
    }
    atualizarExercicio(exercicio_id, dadosAtualizados) {
        const index = this.exercicios.findIndex(ex => ex.id === exercicioId);
        if (index !== -1) {
            this.exercicios[index] = { ...this.exercicios[index], ...dadosAtualizados };
        }
    }
    listarExercicios() {

        const listaFicha = document.querySelector("#lista-exercicios-ficha");
        listaFicha.innerHTML = "";

        if (this.exercicios.length === 0) {
            listaFicha.innerHTML = "<li class='list-item'><div class='item-title'><span>Nenhum exercício na ficha</span></div></li>";
            return;
        }

        this.exercicios.forEach(data => {
            let exercicio = db.getById("exercicios", data.exercicio_id);
            if (!exercicio) {
                console.error(`Exercício com ID ${exercicio.exercicio_id} não encontrado.`);
                return;
            }

            const li = document.createElement("li");
            li.className = "list-item";
            li.innerHTML = `
                <div class="item-icon">
                    <img src="../../../assets/img/treinos/subindo.png" alt="Exercício">
                </div>
                <div class="item-title">
                    <span>${exercicio.nome}</span>
                    <span>Grupo Muscular: ${exercicio.grupo}</span>
                    <small>Séries: ${data.instrucoes.seriesReps} | Carga: ${data.instrucoes.carga} | Descanso: ${data.instrucoes.descanso}</small>
                </div>
                <div class="item-actions">
                    <button class="btn-action-add" data-bs-toggle="modal" 
                        data-bs-target="#updateExercicioModal" data-id="${data.instrucoes.exercicio_id}" 
                        style="font-size:16px;">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn-action-add bgg-primary" onclick="removerDaFicha('${data.instrucoes.exercicio_id}')">
                        <i class="bi bi-x"></i>
                    </button>
                </div>
            `;
            listaFicha.appendChild(li);
        });
    }
    salvarFicha() {
        document.querySelector("#form_nome_ficha").value;
    }

}


const ficha = new Fichas(); // Cria uma nova instância da classe Fichas
document.querySelectorAll('.form_option_day').forEach(option => {
    option.addEventListener('click', function () {
        const dia = this.getAttribute('data-value'); // Obtém o dia selecionado

        if (this.checked) {
            ficha.dias.push(dia); // Adiciona o dia à lista de dias
        } else {
            ficha.dias = ficha.dias.filter(d => d !== dia); // Remove o dia da lista de dias    
        }
        ficha.updateInputDias(); // Atualiza o input oculto com os dias selecionados

    });
});

document.querySelectorAll('.btn-add-exercicio-ficha').forEach(button => {
    button.addEventListener('click', function () {
        const exercicioId = this.getAttribute('data-id'); // Obtém o ID do exercício

        if (!ficha.exercicios.some(ex => ex.exercicio_id === exercicioId)) {
            ficha.adicionarExercicio(exercicioId); // Adiciona o exercício à ficha
            alert("Exercício adicionado à ficha!"); // Exibe mensagem de sucesso
        } else {
            alert("Este exercício já está na ficha!"); // Exibe mensagem de erro
        }

    });
});


/* Deletar exercicio */
function deleteExercicio(id) {
    if (confirm("Você tem certeza que deseja excluir este exercício?")) { // Confirmação antes de excluir
        db.delete("exercicios", id); // Chama a função de exclusão do banco de dados
        showListaExercicios(); // Atualiza a lista de exercícios exibida
  
        alert("Exercício excluído com sucesso!"); // Exibe mensagem de sucesso      
    }
}

function showListaExercicios() {

    let listaExercicios = db.get("exercicios"); // Obtém a lista de exercícios do banco de dados
    let tabela = document.querySelector("#lista-exercicios"); // Seleciona a tabela onde os exercícios serão exibidos
    tabela.innerHTML = ""; // Limpa o conteúdo da tabela

    if (listaExercicios.length == 0) {
        tabela.innerHTML = "<li class='list-item'><div class='item-title'><span>Nenhum exercício encontrado</span></div></li>"; // Exibe mensagem se não houver exercícios
    } else {
        listaExercicios.forEach(exercicio => { // Itera sobre cada exercício na lista
            let li = document.createElement("li"); // Cria um novo item de lista
            li.className = "list-item"; // Adiciona a classe ao item de lista
            // TODO: usar imagem correta
            li.innerHTML = `
                <div class="item-icon">
                    <img src="../../../assets/img/treinos/subindo.png" alt="Exercício">
                </div>
                <div class="item-title">
                    <span>${exercicio.nome}</span>
                    <span>Grupo Muscular: ${exercicio.grupo}</span>
                </div>
                <div class="item-actions">
                    <button class="btn-action-add bgg-primary" style="font-size: 16px;" data-id="${exercicio.id}" onclick="deleteExercicio('${exercicio.id}')">
                        <i class="bi bi-trash3"></i>
                    </button>
                         <button class="btn-action-add" onclick="adicionarNaFicha('${exercicio.id}')">
                        <i class="bi bi-plus"></i>
                    </button>
                </div>
            `; // Adiciona os dados do exercício ao item de lista
            tabela.appendChild(li); // Adiciona o item de lista à tabela
        });
    }
}
/*function showListaExerciciosFicha() {

    let listaExercicios = db.get("exercicios"); // Obtém a lista de exercícios do banco de dados
    let tabela = document.querySelector("#lista-exercicios-ficha"); // Seleciona a tabela onde os exercícios serão exibidos
    tabela.innerHTML = ""; // Limpa o conteúdo da tabela

    if (listaExercicios.length == 0) {
        tabela.innerHTML = "<li class='list-item'><div class='item-title'><span>Nenhum exercício encontrado</span></div></li>"; // Exibe mensagem se não houver exercícios
    } else {
        listaExercicios.forEach(exercicio => { // Itera sobre cada exercício na lista
            let li = document.createElement("li"); // Cria um novo item de lista
            li.className = "list-item"; // Adiciona a classe ao item de lista
            li.innerHTML = `
                <div class="item-icon">
                    <img src="../../../assets/img/treinos/subindo.png" alt="Exercício">
                </div>
                <div class="item-title">
                    <span>${exercicio.nome}</span>
                    <span>Grupo Muscular: ${exercicio.grupo}</span>
                </div>
                <div class="item-actions">
                  <button class="btn-action-add"  data-bs-toggle="modal" data-bs-target="#updateExercicioModal" data-id="${exercicio.id}"  style=" font-size: 16px; " ><i class="bi bi-pencil-square"></i></i></button>
                  <button class="btn-action-add bgg-primary"  ><i class="bi bi-x"></i></button>
                </div>
            `; // Adiciona os dados do exercício ao item de lista
            tabela.appendChild(li); // Adiciona o item de lista à tabela
        });
    }

}
showListaExerciciosFicha(); // Chama a função para exibir a lista de exercícios ao carregar a página
*/
showListaExercicios(); // Chama a função para exibir a lista de exercícios ao carregar a página

/*  
 * FIM CRUD EXERCÍCIOS - Melqui
 */

/* ADIÇAO FUNCÓES FICHA DE TREINAMENTO*/ 
// Variável global para armazenar os exercícios da ficha
let exerciciosNaFicha = [];
let exercicioEditando = null;

// Função para adicionar exercício na ficha
function adicionarNaFicha(exercicioId) {
    const exercicio = db.get("exercicios").find(ex => ex.id == exercicioId);
    
    if (exercicio) {
        // Verifica se o exercício já está na ficha
        if (!exerciciosNaFicha.some(ex => ex.id === exercicioId)) {
            exerciciosNaFicha.push({
                ...exercicio,
                seriesReps: "3x10", // Valor padrão
                carga: "10kg",      // Valor padrão
                descanso: "1:00"    // Valor padrão
            });
            atualizarFichaTreinamento();
            alert(`${exercicio.nome} adicionado à ficha!`);
        } else {
            alert("Este exercício já está na ficha!");
        }
    }
}

// Função para atualizar a exibição da ficha
function atualizarFichaTreinamento() {
    const listaFicha = document.querySelector("#lista-exercicios-ficha");
    listaFicha.innerHTML = "";

    if (exerciciosNaFicha.length === 0) {
        listaFicha.innerHTML = "<li class='list-item'><div class='item-title'><span>Nenhum exercício na ficha</span></div></li>";
        return;
    }

    exerciciosNaFicha.forEach(exercicio => {
        const li = document.createElement("li");
        li.className = "list-item";
        li.innerHTML = `
            <div class="item-icon">
                <img src="${exercicio.imagem}" alt="Exercício">
            </div>
            <div class="item-title">
                <span>${exercicio.nome}</span>
                <span>Grupo Muscular: ${exercicio.grupo}</span>
                <small>Séries: ${exercicio.seriesReps} | Carga: ${exercicio.carga} | Descanso: ${exercicio.descanso}</small>
            </div>
            <div class="item-actions">
                <button class="btn-action-add" data-bs-toggle="modal" 
                    data-bs-target="#updateExercicioModal" data-id="${exercicio.id}" 
                    style="font-size:16px;">
                    <i class="bi bi-pencil-square"></i>
                </button>
                <button class="btn-action-add bgg-primary" onclick="removerDaFicha('${exercicio.id}')">
                    <i class="bi bi-x"></i>
                </button>
            </div>
        `;
        listaFicha.appendChild(li);
    });
}


// Função para remover exercício da ficha
function removerDaFicha(exercicioId) {
    if (confirm("Remover este exercício da ficha?")) {
        exerciciosNaFicha = exerciciosNaFicha.filter(ex => ex.id !== exercicioId);
        atualizarFichaTreinamento();
    }
}

// Inicializa a ficha quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    atualizarFichaTreinamento();
});

// Função para salvar a ficha (atualizada)
function salvarConfigFicha() {
    console.log("Função salvarConfigFicha do treino.js foi chamada");
    
    // Obter os dados da ficha
    const nomeFicha = document.getElementById('nomeFicha').value;
    console.log("Valor do campo nomeFicha:", nomeFicha);
    
    const userId = document.getElementById('id_user').value;
    console.log("Valor do campo id_user:", userId);
    
    const diasSelecionados = document.getElementById('id_dias').value;
    console.log("Valor do campo id_dias:", diasSelecionados);
    
    // Verificar se o elemento nomeFicha existe
    console.log("Elemento nomeFicha:", document.getElementById('nomeFicha'));
    
    // Validações básicas
    if (!nomeFicha) {
        console.log("Nome da ficha não foi preenchido");
        alert('Digite um nome para a ficha de treino');
        return;
    }
    
    if (!userId) {
        alert('Selecione um aluno para esta ficha de treino');
        return;
    }
    
    if (!diasSelecionados) {
        alert('Selecione pelo menos um dia da semana para o treino');
        return;
    }
    
    if (exerciciosNaFicha.length === 0) {
        alert('Adicione pelo menos um exercício à ficha de treino');
        return;
    }
    
    // Obter informações sobre os dias selecionados
    const diasCheckboxes = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
    const diasCompletos = {
        'seg': 'Segunda',
        'ter': 'Terça',
        'qua': 'Quarta',
        'qui': 'Quinta',
        'sex': 'Sexta',
        'sab': 'Sábado',
        'dom': 'Domingo'
    };
    
    const diasArray = diasSelecionados.split(',');
    const diasTexto = diasArray.map(dia => diasCompletos[dia]).join(', ');
    
    // Criar objeto de ficha de treino
    const novaFicha = {
        nome: nomeFicha,
        alunoId: userId,
        alunoNome: document.getElementById('nome_user').textContent,
        diasSemana: diasArray,
        diasTexto: diasTexto,
        exercicios: [...exerciciosNaFicha],
        dataCriacao: new Date().toLocaleDateString(),
        createdBy: 'personal'
    };
    
    // Salvar no banco de dados
    db.insert("fichas", novaFicha);
    
    console.log('Ficha salva:', novaFicha);
    alert(`Ficha "${nomeFicha}" foi salva com sucesso!`);
    
    // Limpar o formulário após salvar
    limparFormularioFicha();
}

// Função para limpar o formulário de ficha
function limparFormularioFicha() {
    // Limpar campos
    document.getElementById('nomeFicha').value = '';
    document.getElementById('id_user').value = '';
    document.getElementById('nome_user').textContent = 'Usuario';
    document.getElementById('id_dias').value = '';
    document.getElementById('nome_dias').textContent = 'Dias';
    
    // Desmarcar todos os checkboxes
    const diasCheckboxes = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
    diasCheckboxes.forEach(dia => {
        const checkbox = document.getElementById(dia);
        if (checkbox) checkbox.checked = false;
    });
    
    // Limpar lista de exercícios
    exerciciosNaFicha = [];
    atualizarFichaTreinamento();
}

// Função para visualizar fichas
function visualizarFichas() {
    const fichas = db.get("fichas");
    if (fichas.length === 0) {
        alert('Nenhuma ficha salva ainda!');
        return;
    }
    
    let mensagem = "Fichas salvas:\n\n";
    fichas.forEach((ficha, index) => {
        mensagem += `▶ ${ficha.nome} (${ficha.dias})\n`;
        mensagem += `   📅 Criada em: ${ficha.dataCriacao || 'Data não informada'}\n`;
        mensagem += `   💪 Exercícios: ${ficha.exercicios?.length || 0}\n\n`;
    });
    
    // Cria um modal para exibir as fichas
    const modalHTML = `
        <div class="modal fade" id="visualizarFichasModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content modal_container">
                    <div class="modal-body">
                        <fieldset class="fieldset">
                            <legend>Fichas Salvas</legend>
                            <div style="max-height: 300px; overflow-y: auto;">
                                ${fichas.map(ficha => `
                                    <div class="mb-3 p-2 border-bottom">
                                        <h5>${ficha.nome}</h5>
                                        <small>Dias: ${ficha.dias}</small><br>
                                        <small>Exercícios: ${ficha.exercicios?.length || 0}</small>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="modal-footer mt-3">
                                <button type="button" class="tema-botao" data-bs-dismiss="modal">Fechar</button>
                            </div>
                        </fieldset>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Adiciona o modal ao DOM
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);
    
    // Mostra o modal
    const modal = new bootstrap.Modal(document.getElementById('visualizarFichasModal'));
    modal.show();
    
    // Remove o modal do DOM quando fechado
    document.getElementById('visualizarFichasModal').addEventListener('hidden.bs.modal', function() {
        document.body.removeChild(modalContainer);
    });
}