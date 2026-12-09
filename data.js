// Dados de demonstração: empresas, pessoas e valores fictícios.
const CIDADES = [
  { id: 'piracicaba', nome: 'Piracicaba', uf: 'SP', lat: -22.725, lng: -47.649 },
  { id: 'campinas', nome: 'Campinas', uf: 'SP', lat: -22.906, lng: -47.061 },
  { id: 'sao-paulo', nome: 'São Paulo', uf: 'SP', lat: -23.551, lng: -46.633 },
  { id: 'ribeirao-preto', nome: 'Ribeirão Preto', uf: 'SP', lat: -21.177, lng: -47.810 },
  { id: 'belo-horizonte', nome: 'Belo Horizonte', uf: 'MG', lat: -19.917, lng: -43.934 },
  { id: 'curitiba', nome: 'Curitiba', uf: 'PR', lat: -25.428, lng: -49.273 },
  { id: 'rio-de-janeiro', nome: 'Rio de Janeiro', uf: 'RJ', lat: -22.907, lng: -43.173 },
  { id: 'goiania', nome: 'Goiânia', uf: 'GO', lat: -16.686, lng: -49.264 },
];

const PACOTES_PADRAO = [
  { id: 'essencial', nome: 'Essencial', preco: 2890, itens: ['Urna simples', 'Preparação do corpo', 'Translado na cidade', 'Documentação'] },
  { id: 'tradicional', nome: 'Tradicional', preco: 4690, itens: ['Urna com visor', 'Preparação e ornamentação', 'Translado na cidade', 'Documentação', 'Coroa de flores', 'Velório de até 12 h'] },
  { id: 'completo', nome: 'Completo', preco: 7980, itens: ['Urna nobre', 'Tanatopraxia', 'Translado até 100 km', 'Documentação', '2 coroas de flores', 'Velório de até 24 h', 'Livro de presença e lembrancinhas'] },
];
const EXTRAS_PADRAO = [
  { id: 'coroa', nome: 'Coroa de flores extra', preco: 290 },
  { id: 'aovivo', nome: 'Velório ao vivo com gravação', preco: 190 },
  { id: 'qr', nome: 'Placa de QR para a lápide', preco: 180 },
  { id: 'cafe', nome: 'Café e água para o velório', preco: 260 },
];

const EMPRESAS = [
  { id: 'ipe-branco', tipo: 'funeraria', nome: 'Funerária Ipê Branco', cidade: 'piracicaba', bairro: 'Centro', cor: '#5B4632', foto: 'img/sala-velorio.jpg', fone: '(19) 3000-0101', servicos: ['24h', 'plano', 'cremacao', 'pet'], desde: 1988, preco: 1, mult: 1 },
  { id: 'caminho-da-paz', tipo: 'funeraria', nome: 'Funerária Caminho da Paz', cidade: 'campinas', bairro: 'Cambuí', cor: '#3E5B6E', foto: 'img/capela.jpg', fone: '(19) 3000-0202', servicos: ['24h', 'plano', 'cremacao'], desde: 1995, preco: 1, mult: 1.08 },
  { id: 'memorial-horizonte', tipo: 'funeraria', nome: 'Memorial Horizonte', cidade: 'sao-paulo', bairro: 'Vila Mariana', cor: '#2F4A3E', foto: 'img/sala-familia.jpg', fone: '(11) 3000-0303', servicos: ['24h', 'plano', 'cremacao', 'pet'], desde: 2004, preco: 1, mult: 1.25 },
  { id: 'vale-sereno', tipo: 'funeraria', nome: 'Funerária Vale Sereno', cidade: 'ribeirao-preto', bairro: 'Jardim Sumaré', cor: '#6E3F3A', foto: 'img/flores-mesa.jpg', fone: '(16) 3000-0404', servicos: ['24h', 'plano'], desde: 1979, preco: 1, mult: 0.97 },
  { id: 'serra-azul', tipo: 'funeraria', nome: 'Funerária Serra Azul', cidade: 'belo-horizonte', bairro: 'Savassi', cor: '#34506B', foto: 'img/maos.jpg', fone: '(31) 3000-0505', servicos: ['24h', 'plano', 'cremacao'], desde: 1991, preco: 0, mult: 1.05 },
  { id: 'araucaria', tipo: 'funeraria', nome: 'Funerária Araucária', cidade: 'curitiba', bairro: 'Batel', cor: '#3D5A3A', foto: 'img/vela.jpg', fone: '(41) 3000-0606', servicos: ['24h', 'plano', 'cremacao', 'pet'], desde: 1999, preco: 1, mult: 1.1 },
  { id: 'mar-de-luz', tipo: 'funeraria', nome: 'Funerária Mar de Luz', cidade: 'rio-de-janeiro', bairro: 'Tijuca', cor: '#2C5566', foto: 'img/coroa.jpg', fone: '(21) 3000-0707', servicos: ['24h', 'plano'], desde: 2010, preco: 1, mult: 1.18 },
  { id: 'cerrado-em-paz', tipo: 'funeraria', nome: 'Funerária Cerrado em Paz', cidade: 'goiania', bairro: 'Setor Bueno', cor: '#7A5A2E', foto: 'img/capela.jpg', fone: '(62) 3000-0808', servicos: ['24h', 'plano', 'cremacao'], desde: 2001, preco: 0, mult: 0.95 },
  { id: 'parque-acacias', tipo: 'cemiterio', nome: 'Cemitério Parque das Acácias', cidade: 'piracicaba', bairro: 'Jardim Caxambu', cor: '#3E5B45', foto: 'img/jardim.jpg', fone: '(19) 3000-1111', servicos: ['salas', 'jazigo', 'missas', 'aovivo'], desde: 1974, salas: ['Camélia', 'Lírio', 'Hortênsia', 'Orquídea', 'Margarida', 'Violeta'], taxa: 210, mult: 1 },
  { id: 'jardim-dos-ipes', tipo: 'cemiterio', nome: 'Cemitério Jardim dos Ipês', cidade: 'campinas', bairro: 'Taquaral', cor: '#4A5E3A', foto: 'img/alameda.jpg', fone: '(19) 3000-2222', servicos: ['salas', 'jazigo', 'cremacao'], desde: 1981, salas: ['Ipê Amarelo', 'Ipê Roxo', 'Ipê Branco', 'Jacarandá'], taxa: 240, mult: 1.1 },
  { id: 'memorial-primavera', tipo: 'cemiterio', nome: 'Parque Memorial Primavera', cidade: 'sao-paulo', bairro: 'Butantã', cor: '#355446', foto: 'img/jardim.jpg', fone: '(11) 3000-3333', servicos: ['salas', 'jazigo', 'cremacao', 'aovivo'], desde: 1969, salas: ['Primavera', 'Outono', 'Aurora', 'Brisa', 'Sereno'], taxa: 320, mult: 1.45 },
  { id: 'parque-bela-vista', tipo: 'cemiterio', nome: 'Cemitério Parque Bela Vista', cidade: 'belo-horizonte', bairro: 'Pampulha', cor: '#4B5A40', foto: 'img/alameda.jpg', fone: '(31) 3000-4444', servicos: ['salas', 'jazigo', 'missas'], desde: 1977, salas: ['Mantiqueira', 'Pampulha', 'Serra'], taxa: 230, mult: 1.05 },
  { id: 'pinheiral', tipo: 'cemiterio', nome: 'Crematório e Cemitério Pinheiral', cidade: 'curitiba', bairro: 'Santa Felicidade', cor: '#3A4F3F', foto: 'img/jardim.jpg', fone: '(41) 3000-5555', servicos: ['salas', 'jazigo', 'cremacao', 'aovivo'], desde: 1986, salas: ['Pinheiro', 'Erva-mate', 'Gralha'], taxa: 260, mult: 1.12 },
];

const JAZIGOS_PADRAO = [
  { id: 'gaveta', nome: 'Gaveta individual', desc: 'Uma pessoa. Gramado com placa de bronze.', preco: 4900 },
  { id: 'jazigo3', nome: 'Jazigo de 3 gavetas', desc: 'Para a família, com lápide de granito.', preco: 9800 },
  { id: 'familia', nome: 'Jazigo família (6 gavetas)', desc: 'Área maior, perto da capela.', preco: 17900 },
  { id: 'cinzas', nome: 'Espaço para cinzas', desc: 'Nicho no jardim das cinzas, com placa.', preco: 2600 },
];

const PRIMEIROS = ['Maria', 'José', 'Antônio', 'Ana', 'Francisco', 'Luzia', 'João', 'Aparecida', 'Pedro', 'Helena', 'Sebastião', 'Rosa', 'Benedito', 'Cecília', 'Joaquim', 'Teresa', 'Paulo', 'Irene', 'Geraldo', 'Odete'];
const SOBRENOMES = ['Andrade Lima', 'Bortoletto', 'Camargo Rios', 'Duarte Prado', 'Esteves Moura', 'Ferraz Neto', 'Guedes Pinto', 'Holanda Reis', 'Ignácio Paes', 'Junqueira Melo', 'Lacerda Sá', 'Marcondes Vaz'];
// Gerador previsível: a demonstração mostra sempre as mesmas pessoas fictícias.
function semente(n) { let x = n * 9301 + 49297; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); }
function nomeFicticio(r) { return PRIMEIROS[Math.floor(r() * PRIMEIROS.length)] + ' ' + SOBRENOMES[Math.floor(r() * SOBRENOMES.length)]; }

function velorios(dia) {
  const r = semente(Number(dia.replace(/-/g, '')) % 1000);
  const out = [];
  EMPRESAS.filter((e) => e.tipo === 'cemiterio').forEach((c, i) => {
    const n = 1 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const ini = 7 + Math.floor(r() * 8), dur = 4 + Math.floor(r() * 4);
      const funs = EMPRESAS.filter((e) => e.tipo === 'funeraria' && e.cidade === c.cidade);
      out.push({ id: `v${i}${k}`, nome: nomeFicticio(r), idade: 58 + Math.floor(r() * 38), cemiterio: c.id, sala: c.salas[k % c.salas.length], inicio: ini, fim: Math.min(ini + dur, 22), sepult: Math.min(ini + dur, 22), funeraria: funs.length ? funs[0].id : null });
    }
  });
  return out.sort((a, b) => a.inicio - b.inicio);
}

function sepultados(cemId) {
  const r = semente(cemId.length * 31 + cemId.charCodeAt(0));
  return Array.from({ length: 24 }, (_, i) => ({ nome: nomeFicticio(r), quadra: 'ABCDEFGH'[Math.floor(r() * 8)], lote: 1 + Math.floor(r() * 60), ano: 1980 + Math.floor(r() * 46) }));
}

function atrasados(empId) {
  const r = semente(empId.length * 17 + 7);
  const ruas = ['Rua das Flores', 'Av. Brasil', 'Rua São José', 'Rua XV de Novembro', 'Rua do Rosário', 'Av. Independência', 'Rua Boa Vista', 'Rua Santa Cruz'];
  const st = ['novo', 'wa', 'wa', 'visita', 'pago', 'pago', 'nao', 'novo'];
  return Array.from({ length: 14 }, (_, i) => ({ id: `${empId}-a${i}`, nome: nomeFicticio(r), meses: 1 + Math.floor(r() * 9), valor: [58, 64, 72, 89][Math.floor(r() * 4)], end: `${ruas[Math.floor(r() * ruas.length)]}, ${10 + Math.floor(r() * 990)}`, bairro: ['Centro', 'Vila Rezende', 'Jardim Europa', 'Alto', 'São Dimas', 'Paulista'][Math.floor(r() * 6)], status: st[Math.floor(r() * st.length)] }));
}

const HOMENAGEM = {
  nome: 'Helena Bortoletto', nasc: '1938', morte: '2026', cidade: 'Piracicaba',
  frase: 'Fez da cozinha de casa o lugar onde todo mundo cabia.',
  historia: 'Professora por 31 anos, criou quatro filhos e ajudou a alfabetizar metade do bairro. Aos domingos, fazia pão de queijo para quem aparecesse. Deixa nove netos e uma horta que os vizinhos prometeram cuidar.',
  mensagens: [{ de: 'Neta Júlia', txt: 'Vó, vou fazer o seu bolo de fubá todo aniversário. Prometo.' }, { de: 'Ex-aluno Marcos', txt: 'Aprendi a ler com a senhora. Obrigado por tudo.' }, { de: 'Vizinha Cida', txt: 'A horta está bonita. Estamos cuidando.' }],
  velas: 214,
};
