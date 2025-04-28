/*  
 CRUD - Create, Read, Update, Delete
CRUD EXERCICIOS  MELQUI 
*/

let db = new GymFlowStorage("gymflow"); // Cria uma nova instância do banco de dados


showListaExercicios(); // Chama a função para exibir a lista de exercícios ao carregar a página


/* salvar exercicio */
document.querySelector("#salvarExercicio").addEventListener("click", function () {
    
    let form_name_exercicio = document.querySelector("#form_name_exercicio");
    let form_name_grupo = document.querySelector("#form_name_grupo");

    if (form_name_exercicio.value == "" || form_name_grupo.value == "") {
       
        document.querySelector('.form-text-erro').style.opacity = "1"; // Exibe o erro
        setTimeout(function() {
            document.querySelector('.form-text-erro').style.opacity = "0"; 
        }, 2000);
      
      
    }
    else {
    
        db.insert("exercicios", { nome: form_name_exercicio.value, grupo: form_name_grupo.value  }); 
        form_name_exercicio.value = ""; // Limpa o campo de entrada
        form_name_grupo.value = ""; // Limpa o campo de entrada
        alert("Exercício salvo com sucesso!"); 
        document.getElementById('fecharModal').click();
        showListaExercicios(); // Atualiza a lista de exercícios exibida
 
    }
})

/* Atualizar exercicio */
document.querySelector("#atualizarExercicio").addEventListener("click", function () {
    
    let form_series_repeticao = document.querySelector("#form_series_repeticao");
    let form_carga = document.querySelector("#form_carga");
    let form_descanso = document.querySelector("#form_descanso");

    if (form_series_repeticao.value == "" || form_carga.value == "" || form_descanso.value == "") {
       
        document.querySelector('.form-text-erro').style.opacity = "1"; // Exibe o erro
        setTimeout(function() {
            document.querySelector('.form-text-erro').style.opacity = "0"; 
        }, 2000);
      
      
    }
    else {
       
        db.update("exercicios", 1, { series_repeticao: form_series_repeticao.value, carga : form_carga.value, descanso: form_descanso.value }); 
        form_series_repeticao.value = ""; 
        form_carga.value = ""; 
        form_descanso.value = ""; 
        alert("Exercício salvo com sucesso!"); 
        document.getElementById('fecharModal').click();
        showListaExercicios(); // Atualiza a lista de exercícios exibida
    }
})

function showListaExercicios () {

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
function showListaExerciciosFicha () {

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
                  <button class="btn-action-add"  data-bs-toggle="modal" data-bs-target="#updateExercicioModal" style=" font-size: 16px; " ><i class="bi bi-pencil-square"></i></i></button>
                  <button class="btn-action-add bgg-primary"  ><i class="bi bi-x"></i></button>
                </div>
            `; // Adiciona os dados do exercício ao item de lista
            tabela.appendChild(li); // Adiciona o item de lista à tabela
        });
    }
 
}
showListaExerciciosFicha(); // Chama a função para exibir a lista de exercícios ao carregar a página
/*  
 CRUD - Create, Read, Update, Delete
FIM CRUD EXERCICIOS  MELQUI 
*/
