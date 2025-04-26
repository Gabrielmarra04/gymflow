function calcularIMC() {
  const altura = parseFloat(document.getElementById('altura').value.replace(',', '.')) / 100;
  const peso = parseFloat(document.getElementById('peso').value.replace(',', '.'));

  if (isNaN(altura) || isNaN(peso) || altura === 0) {
    document.getElementById('resultadoIMC').value = '';
    return;
  } 

  const imc = peso / (altura * altura);
  let classificacao = '';

  if (imc < 18.6) classificacao = 'Abaixo do peso';
  else if (imc < 25) classificacao = 'Normal';
  else if (imc < 30) classificacao = 'Sobrepeso';
  else classificacao = 'Obesidade';

  document.getElementById('resultadoIMC').value = classificacao;
}

window.onload = calcularIMC;

const alunos = [];

  document.getElementById('btnSalvarAluno').addEventListener('click', function() {
    const nome = document.getElementById('nome').value;
    const genero = document.getElementById('genero').value;
    const idade = document.getElementById('idade').value;
    const nivel = document.getElementById('nivel').value;
    const imc = document.getElementById('resultadoIMC').value;

    // Salvar no array
    alunos.push({ nome, genero, idade, nivel, imc });

    // Atualizar lista
    renderizarAlunos();

    // Fechar o modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('modalAluno'));
    modal.hide();

    // Limpar campos
    document.querySelectorAll('#modalAluno input').forEach(input => input.value = '');
    document.querySelectorAll('#modalAluno select').forEach(select => select.selectedIndex = 0);
  });

  function renderizarAlunos() {
    const lista = document.getElementById('listaAlunos');
    lista.innerHTML = '';

    alunos.forEach((aluno, index) => {
      const li = document.createElement('li');
      li.className = 'list-group-item';
      li.textContent = `${aluno.nome} - ${aluno.genero} - ${aluno.idade} anos - ${aluno.nivel} - IMC: ${aluno.imc}`;
      lista.appendChild(li);
    });
  }
