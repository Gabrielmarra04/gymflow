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