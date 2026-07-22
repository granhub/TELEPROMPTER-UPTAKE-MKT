const CONFIGURACAO_AGENCIA = {
  nome: "UpTake MKT",
  logo: "IDENTIDADE VISUAL UPTAKE MKT.png"
};

const $ = seletor => document.querySelector(seletor);

const e = {
  vinhetaAbertura: $("#vinhetaAbertura"),
  vinhetaContagem: $("#vinhetaContagem"),
  numeroContagem: $("#numeroContagem"),
  textoContagem: $("#textoContagem"),
  nomeAgenciaAbertura: $("#nomeAgenciaAbertura"),
  nomeAgenciaCabecalho: $("#nomeAgenciaCabecalho"),

  tituloRoteiro: $("#tituloRoteiro"),
  campoRoteiro: $("#campoRoteiro"),
  textoTeleprompter: $("#textoTeleprompter"),
  palco: $("#palco"),
  palcoCard: $("#palcoCard"),

  botaoIniciar: $("#botaoIniciar"),
  botaoPausar: $("#botaoPausar"),
  botaoReiniciar: $("#botaoReiniciar"),
  botaoTelaCheia: $("#botaoTelaCheia"),
  botaoSalvarProjeto: $("#botaoSalvarProjeto"),
  botaoSalvarRoteiro: $("#botaoSalvarRoteiro"),
  botaoNovoRoteiro: $("#botaoNovoRoteiro"),

  controleVelocidade: $("#controleVelocidade"),
  valorVelocidade: $("#valorVelocidade"),
  tempoContagem: $("#tempoContagem"),
  efeitoTexto: $("#efeitoTexto"),
  tamanhoFonte: $("#tamanhoFonte"),
  valorTamanhoFonte: $("#valorTamanhoFonte"),
  alturaLinha: $("#alturaLinha"),
  valorAlturaLinha: $("#valorAlturaLinha"),
  larguraTexto: $("#larguraTexto"),
  valorLarguraTexto: $("#valorLarguraTexto"),
  corTexto: $("#corTexto"),
  corFundo: $("#corFundo"),
  fonteTexto: $("#fonteTexto"),
  alinhamentoTexto: $("#alinhamentoTexto"),
  pesoTexto: $("#pesoTexto"),
  espelharHorizontal: $("#espelharHorizontal"),
  espelharVertical: $("#espelharVertical"),
  mostrarGuia: $("#mostrarGuia"),
  linhaGuia: $("#linhaGuia"),

  contadorPalavras: $("#contadorPalavras"),
  tempoLeitura: $("#tempoLeitura"),
  statusTeleprompter: $("#statusTeleprompter"),
  textoStatus: $("#textoStatus"),
  aviso: $("#aviso"),

  botaoBiblioteca: $("#botaoBiblioteca"),
  secaoBiblioteca: $("#secaoBiblioteca"),
  totalRoteiros: $("#totalRoteiros"),
  buscaRoteiros: $("#buscaRoteiros"),
  listaRoteiros: $("#listaRoteiros"),
  bibliotecaVazia: $("#bibliotecaVazia"),
  botaoExportarPlanilha: $("#botaoExportarPlanilha"),
  inputImportarPlanilha: $("#inputImportarPlanilha")
};

let animacao = null;
let executando = false;
let posicaoAtual = 0;
let ultimoTempo = null;
let contagemAtiva = false;
let roteiroAtualId = null;

const configuracoesPadrao = {
  velocidade: "72",
  contagem: "3",
  efeito: "rolagem",
  tamanhoFonte: "62",
  alturaLinha: "1.45",
  larguraTexto: "84",
  corTexto: "#ffffff",
  corFundo: "#000000",
  fonte: "Inter, Arial, sans-serif",
  alinhamento: "center",
  peso: "600",
  espelharHorizontal: false,
  espelharVertical: false,
  mostrarGuia: true
};

function aplicarMarca() {
  e.nomeAgenciaAbertura.textContent = CONFIGURACAO_AGENCIA.nome;
  e.nomeAgenciaCabecalho.textContent = CONFIGURACAO_AGENCIA.nome;
  document.querySelectorAll("img[alt='Logo da agência']").forEach(img => img.src = CONFIGURACAO_AGENCIA.logo);
}

function mostrarAviso(mensagem) {
  e.aviso.textContent = mensagem;
  e.aviso.classList.add("mostrar");
  clearTimeout(mostrarAviso.tempo);
  mostrarAviso.tempo = setTimeout(() => e.aviso.classList.remove("mostrar"), 2200);
}

function formatarData(data) {
  if (!data) return "Nunca usado";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(data));
}

function atualizarRoteiro() {
  const roteiro = e.campoRoteiro.value.trim();
  e.textoTeleprompter.textContent = roteiro || "Digite seu roteiro no campo de edição.";
  const palavras = roteiro.split(/\s+/).filter(Boolean).length;
  e.contadorPalavras.textContent = `${palavras} ${palavras === 1 ? "palavra" : "palavras"}`;
  const minutos = palavras === 0 ? 0 : Math.max(1, Math.ceil(palavras / 135));
  e.tempoLeitura.textContent = `${minutos} min de leitura`;
}

function atualizarTransformacao() {
  const transformacoes = [`translate(-50%, ${posicaoAtual}px)`];
  if (e.espelharHorizontal.classList.contains("ativo")) transformacoes.push("scaleX(-1)");
  if (e.espelharVertical.classList.contains("ativo")) transformacoes.push("scaleY(-1)");
  e.textoTeleprompter.style.transform = transformacoes.join(" ");
}

function reiniciarPosicao() {
  posicaoAtual = 0;
  ultimoTempo = null;
  atualizarTransformacao();
}

function aplicarEfeito() {
  e.textoTeleprompter.className = "texto-teleprompter";
  e.textoTeleprompter.classList.add(`efeito-${e.efeitoTexto.value}`);
  if (executando) e.textoTeleprompter.classList.add("executando");
}

function aplicarAparencia() {
  const raiz = document.documentElement;
  raiz.style.setProperty("--cor-teleprompter", e.corTexto.value);
  raiz.style.setProperty("--fundo-teleprompter", e.corFundo.value);
  raiz.style.setProperty("--tamanho-teleprompter", `${e.tamanhoFonte.value}px`);
  raiz.style.setProperty("--altura-linha-teleprompter", e.alturaLinha.value);
  raiz.style.setProperty("--largura-teleprompter", `${e.larguraTexto.value}%`);
  raiz.style.setProperty("--alinhamento-teleprompter", e.alinhamentoTexto.value);
  raiz.style.setProperty("--peso-teleprompter", e.pesoTexto.value);

  e.textoTeleprompter.style.fontFamily = e.fonteTexto.value;
  e.valorVelocidade.textContent = e.controleVelocidade.value;
  e.valorTamanhoFonte.textContent = `${e.tamanhoFonte.value}px`;
  e.valorAlturaLinha.textContent = e.alturaLinha.value;
  e.valorLarguraTexto.textContent = `${e.larguraTexto.value}%`;
  aplicarEfeito();
  atualizarTransformacao();
}

function pausarTeleprompter(mensagem = "Pausado") {
  executando = false;
  cancelAnimationFrame(animacao);
  animacao = null;
  ultimoTempo = null;
  e.statusTeleprompter.classList.remove("executando");
  e.textoTeleprompter.classList.remove("executando");
  e.textoStatus.textContent = mensagem;
  e.botaoIniciar.textContent = "Continuar";
}

function animarTeleprompter(tempoAtual) {
  if (!executando) return;
  if (!ultimoTempo) ultimoTempo = tempoAtual;

  const delta = (tempoAtual - ultimoTempo) / 1000;
  ultimoTempo = tempoAtual;
  posicaoAtual -= Number(e.controleVelocidade.value) * delta;
  atualizarTransformacao();

  const alturaPalco = e.palco.clientHeight;
  const alturaTexto = e.textoTeleprompter.scrollHeight;

  if (Math.abs(posicaoAtual) > alturaTexto + alturaPalco * .6) {
    pausarTeleprompter("Roteiro finalizado");
    e.botaoIniciar.textContent = "Recomeçar";
    mostrarAviso("Roteiro finalizado");
    return;
  }

  animacao = requestAnimationFrame(animarTeleprompter);
}

function registrarUsoRoteiro() {
  if (!roteiroAtualId) return;
  const roteiros = obterRoteiros();
  const indice = roteiros.findIndex(r => r.id === roteiroAtualId);
  if (indice < 0) return;
  roteiros[indice].ultimoUso = new Date().toISOString();
  roteiros[indice].quantidadeUsos = (roteiros[indice].quantidadeUsos || 0) + 1;
  salvarRoteiros(roteiros);
}

function iniciarMovimento() {
  if (executando || contagemAtiva) return;
  if (Math.abs(posicaoAtual) > e.textoTeleprompter.scrollHeight + 100) reiniciarPosicao();

  registrarUsoRoteiro();
  executando = true;
  e.statusTeleprompter.classList.add("executando");
  e.textoTeleprompter.classList.add("executando");
  e.textoStatus.textContent = "Teleprompter em execução";
  e.botaoIniciar.textContent = "Executando";
  animacao = requestAnimationFrame(animarTeleprompter);
}

function executarContagem() {
  const total = Number(e.tempoContagem.value);
  if (!total) return iniciarMovimento();

  contagemAtiva = true;
  e.vinhetaContagem.classList.remove("oculto", "saindo");
  let numero = total;

  const renderizar = () => {
    e.numeroContagem.classList.remove("pulsar");
    void e.numeroContagem.offsetWidth;
    e.numeroContagem.textContent = numero > 0 ? numero : "GRAVANDO";
    e.textoContagem.textContent = numero > 0 ? "A gravação começará em instantes" : "Mantenha o olhar na linha guia";
    e.numeroContagem.classList.add("pulsar");
  };

  renderizar();

  const intervalo = setInterval(() => {
    numero--;
    if (numero >= 0) renderizar();
    if (numero < 0) {
      clearInterval(intervalo);
      e.vinhetaContagem.classList.add("saindo");
      setTimeout(() => {
        e.vinhetaContagem.classList.add("oculto");
        e.vinhetaContagem.classList.remove("saindo");
        contagemAtiva = false;
        iniciarMovimento();
      }, 500);
    }
  }, 850);
}

function iniciarTeleprompter() {
  if (!executando && !contagemAtiva) executarContagem();
}

function alternarChave(botao, callback) {
  botao.classList.toggle("ativo");
  callback?.(botao.classList.contains("ativo"));
}

/* BANCO DE ROTEIROS */
function obterRoteiros() {
  try {
    return JSON.parse(localStorage.getItem("bibliotecaRoteiros") || "[]");
  } catch {
    return [];
  }
}

function salvarRoteiros(roteiros) {
  localStorage.setItem("bibliotecaRoteiros", JSON.stringify(roteiros));
  renderizarBiblioteca();
}

function criarId() {
  return `roteiro-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function salvarRoteiroAtual() {
  const titulo = e.tituloRoteiro.value.trim();
  const texto = e.campoRoteiro.value.trim();

  if (!titulo) return mostrarAviso("Digite um título para o roteiro");
  if (!texto) return mostrarAviso("Digite o conteúdo do roteiro");

  const roteiros = obterRoteiros();
  const agora = new Date().toISOString();

  if (roteiroAtualId) {
    const indice = roteiros.findIndex(r => r.id === roteiroAtualId);
    if (indice >= 0) {
      roteiros[indice] = {
        ...roteiros[indice],
        titulo,
        texto,
        atualizadoEm: agora
      };
    }
  } else {
    roteiroAtualId = criarId();
    roteiros.unshift({
      id: roteiroAtualId,
      titulo,
      texto,
      criadoEm: agora,
      atualizadoEm: agora,
      ultimoUso: null,
      quantidadeUsos: 0
    });
  }

  salvarRoteiros(roteiros);
  e.secaoBiblioteca.scrollIntoView({ behavior: "smooth", block: "start" });
  mostrarAviso("Roteiro salvo na lista do site");
}

function novoRoteiro() {
  roteiroAtualId = null;
  e.tituloRoteiro.value = "";
  e.campoRoteiro.value = "";
  atualizarRoteiro();
  reiniciarPosicao();
  e.tituloRoteiro.focus();
}

function carregarRoteiro(id) {
  const roteiro = obterRoteiros().find(r => r.id === id);
  if (!roteiro) return;

  roteiroAtualId = roteiro.id;
  e.tituloRoteiro.value = roteiro.titulo;
  e.campoRoteiro.value = roteiro.texto;
  atualizarRoteiro();
  reiniciarPosicao();
  window.scrollTo({ top: 0, behavior: "smooth" });
  mostrarAviso("Roteiro carregado");
}

function excluirRoteiro(id) {
  const roteiro = obterRoteiros().find(r => r.id === id);
  if (!roteiro) return;

  if (!confirm(`Deseja excluir o roteiro "${roteiro.titulo}"?`)) return;

  const roteiros = obterRoteiros().filter(r => r.id !== id);
  salvarRoteiros(roteiros);

  if (roteiroAtualId === id) novoRoteiro();
  mostrarAviso("Roteiro excluído");
}

function escaparHtml(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderizarBiblioteca() {
  const termo = e.buscaRoteiros.value.trim().toLowerCase();
  const roteiros = obterRoteiros()
    .filter(r => !termo || r.titulo.toLowerCase().includes(termo) || r.texto.toLowerCase().includes(termo))
    .sort((a,b) => new Date(b.atualizadoEm || b.criadoEm) - new Date(a.atualizadoEm || a.criadoEm));

  e.listaRoteiros.innerHTML = roteiros.map(r => `
    <article class="item-roteiro">
      <div>
        <h3>${escaparHtml(r.titulo)}</h3>
        <p>${escaparHtml(r.texto)}</p>
        <div class="item-datas">
          <span>Criado: ${formatarData(r.criadoEm)}</span>
          <span>Último uso: ${formatarData(r.ultimoUso)}</span>
          <span>Usos: ${r.quantidadeUsos || 0}</span>
        </div>
      </div>
      <div class="item-acoes">
        <button class="botao-mini usar" data-usar="${r.id}">Usar</button>
        <button class="botao-mini" data-editar="${r.id}">Editar</button>
        <button class="botao-mini excluir" data-excluir="${r.id}" title="Excluir">🗑</button>
      </div>
    </article>
  `).join("");

  e.bibliotecaVazia.classList.toggle("oculto", roteiros.length > 0);
  e.totalRoteiros.textContent = `${roteiros.length} ${roteiros.length === 1 ? "roteiro salvo" : "roteiros salvos"}`;
}

function abrirBiblioteca() {
  renderizarBiblioteca();
  e.secaoBiblioteca.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => e.buscaRoteiros.focus(), 550);
}

function csvEscapar(valor) {
  const texto = String(valor ?? "");
  return `"${texto.replaceAll('"', '""')}"`;
}

function exportarPlanilha() {
  const roteiros = obterRoteiros();
  if (!roteiros.length) return mostrarAviso("Não há roteiros para exportar");

  const cabecalho = ["ID","Título","Roteiro","Data de criação","Último uso","Quantidade de usos"];
  const linhas = roteiros.map(r => [
    r.id,
    r.titulo,
    r.texto,
    r.criadoEm || "",
    r.ultimoUso || "",
    r.quantidadeUsos || 0
  ]);

  const csv = "\uFEFF" + [cabecalho, ...linhas]
    .map(linha => linha.map(csvEscapar).join(";"))
    .join("\n");

  const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `roteiros-${new Date().toISOString().slice(0,10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  mostrarAviso("Planilha exportada");
}

function lerCsv(texto) {
  const linhas = [];
  let linha = [];
  let campo = "";
  let dentroAspas = false;

  for (let i=0; i<texto.length; i++) {
    const char = texto[i];
    const proximo = texto[i+1];

    if (char === '"' && dentroAspas && proximo === '"') {
      campo += '"';
      i++;
    } else if (char === '"') {
      dentroAspas = !dentroAspas;
    } else if (char === ";" && !dentroAspas) {
      linha.push(campo);
      campo = "";
    } else if ((char === "\n" || char === "\r") && !dentroAspas) {
      if (char === "\r" && proximo === "\n") i++;
      linha.push(campo);
      if (linha.some(v => v.trim() !== "")) linhas.push(linha);
      linha = [];
      campo = "";
    } else {
      campo += char;
    }
  }

  linha.push(campo);
  if (linha.some(v => v.trim() !== "")) linhas.push(linha);
  return linhas;
}

function importarPlanilha(arquivo) {
  const leitor = new FileReader();

  leitor.onload = () => {
    try {
      const linhas = lerCsv(String(leitor.result).replace(/^\uFEFF/, ""));
      const dados = linhas.slice(1);
      const atuais = obterRoteiros();
      const ids = new Set(atuais.map(r => r.id));

      dados.forEach(colunas => {
        const [idOriginal, titulo, texto, criadoEm, ultimoUso, quantidadeUsos] = colunas;
        if (!titulo || !texto) return;
        let id = idOriginal || criarId();
        if (ids.has(id)) id = criarId();
        ids.add(id);

        atuais.push({
          id,
          titulo,
          texto,
          criadoEm: criadoEm || new Date().toISOString(),
          atualizadoEm: new Date().toISOString(),
          ultimoUso: ultimoUso || null,
          quantidadeUsos: Number(quantidadeUsos) || 0
        });
      });

      salvarRoteiros(atuais);
      mostrarAviso("Planilha importada");
    } catch {
      mostrarAviso("Não foi possível importar a planilha");
    }

    e.inputImportarPlanilha.value = "";
  };

  leitor.readAsText(arquivo, "utf-8");
}

/* AJUSTES */
function coletarAjustes() {
  return {
    velocidade:e.controleVelocidade.value,
    contagem:e.tempoContagem.value,
    efeito:e.efeitoTexto.value,
    tamanhoFonte:e.tamanhoFonte.value,
    alturaLinha:e.alturaLinha.value,
    larguraTexto:e.larguraTexto.value,
    corTexto:e.corTexto.value,
    corFundo:e.corFundo.value,
    fonte:e.fonteTexto.value,
    alinhamento:e.alinhamentoTexto.value,
    peso:e.pesoTexto.value,
    espelharHorizontal:e.espelharHorizontal.classList.contains("ativo"),
    espelharVertical:e.espelharVertical.classList.contains("ativo"),
    mostrarGuia:e.mostrarGuia.classList.contains("ativo")
  };
}

function carregarAjustes(dados = {}) {
  const a = {...configuracoesPadrao, ...dados};
  e.controleVelocidade.value = a.velocidade;
  e.tempoContagem.value = a.contagem;
  e.efeitoTexto.value = a.efeito;
  e.tamanhoFonte.value = a.tamanhoFonte;
  e.alturaLinha.value = a.alturaLinha;
  e.larguraTexto.value = a.larguraTexto;
  e.corTexto.value = a.corTexto;
  e.corFundo.value = a.corFundo;
  e.fonteTexto.value = a.fonte;
  e.alinhamentoTexto.value = a.alinhamento;
  e.pesoTexto.value = a.peso;
  e.espelharHorizontal.classList.toggle("ativo", !!a.espelharHorizontal);
  e.espelharVertical.classList.toggle("ativo", !!a.espelharVertical);
  e.mostrarGuia.classList.toggle("ativo", !!a.mostrarGuia);
  e.linhaGuia.classList.toggle("oculto", !a.mostrarGuia);
  aplicarAparencia();
}

function salvarAjustes() {
  localStorage.setItem("ajustesTeleprompter", JSON.stringify(coletarAjustes()));
  mostrarAviso("Ajustes salvos");
}

async function alternarTelaCheia() {
  try {
    if (!document.fullscreenElement) {
      await e.palcoCard.requestFullscreen();
      e.palcoCard.classList.add("tela-cheia");
      e.botaoTelaCheia.textContent = "Sair";
    } else {
      await document.exitFullscreen();
    }
  } catch {
    e.palcoCard.classList.toggle("tela-cheia");
  }
}

/* EVENTOS */
e.campoRoteiro.addEventListener("input", () => {
  atualizarRoteiro();
  reiniciarPosicao();
});

[
  e.controleVelocidade,e.efeitoTexto,e.tamanhoFonte,e.alturaLinha,e.larguraTexto,
  e.corTexto,e.corFundo,e.fonteTexto,e.alinhamentoTexto,e.pesoTexto
].forEach(el => el.addEventListener("input", aplicarAparencia));

e.botaoIniciar.addEventListener("click", iniciarTeleprompter);
e.botaoPausar.addEventListener("click", () => pausarTeleprompter());
e.botaoReiniciar.addEventListener("click", () => {
  pausarTeleprompter("Pronto para gravar");
  reiniciarPosicao();
  e.botaoIniciar.textContent = "Iniciar";
  mostrarAviso("Roteiro reiniciado");
});

e.espelharHorizontal.addEventListener("click", () => alternarChave(e.espelharHorizontal, atualizarTransformacao));
e.espelharVertical.addEventListener("click", () => alternarChave(e.espelharVertical, atualizarTransformacao));
e.mostrarGuia.addEventListener("click", () => alternarChave(e.mostrarGuia, ativo => e.linhaGuia.classList.toggle("oculto", !ativo)));

e.botaoSalvarRoteiro.addEventListener("click", salvarRoteiroAtual);
e.botaoNovoRoteiro.addEventListener("click", novoRoteiro);
e.botaoSalvarProjeto.addEventListener("click", salvarAjustes);
e.botaoTelaCheia.addEventListener("click", alternarTelaCheia);
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) {
    e.palcoCard.classList.remove("tela-cheia");
    e.botaoTelaCheia.textContent = "Tela cheia";
  }
});

e.botaoBiblioteca.addEventListener("click", abrirBiblioteca);
e.buscaRoteiros.addEventListener("input", renderizarBiblioteca);
e.botaoExportarPlanilha.addEventListener("click", exportarPlanilha);
e.inputImportarPlanilha.addEventListener("change", evento => {
  const arquivo = evento.target.files?.[0];
  if (arquivo) importarPlanilha(arquivo);
});

e.listaRoteiros.addEventListener("click", evento => {
  const usar = evento.target.closest("[data-usar]");
  const editar = evento.target.closest("[data-editar]");
  const excluir = evento.target.closest("[data-excluir]");
  if (usar) carregarRoteiro(usar.dataset.usar);
  if (editar) carregarRoteiro(editar.dataset.editar);
  if (excluir) excluirRoteiro(excluir.dataset.excluir);
});

document.addEventListener("keydown", evento => {
  const tag = document.activeElement?.tagName;
  const digitando = ["INPUT","TEXTAREA","SELECT"].includes(tag);

  if (evento.code === "Space" && !digitando) {
    evento.preventDefault();
    executando ? pausarTeleprompter() : iniciarTeleprompter();
  }

  if (digitando) return;

  if (evento.key.toLowerCase() === "r") {
    pausarTeleprompter("Pronto para gravar");
    reiniciarPosicao();
  }

  if (evento.key.toLowerCase() === "f") alternarTelaCheia();

  if (evento.key === "ArrowUp") {
    evento.preventDefault();
    e.controleVelocidade.value = Math.min(250, Number(e.controleVelocidade.value) + 5);
    aplicarAparencia();
  }

  if (evento.key === "ArrowDown") {
    evento.preventDefault();
    e.controleVelocidade.value = Math.max(10, Number(e.controleVelocidade.value) - 5);
    aplicarAparencia();
  }
});

window.addEventListener("beforeunload", salvarAjustes);

function iniciarAplicacao() {
  aplicarMarca();
  atualizarRoteiro();

  try {
    carregarAjustes(JSON.parse(localStorage.getItem("ajustesTeleprompter") || "{}"));
  } catch {
    carregarAjustes();
  }

  renderizarBiblioteca();

  setTimeout(() => {
    e.vinhetaAbertura.classList.add("saindo");
    setTimeout(() => e.vinhetaAbertura.classList.add("oculto"), 520);
  }, 2600);
}

iniciarAplicacao();
