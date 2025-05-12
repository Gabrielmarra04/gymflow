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
      <td class="text-start fw-semibold">
  ${aluno.nome} ${aluno.tipo === 'personal' ? '<span class="badge bg-info ms-1">PERSONAL</span>' : ''}
</td>
      <td class="text-uppercase">${aluno.tipo === 'personal' ? '-' : aluno.genero}</td>
      <td>${aluno.tipo === 'personal' ? '-' : aluno.nivel}</td>
      <td>${aluno.idade} Anos</td>
      <td>${aluno.tipo === 'personal' ? '-' : aluno.imc}</td>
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
  const pessoa = alunos[index];
  indiceEditando = index;

  if (pessoa.tipo === 'personal') {
    // Preencher modal de Personal
    document.getElementById('nomePersonal').value = pessoa.nome;
    document.getElementById('idadePersonal').value = pessoa.idade;
    document.getElementById('usuarioPersonal').value = pessoa.usuario;
    document.getElementById('senhaPersonal').value = pessoa.senha;

    document.getElementById('modalPersonalLabel').textContent = 'Editar Personal';
    document.getElementById('btnSalvarPersonal').textContent = 'Salvar Edição';

    const modal = new bootstrap.Modal(document.getElementById('modalPersonal'));
    modal.show();
  } else {
    // Preencher modal de Aluno
    document.getElementById('nome').value = pessoa.nome;
    document.getElementById('genero').value = pessoa.genero;
    document.getElementById('idade').value = pessoa.idade;
    document.getElementById('nivel').value = pessoa.nivel;
    document.getElementById('altura').value = pessoa.altura || '';
    document.getElementById('peso').value = pessoa.peso || '';
    document.getElementById('resultadoIMC').value = pessoa.imc || '';
    document.getElementById('usuario').value = pessoa.usuario;
    document.getElementById('senha').value = pessoa.senha;

    document.getElementById('modalAlunoLabel').textContent = 'Editar Aluno';
    document.getElementById('btnSalvarAluno').textContent = 'Salvar Edição';

    const modal = new bootstrap.Modal(document.getElementById('modalAluno'));
    modal.show();
  }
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
  const tipoDeConta = 'aluno';
  const id = crypto.randomUUID();

  if (!nome || !usuario || !senha) {
    alert('Preencha Nome, Usuário e Senha.');
    return;
  }

  const novoAluno = { id, nome, genero, idade, nivel, altura, peso, imc, usuario, senha, tipoDeConta };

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

function abrirModalPersonal() {
  const modal = new bootstrap.Modal(document.getElementById('modalPersonal'));
  modal.show();
}
// Botão Salvar Personal
document.getElementById('btnSalvarPersonal').addEventListener('click', function () {
  const nome = document.getElementById('nomePersonal').value.trim();
  const idade = document.getElementById('idadePersonal').value;
  const usuario = document.getElementById('usuarioPersonal').value.trim();
  const senha = document.getElementById('senhaPersonal').value.trim();
  const id = crypto.randomUUID();

  if (!nome || !usuario || !senha) {
    alert('Preencha Nome, Usuário e Senha.');
    return;
  }

  const novoPersonal = { id, nome, idade, usuario, senha, tipo: 'personal' };

  if (indiceEditando !== null) {
    alunos[indiceEditando] = novoPersonal;
    indiceEditando = null;
  } else {
    alunos.push(novoPersonal);
  }

  salvarAlunos();
  renderizarAlunos();

  const modal = bootstrap.Modal.getInstance(document.getElementById('modalPersonal'));
  modal.hide();

  // Resetar campos
  document.querySelectorAll('#modalPersonal input').forEach(input => input.value = '');
  document.getElementById('btnSalvarPersonal').textContent = 'Salvar';
  document.getElementById('modalPersonalLabel').textContent = 'Cadastrar Personal';
});

// Modal de Personal - resetar ao fechar
document.getElementById('modalPersonal').addEventListener('hidden.bs.modal', function () {
  indiceEditando = null;
  document.querySelectorAll('#modalPersonal input').forEach(input => input.value = '');
  document.getElementById('btnSalvarPersonal').textContent = 'Salvar';
  document.getElementById('modalPersonalLabel').textContent = 'Cadastrar Personal';
});
