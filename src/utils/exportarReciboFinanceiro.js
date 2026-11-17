import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import logoUrl from "../assets/ta-no-ponto.png";

const NAO_INFORMADO = "Não informado";
const numero = (valor) => Number(valor || 0) || 0;
const moeda = (valor) => numero(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function dataBr(valor) {
  const [ano, mes, dia] = String(valor || "").split("-");
  return ano && mes && dia ? `${dia}-${mes}-${ano.slice(-2)}` : "";
}

function mesPorExtenso(valor) {
  if (!valor) return "período não informado";
  const [ano, mes] = valor.split("-").map(Number);
  return ano && mes ? new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }) : valor;
}

function referenciaPagamento(item) {
  if (item.tipo === "transporte") {
    return item.periodoInicio && item.periodoFim ? `transporte do período de ${dataBr(item.periodoInicio)} a ${dataBr(item.periodoFim)}` : (item.descricao || "transporte");
  }
  if (['vale','adiantamento'].includes(item.tipo)) return item.competenciaMes ? `${item.tipo==='adiantamento'?'adiantamento de salário':'vale'} referente ao mês de ${mesPorExtenso(item.competenciaMes)}` : (item.descricao || "vale / adiantamento");
  if (['decimo_terceiro','ferias','rescisao'].includes(item.tipo)) return `${item.tipoLabel} · ${mesPorExtenso(item.competenciaMes)}`;
  return item.descricao || "pagamento informado";
}

function carregarImagem(url) {
  return new Promise((resolve, reject) => {
    const imagem = new Image();
    imagem.onload = () => resolve(imagem);
    imagem.onerror = reject;
    imagem.src = url;
  });
}

async function adicionarLogo(pdf) {
  try {
    pdf.addImage(await carregarImagem(logoUrl), "PNG", 14, 10, 28, 28);
  } catch {
    // O documento continua válido caso a imagem não seja carregada.
  }
}

const linha = (codigo, descricao, referencia, provento, desconto) => [codigo, descricao, referencia, provento ? moeda(provento) : "", desconto ? moeda(desconto) : ""];

async function gerarContracheque(item) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  await adicionarLogo(pdf);
  const salarioBase = numero(item.salarioBase || item.valor);
  const totalProventos = numero(item.proventos || item.valor);
  const totalDescontos = numero(item.descontos);
  const liquido = numero(item.valorLiquido ?? totalProventos - totalDescontos);
  const itens = [linha("001", "Salário-base / salário mínimo", "Mensal", salarioBase, 0)];
  [
    ["010", "Bônus", "bonus", true], ["020", "Horas extras", "horasExtras", true], ["030", "Outros adicionais", "adicionais", true],
    ["101", "Horas devidas", "descontoHoras", false], ["110", "Faltas / atrasos", "faltas", false], ["120", "INSS", "inss", false],
    ["130", "Vales / adiantamentos", "adiantamentos", false], ["140", "Outros descontos", "outrosDescontos", false],
    ["150", "Participação no vale-transporte", "descontoValeTransporte", false],
  ].forEach(([codigo, descricao, campo, provento]) => {
    const valor = numero(item[campo]);
    if (valor) itens.push(linha(codigo, descricao, campo === "descontoHoras" && item.horasDevidas ? `${item.horasDevidas} h` : "", provento ? valor : 0, provento ? 0 : valor));
  });
  if (numero(item.valeTransportePago)) itens.push(["VT", "Vale-transporte antecipado - PAGO", moeda(item.valeTransportePago), "", ""]);
  for(const p of item.parcelasAdiantamentos||[])itens.push(linha('131',p.descricao||'Vale / adiantamento',`Parcela ${p.numero}/${p.quantidade}`,0,p.valor));
  const descontosDetalhados = numero(item.descontoHoras) + numero(item.faltas) + numero(item.inss) + numero(item.adiantamentos) + numero(item.adiantamentosAutomaticos) + numero(item.outrosDescontos) + numero(item.descontoValeTransporte);
  if (!descontosDetalhados && totalDescontos) itens.push(linha("199", "Descontos", "", 0, totalDescontos));

  pdf.setTextColor(35, 54, 47);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.text("CONTRACHEQUE", 196, 17, { align: "right" });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text(`Competência: ${mesPorExtenso(item.competenciaMes)}`, 196, 23, { align: "right" });
  pdf.text(`Pagamento: ${dataBr(item.dataPagamento)}`, 196, 28, { align: "right" });

  autoTable(pdf, {
    startY: 42, theme: "grid",
    body: [["Empregador", item.empregadorNome || NAO_INFORMADO, "Empregado(a)", item.funcionarioNome || NAO_INFORMADO], ["CPF/CNPJ do empregador", item.empregadorDocumento || NAO_INFORMADO, "CPF do empregado", item.cpf || NAO_INFORMADO], ["Cargo", item.cargo || NAO_INFORMADO, "Endereço do empregador", item.empregadorEndereco || NAO_INFORMADO]],
    styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.5, lineColor: [190, 202, 196] },
    columnStyles: { 0: { fontStyle: "bold", fillColor: [238, 247, 242], cellWidth: 23 }, 1: { cellWidth: 62 }, 2: { fontStyle: "bold", fillColor: [238, 247, 242], cellWidth: 23 } },
  });
  autoTable(pdf, {
    startY: pdf.lastAutoTable.finalY + 7, theme: "grid",
    head: [["Cód.", "Descrição", "Referência", "Proventos", "Descontos"]], body: itens,
    foot: [["", "TOTAIS", "", moeda(totalProventos), moeda(totalDescontos)]],
    styles: { font: "helvetica", fontSize: 9, cellPadding: 3, lineColor: [190, 202, 196] },
    headStyles: { fillColor: [47, 123, 95], textColor: 255 }, footStyles: { fillColor: [238, 247, 242], textColor: [35, 54, 47], fontStyle: "bold" },
    columnStyles: { 0: { cellWidth: 14 }, 1: { cellWidth: 71 }, 2: { cellWidth: 28 }, 3: { halign: "right" }, 4: { halign: "right" } },
  });
  let y = pdf.lastAutoTable.finalY;
  if(y>205){pdf.addPage();y=20;}
  pdf.setFillColor(47, 123, 95);
  pdf.roundedRect(120, y + 7, 76, 18, 2, 2, "F");
  pdf.setTextColor(255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.text("LÍQUIDO A RECEBER", 125, y + 14);
  pdf.setFontSize(13);
  pdf.text(moeda(liquido), 191, y + 19, { align: "right" });
  pdf.setTextColor(50);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8.5);
  pdf.text(`Base salarial: ${moeda(salarioBase)}`, 14, y + 31);
  pdf.text(`Base de INSS: ${moeda(numero(item.baseInss ?? totalProventos))}`, 14, y + 37);
  const observacoes = item.observacao ? pdf.splitTextToSize(`Observação: ${item.observacao}`, 180) : [];
  if (observacoes.length) pdf.text(observacoes, 14, y + 46);
  let assinatura = Math.max(244, y + 46 + observacoes.length * 4 + 12);
  if (assinatura > 258) { pdf.addPage(); assinatura = 60; }
  pdf.line(50, assinatura, 160, assinatura);
  const nomeAssinatura = pdf.splitTextToSize(item.funcionarioNome || NAO_INFORMADO,160);
  if (assinatura + 6 + nomeAssinatura.length * 4 + 5 > 274) { pdf.addPage(); assinatura = 60; }
  pdf.text(nomeAssinatura, 105, assinatura + 6, { align: "center" });
  pdf.text("Assinatura do(a) empregado(a)", 105, assinatura + 6 + nomeAssinatura.length * 4 + 5, { align: "center" });
  pdf.setTextColor(100);
  pdf.text("Desenvolvido por ACS Informática", 105, 278, { align: "center" });
  return { blob: pdf.output("blob"), nomeArquivo: `Contracheque_${item.competenciaMes || item.dataPagamento}.pdf` };
}

async function gerarReciboComum(item) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  await adicionarLogo(pdf);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text("RECIBO DE PAGAMENTO", 196, 20, { align: "right" });
  pdf.setFontSize(12);
  pdf.text(`Valor: ${moeda(item.valorLiquido ?? item.valor)}`, 196, 30, { align: "right" });
  autoTable(pdf, { startY: 43, theme: 'grid', body: [
    ['Empregador', item.empregadorNome || NAO_INFORMADO],
    ['CPF/CNPJ', item.empregadorDocumento || NAO_INFORMADO],
    ['Endereço do empregador', item.empregadorEndereco || item.endereco || NAO_INFORMADO],
    ['Empregado(a)', item.funcionarioNome || NAO_INFORMADO],
  ], styles: { fontSize: 10, cellPadding: 3 }, columnStyles: { 0: { fontStyle: 'bold', cellWidth: 43 } } });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
  const complemento = item.descricao?.trim() ? ` (${item.descricao.trim()})` : "";
  const texto = `Declaro que recebi a quantia de ${moeda(item.valorLiquido ?? item.valor)}, referente a ${referenciaPagamento(item)}${complemento}, dando plena quitação do valor recebido.`;
  const linhas = pdf.splitTextToSize(texto, 180);
  let y = pdf.lastAutoTable.finalY + 12;
  if (y + linhas.length * 6 > 240) { pdf.addPage(); y = 24; }
  pdf.text(linhas, 14, y, { lineHeightFactor: 1.55 });
  y += linhas.length * 6 + 10;
  if (y > 240) { pdf.addPage(); y = 24; }
  pdf.text(`Data do pagamento: ${dataBr(item.dataPagamento)}`, 14, y);
  if(item.parcelamento?.versao===1){const parcelas=pdf.splitTextToSize(`Desconto em folha: ${item.parcelamento.quantidade} parcelas, a cada ${item.parcelamento.intervaloMeses} mês(es), iniciando em ${mesPorExtenso(item.parcelamento.primeiraCompetencia)}. Pagamento original registrado uma única vez.`,180);y+=12;if(y+parcelas.length*5>240){pdf.addPage();y=24;}pdf.setFontSize(9);pdf.text(parcelas,14,y);y+=parcelas.length*5;}
  y = Math.max(205, y + 20);
  if (y > 245) { pdf.addPage(); y = 60; }
  pdf.line(52, y, 158, y);
  pdf.setFont("helvetica", "bold");
  pdf.text(pdf.splitTextToSize(item.funcionarioNome || NAO_INFORMADO, 160), 105, y + 7, { align: "center" });
  pdf.setFont("helvetica", "normal");
  pdf.text("Recebedor(a)", 105, y + 20, { align: "center" });
  pdf.setFontSize(9);
  pdf.setTextColor(100);
  pdf.text("Desenvolvido por ACS Informática", 105, 276, { align: "center" });
  return { blob: pdf.output("blob"), nomeArquivo: `Recibo_${item.tipo}_${item.dataPagamento}.pdf` };
}

export function gerarReciboFinanceiro(item) {
  // A identificação do pagamento prevalece; nunca consulta o cadastro atual.
  if (Object.hasOwn(item, 'empregador')) {
    const e = item.empregador || {};
    item = { ...item, empregadorNome: e.nome || '', empregadorDocumento: e.documento || '', empregadorEndereco: e.endereco || '', endereco: e.endereco || '' };
  }
  return item.tipo === "salario" ? gerarContracheque(item) : item.detalhamento?.length ? gerarReciboEspecial(item) : gerarReciboComum(item);
}

async function gerarReciboEspecial(item) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  await adicionarLogo(pdf);
  pdf.setTextColor(35,54,47); pdf.setFont('helvetica','bold'); pdf.setFontSize(16);
  pdf.text(`RECIBO · ${item.tipoLabel || 'PAGAMENTO'}`, 196, 20, { align: 'right' });
  pdf.setFont('helvetica','normal'); pdf.setFontSize(10);
  pdf.text(`Competência: ${mesPorExtenso(item.competenciaMes)}`, 196, 28, { align: 'right' });
  autoTable(pdf, { startY: 43, theme: 'grid', body: [['Empregador', item.empregadorNome || NAO_INFORMADO], ['CPF/CNPJ', item.empregadorDocumento || NAO_INFORMADO], ['Endereço do empregador', item.empregadorEndereco || NAO_INFORMADO], ['Empregado(a)', item.funcionarioNome || NAO_INFORMADO], ['Pagamento', dataBr(item.dataPagamento)]], styles: {fontSize:10,cellPadding:3}, columnStyles:{0:{fontStyle:'bold',cellWidth:40}} });
  autoTable(pdf, { startY: pdf.lastAutoTable.finalY + 8, theme:'grid', head:[['Descrição','Proventos','Descontos']], body:item.detalhamento.map(l=>[l.descricao,l.desconto?'':moeda(l.valor),l.desconto?moeda(l.valor):'']), foot:[['TOTAIS',moeda(item.valor),moeda(item.descontos)]], styles:{fontSize:10,cellPadding:3}, headStyles:{fillColor:[47,123,95]}, columnStyles:{0:{cellWidth:105},1:{halign:'right'},2:{halign:'right'}} });
  let y = pdf.lastAutoTable.finalY + 10;
  if (y > 222) { pdf.addPage(); y = 24; }
  pdf.setFont('helvetica','bold'); pdf.setFontSize(13); pdf.text(`Líquido pago: ${moeda(item.valorLiquido)}`,14,y);
  pdf.setFont('helvetica','normal'); pdf.setFontSize(9);
  if(item.descricao) pdf.text(pdf.splitTextToSize(item.descricao,180),14,y+9);
  pdf.line(45,260,165,260); pdf.text(pdf.splitTextToSize(item.funcionarioNome || NAO_INFORMADO,160),105,266,{align:'center'});
  return { blob: pdf.output('blob'), nomeArquivo:`Recibo_${item.tipo}_${item.dataPagamento}.pdf` };
}
