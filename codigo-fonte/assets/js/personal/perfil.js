const alunos = [];
let indiceEditando = null;

// Função para calcular IMC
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

// Função para salvar no localStorage
function salvarAlunos() {
  localStorage.setItem('alunos', JSON.stringify(alunos));
}

// Função para carregar alunos do localStorage
function carregarAlunos() {
  const dadosSalvos = localStorage.getItem('alunos');
  if (dadosSalvos) {
    alunos.push(...JSON.parse(dadosSalvos));
    renderizarAlunos();
  }
}

// Função para renderizar alunos na tela
function renderizarAlunos() {
  const lista = document.getElementById('listaAlunos');
  lista.innerHTML = '';

  alunos.forEach((aluno, index) => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td class="text-start fw-semibold">${aluno.nome}</td>
      <td class="text-uppercase">${aluno.genero}</td>
      <td>${aluno.nivel}</td>
      <td>${aluno.idade} Anos</td>
      <td>${aluno.imc}</td>
      <td>
        <button class="btn btn-sm btn-warning me-2" onclick="editarAluno(${index})">Editar</button>
        <button class="btn btn-sm btn-danger" onclick="excluirAluno(${index})">
          <i class="bi-trash"></i>
        </button>
      </td>

    `;

    lista.appendChild(tr);
  });
}


// Função para excluir aluno
function excluirAluno(index) {
  if (confirm('Tem certeza que deseja excluir este aluno?')) {
    alunos.splice(index, 1);
    salvarAlunos();
    renderizarAlunos();
  }
}

// Função para editar aluno
function editarAluno(index) {
  const aluno = alunos[index];

  document.getElementById('nome').value = aluno.nome;
  document.getElementById('genero').value = aluno.genero;
  document.getElementById('idade').value = aluno.idade;
  document.getElementById('nivel').value = aluno.nivel;
  document.getElementById('altura').value = aluno.altura || '';
  document.getElementById('peso').value = aluno.peso || '';
  document.getElementById('resultadoIMC').value = aluno.imc;
  document.getElementById('usuario').value = aluno.usuario || '';
  document.getElementById('senha').value = aluno.senha || '';

  indiceEditando = index;

  // Mudar o texto do botão para "Salvar Edição"
  document.getElementById('btnSalvarAluno').textContent = 'Salvar Edição';
  document.getElementById('modalAlunoLabel').textContent = ('Editar Aluno');

  const modal = new bootstrap.Modal(document.getElementById('modalAluno'));
  modal.show();
}

// Botão Salvar (Cadastrar ou Editar)
document.getElementById('btnSalvarAluno').addEventListener('click', function() {
  const nome = document.getElementById('nome').value.trim();
  const genero = document.getElementById('genero').value;
  const idade = document.getElementById('idade').value;
  const nivel = document.getElementById('nivel').value;
  const altura = document.getElementById('altura').value;
  const peso = document.getElementById('peso').value;
  const imc = document.getElementById('resultadoIMC').value;
  const usuario = document.getElementById('usuario').value.trim();
  const senha = document.getElementById('senha').value.trim();

  if (!nome || !usuario || !senha) {
    alert('Preencha Nome, Usuário e Senha.');
    return;
  }

  const novoAluno = { nome, genero, idade, nivel, altura, peso, imc, usuario, senha };

  if (indiceEditando !== null) {
    alunos[indiceEditando] = novoAluno;
    indiceEditando = null;
  } else {
    alunos.push(novoAluno);
  }

  salvarAlunos();
  renderizarAlunos();

  const modal = bootstrap.Modal.getInstance(document.getElementById('modalAluno'));
  modal.hide();

  // Resetar campos
  document.querySelectorAll('#modalAluno input').forEach(input => input.value = '');
  document.querySelectorAll('#modalAluno select').forEach(select => select.selectedIndex = 0);

  // Resetar o botão para "Salvar"
  document.getElementById('btnSalvarAluno').textContent = 'Salvar';
});

// Carregar os alunos quando abrir a página
carregarAlunos();

const modalAluno = document.getElementById('modalAluno');

// Para fechar o modal e resetar o índice de edição evitando o BUG
modalAluno.addEventListener('hidden.bs.modal', function () {
  indiceEditando = null; // Resetar ao fechar o modal
  document.getElementById('btnSalvarAluno').textContent = 'Salvar'; // Voltar botão para "Salvar"
  
  // Também pode limpar o formulário se quiser
  document.querySelectorAll('#modalAluno input').forEach(input => input.value = '');
  document.querySelectorAll('#modalAluno select').forEach(select => select.selectedIndex = 0);
});