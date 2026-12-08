const URL_API = "https://dog.ceo/api/breeds/image/random";

// Elementos da tela
const carta = document.querySelector("#carta");
const foto = document.querySelector("#foto");
const raca = document.querySelector("#raca");
const raridade = document.querySelector("#raridade");
const mensagem = document.querySelector("#mensagem");
const botao = document.querySelector("#botao");

// TODO 1: busca um cachorro na API e retorna a URL da imagem.
async function buscarCachorro() {
  try {
    const resposta = await fetch(URL_API, {
      signal: AbortSignal.timeout(8000)
    });

    if (!resposta.ok) {
      throw new Error("Erro ao buscar cachorro. Tente novamente.");
    }

    const dados = await resposta.json();

    if (dados.status !== "success") {
      throw new Error("A API não retornou uma imagem válida.");
    }

    return dados.message;
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      throw new Error("A busca demorou demais. Tente novamente.");
    }
    throw new Error("Não foi possível buscar o cachorro: " + error.message);
  }
}

// TODO 2: descobre a raça a partir da URL da imagem.
function extrairRaca(url) {
  const partes = url.split("/");
  const nomeRaca = partes[4];
  const racaPartes = nomeRaca.split("-");

  if (racaPartes.length > 1) {
    return `${racaPartes[0]} (${racaPartes.slice(1).join(" ")})`;
  }

  return racaPartes[0];
}

// TODO 3: sorteia a raridade conforme as chances definidas.
function sortearRaridade() {
  const random = Math.random();

  if (random < 0.70) {
    return { classe: "comum", nome: "Comum" };
  } else if (random < 0.90) {
    return { classe: "raro", nome: "Raro" };
  } else if (random < 0.98) {
    return { classe: "epico", nome: "Épico" };
  } else {
    return { classe: "lendario", nome: "Lendário" };
  }
}

// Espera a imagem carregar antes de revelar a carta.
function carregarImagem(url) {
  return new Promise((resolve, reject) => {
    foto.onload = () => resolve();
    foto.onerror = () => reject(new Error("A imagem não carregou."));
    foto.src = url;
  });
}

// TODO 4: reúne as funções para abrir o pacote.
async function abrirPacote() {
  botao.disabled = true;
  carta.className = "carta fechada abrindo";
  mensagem.textContent = "Abrindo seu pacote...";

  try {
    const url = await buscarCachorro();
    const racaTexto = extrairRaca(url);
    const raridadeInfo = sortearRaridade();

    await carregarImagem(url);

    foto.alt = `Cachorro da raça ${racaTexto}`;
    raca.textContent = racaTexto;
    raridade.textContent = raridadeInfo.nome;
    carta.className = `carta revelada ${raridadeInfo.classe}`;
    mensagem.textContent = "Parabéns! Você encontrou um cachorro!";
  } catch (error) {
    mensagem.textContent = "Ops! Algo deu errado: " + error.message;
    carta.className = "carta fechada";
    foto.removeAttribute("src");
  } finally {
    botao.disabled = false;
  }
}

// Faz o botão executar a função ao ser clicado.
botao.addEventListener("click", abrirPacote);
