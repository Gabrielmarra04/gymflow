/**
 * @file treino.js
 * @description Este arquivo contém as operações CRUD para gerenciar exercícios no aplicativo GymFlow.
 * Inclui funcionalidades para criar, ler, atualizar e excluir exercícios, além de atualizar dinamicamente a interface do usuário.
 * 
 * @author Melqui
 *
 * @requires GymFlowStorage - Classe de armazenamento personalizada para gerenciar os dados do aplicativo.
 * @requires bootstrap.Modal - Biblioteca de modais do Bootstrap para manipulação de modais.
 * 
 * @see https://getbootstrap.com/docs/5.0/components/modal/ - Documentação do Modal do Bootstrap
 * 
 * @todo Adicionar tratamento de erros para operações no banco de dados.
 * @todo Refatorar código repetitivo em funções reutilizáveis.
 * @todo Melhorar a acessibilidade para interações com modais.
 */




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

        db.insert("exercicios", { nome: form_name_exercicio.value, grupo: form_name_grupo.value });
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
    // O botão que disparou o modal
    const button = event.relatedTarget;
    // Obtém o ID do exercício a partir do atributo data-id
    const exercicioId = button.getAttribute('data-id');

    // Busca os dados do exercício no banco de dados (exemplo)
    const exercicio = db.get("exercicios").find(ex => ex.id == exercicioId); // Encontra o exercício correspondente ao ID  
    
    document.querySelector("#form_id_exercicio").value = exercicio.id; // Preenche o campo oculto com o ID do exercício
    document.querySelector("#form_name_exercicio").value = exercicio.nome || ''; // Preenche o campo de nome do exercício
    document.querySelector("#form_series_repeticao").value = exercicio.series_repeticao || ''; // Preenche o campo de séries e repetições
    document.querySelector("#form_carga").value = exercicio.carga || ''; // Preenche o campo de carga
    document.querySelector("#form_descanso").value = exercicio.descanso || ''; // Preenche o campo de descanso 

});

/* Atualizar exercicio */
document.querySelector("#atualizarExercicio").addEventListener("click", function () {
    let form_id_exercicio = document.querySelector("#form_id_exercicio").value; // Obtém o ID do exercício a ser atualizado
    let form_series_repeticao = document.querySelector("#form_series_repeticao");
    let form_carga = document.querySelector("#form_carga");
    let form_descanso = document.querySelector("#form_descanso");

    if (form_series_repeticao.value == "" || form_carga.value == "" || form_descanso.value == "") {

        document.querySelector('.form-text-erro').style.opacity = "1"; // Exibe o erro
        setTimeout(function () {
            document.querySelector('.form-text-erro').style.opacity = "0";
        }, 2000);


    }
    else {

        db.update("exercicios", form_id_exercicio, { series_repeticao: form_series_repeticao.value, carga: form_carga.value, descanso: form_descanso.value });
        form_series_repeticao.value = "";
        form_carga.value = "";
        form_descanso.value = "";
        alert("Exercício salvo com sucesso!");
        bootstrap.Modal.getInstance(updateExercicioModal).hide();
       // document.getElementById('fecharModal').click();
        showListaExercicios(); // Atualiza a lista de exercícios exibida
        showListaExerciciosFicha()
    }
})

/* Deletar exercicio */
function deleteExercicio(id) {
    if (confirm("Você tem certeza que deseja excluir este exercício?")) { // Confirmação antes de excluir
        db.delete("exercicios", id); // Chama a função de exclusão do banco de dados
        showListaExercicios(); // Atualiza a lista de exercícios exibida
        showListaExerciciosFicha()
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
            li.innerHTML = `
                <div class="item-icon">
                    <img src="../../assets/img/treinos/subindo.png" alt="Exercício">
                </div>
                <div class="item-title">
                    <span>${exercicio.nome}</span>
                    <span>Grupo Muscular: ${exercicio.grupo}</span>
                </div>
                <div class="item-actions">
                    <button class="btn-action-add bgg-primary" style="font-size: 16px;" data-id="${exercicio.id}" onclick="deleteExercicio('${exercicio.id}')">
                        <i class="bi bi-trash3"></i>
                    </button>
                    <button class="btn-action-add">
                        <i class="bi bi-plus"></i>
                    </button>
                </div>
            `; // Adiciona os dados do exercício ao item de lista
            tabela.appendChild(li); // Adiciona o item de lista à tabela
        });
    }
}
function showListaExerciciosFicha() {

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
                    <img src="../../assets/img/treinos/subindo.png" alt="Exercício">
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
showListaExercicios(); // Chama a função para exibir a lista de exercícios ao carregar a página

/*  
 * FIM CRUD EXERCÍCIOS - Código desenvolvido por Melqui
 */
