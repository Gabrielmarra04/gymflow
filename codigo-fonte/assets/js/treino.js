/*  
 CRUD - Create, Read, Update, Delete
CRUD EXERCICIOS  MELQUI 
*/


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
        let db = new GymFlowStorage("gymflow"); 
        db.insert("exercicios", { nome: form_name_exercicio.value, grupo: form_name_grupo.value  }); 
        form_name_exercicio.value = ""; // Limpa o campo de entrada
        form_name_grupo.value = ""; // Limpa o campo de entrada
        alert("Exercício salvo com sucesso!"); 
        document.getElementById('fecharModal').click();
        //window.location.reload();
    }
})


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
        let db = new GymFlowStorage("gymflow"); 
        db.insert("exercicios", { nome: form_name_exercicio.value, grupo: form_name_grupo.value  }); 
        form_name_exercicio.value = ""; // Limpa o campo de entrada
        form_name_grupo.value = ""; // Limpa o campo de entrada
        alert("Exercício salvo com sucesso!"); 
        document.getElementById('fecharModal').click();
        //window.location.reload();
    }
})




/*  
 CRUD - Create, Read, Update, Delete
FIM CRUD EXERCICIOS  MELQUI 
*/
