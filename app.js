// Site de demonstração: rotas por # e tudo guardado só neste aparelho.
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cid = (id) => CIDADES.find((c) => c.id === id);
const emp = (id) => EMPRESAS.find((e) => e.id === id);
const sigla = (n) => n.replace(/^(Funerária|Cemitério|Crematório e Cemitério|Parque|Memorial)\s+/i, '').split(/\s+/).filter((w) => !['de', 'da', 'do', 'das', 'dos', 'e'].includes(w.toLowerCase())).slice(0, 2).map((w) => w[0]).join('');
const logo = (e, lg) => `<div class="logo${lg ? ' lg' : ''}" style="background:${e.cor}" aria-hidden="true">${sigla(e.nome)}</div>`;
const hoje = new Date().toISOString().slice(0, 10);
const SERV = { '24h': 'Atende 24 h', plano: 'Plano funeral', cremacao: 'Cremação', pet: 'Pet', salas: 'Salas de velório', jazigo: 'Jazigos à venda', missas: 'Missas', aovivo: 'Velório ao vivo' };
const guardado = (k, d) => { try { return JSON.parse(localStorage.getItem('serena:' + k)) ?? d; } catch { return d; } };
const guardar = (k, v) => localStorage.setItem('serena:' + k, JSON.stringify(v));

function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2600); }

// QR ilustrativo (não é um Pix de verdade): desenho fixo a partir do texto.
function qrSvg(txt) {
  let h = 0; for (const c of txt) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = 25; let r = '';
  const fixo = (x, y) => (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let on;
    if (fixo(x, y)) { const a = x > n - 8 ? x - (n - 7) : x, b = y > n - 8 ? y - (n - 7) : y; on = a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5); }
    else { h = (h * 1103515245 + 12345) >>> 0; on = (h >>> 16) % 2 === 0; }
    if (on) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg class="qr" viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="QR Code de exemplo"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><g fill="#342A23">${r}</g></svg>`;
}

function pagar(titulo, valor, depois) {
  const codigo = `00020126580014BR.GOV.BCB.PIX0136demonstracao-serena52040000530398654${String(valor.toFixed(2)).length.toString().padStart(2, '0')}${valor.toFixed(2)}5802BR5906SERENA6009SAO PAULO6304DEMO`;
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-labelledby="mt">
    <h2 id="mt">${esc(titulo)}</h2><p class="price">${brl(valor)}</p>
    <div class="pix">${qrSvg(codigo)}<div><p class="small muted">Abra o app do banco e leia o QR, ou copie o código.</p><div class="code">${codigo}</div></div></div>
    <p class="small muted" style="margin-top:12px">Demonstração: o QR e o código são ilustrativos.</p>
    <div class="row" style="margin-top:14px"><button class="btn" data-ok>Simular pagamento</button><button class="btn ghost" data-copiar>Copiar código</button><button class="btn ghost" data-fechar>Fechar</button></div></div>`;
  document.body.append(m);
  const fechar = () => m.remove();
  m.addEventListener('click', (ev) => {
    if (ev.target === m || ev.target.closest('[data-fechar]')) fechar();
    if (ev.target.closest('[data-copiar]')) navigator.clipboard?.writeText(codigo).then(() => toast('Código copiado'));
    if (ev.target.closest('[data-ok]')) { fechar(); toast('Pagamento confirmado'); depois?.(); }
  });
  m.addEventListener('keydown', (ev) => ev.key === 'Escape' && fechar());
  $('[data-ok]', m).focus();
}

const cartaoEmpresa = (e) => `<a class="card" href="#/${e.tipo === 'funeraria' ? 'f' : 'c'}/${e.id}">
  <div class="biz">${logo(e)}<div><h3>${esc(e.nome)}</h3><p class="small muted">${esc(e.bairro)} · ${esc(cid(e.cidade).nome)}/${cid(e.cidade).uf} · desde ${e.desde}</p>
  <div class="tags">${e.servicos.slice(0, 3).map((s) => `<span class="tag">${SERV[s]}</span>`).join('')}</div>
  <p class="small" style="margin-top:10px">${e.tipo === 'funeraria' ? `Funeral a partir de <b>${brl(Math.round(PACOTES_PADRAO[0].preco * e.mult))}</b>` : `Jazigo a partir de <b>${brl(Math.round(JAZIGOS_PADRAO[3].preco * e.mult))}</b>`}</p></div></div></a>`;

const opcoesCidade = (sel) => `<option value="">Todas as cidades</option>` + CIDADES.map((c) => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${c.nome} · ${c.uf}</option>`).join('');

/* ---------- páginas ---------- */
const PAGINAS = {
  inicio() {
    const v = velorios(hoje);
    return `<section class="hero"><div class="wrap">
      <div class="kicker" style="color:var(--gold)">Funerárias e cemitérios de todo o Brasil</div>
      <h1>Na hora mais difícil, tudo resolvido num lugar só</h1>
      <p class="lead">Encontre quem está perto, veja o preço fechado antes de contratar, acompanhe o velório e pague pelo celular.</p>
      <form class="search" id="busca-form"><select name="cidade" aria-label="Cidade">${opcoesCidade('piracicaba')}</select>
        <select name="tipo" aria-label="O que procura"><option value="">Funerárias e cemitérios</option><option value="funeraria">Funerárias</option><option value="cemiterio">Cemitérios</option></select>
        <button class="btn">Encontrar</button></form>
      <div class="chips"><a class="chip" href="#/agora">Alguém faleceu agora</a><a class="chip" href="#/velorios">Velórios de hoje (${v.length})</a><a class="chip" href="#/homenagem">Deixar uma homenagem</a><a class="chip" href="#/busca?tipo=funeraria">Fazer um plano</a></div>
    </div></section>
    <section class="band"><div class="wrap">
      <div class="kicker">Como funciona</div><h2>Sem telefonema, sem surpresa no preço</h2>
      <div class="grid g4" style="margin-top:20px">
        ${[['Encontre', 'Funerárias e cemitérios perto de você, com nota e serviços.'], ['Compare', 'Pacotes com preço fechado, item a item, antes de contratar.'], ['Pague', 'Pix ou cartão parcelado, direto para a empresa.'], ['Acompanhe', 'Velório, sepultamento e homenagem na mesma página.']].map(([t, d], i) => `<div class="card flat"><span class="num">${i + 1}</span><h3 style="margin-top:10px">${t}</h3><p class="muted">${d}</p></div>`).join('')}
      </div></div></section>
    <section class="band alt"><div class="wrap">
      <div class="row" style="justify-content:space-between"><div><div class="kicker">Na rede</div><h2>Empresas de ${new Set(EMPRESAS.map((e) => e.cidade)).size} cidades</h2></div><a class="btn ghost" href="#/busca">Ver todas</a></div>
      <div class="grid g3" style="margin-top:20px">${EMPRESAS.filter((e) => ['ipe-branco', 'parque-acacias', 'memorial-horizonte', 'araucaria', 'jardim-dos-ipes', 'serra-azul'].includes(e.id)).map(cartaoEmpresa).join('')}</div>
    </div></section>
    <section class="band"><div class="wrap grid g2" style="align-items:center">
      <div><div class="kicker">Para funerárias e cemitérios</div><h2>Site, pagamento e cobrança, sem montar nada</h2>
        <p class="muted">Cada empresa entra com o próprio acesso e a própria marca. Vende planos, jazigos e coroas online, recebe a taxa em dia e cobra os atrasados primeiro pelo WhatsApp e depois com um cobrador da região.</p>
        <div class="row"><a class="btn dark" href="#/empresas">Conhecer os planos</a><a class="btn ghost" href="#/painel/ipe-branco">Ver o painel</a></div></div>
      <img src="img/capela.jpg" alt="Capela de velório iluminada" style="border-radius:var(--r);aspect-ratio:4/3;object-fit:cover">
    </div></section>`;
  },

  busca(q) {
    const cidade = q.get('cidade') || '', tipo = q.get('tipo') || '', serv = q.get('serv') || '';
    const lista = EMPRESAS.filter((e) => (!cidade || e.cidade === cidade) && (!tipo || e.tipo === tipo) && (!serv || e.servicos.includes(serv)));
    const link = (k, v) => { const p = new URLSearchParams(q); v ? p.set(k, v) : p.delete(k); return '#/busca?' + p; };
    return `<section class="band"><div class="wrap">
      <h1 style="font-size:2.2rem">Encontrar</h1>
      <form class="search" id="busca-form" style="box-shadow:none;border:1px solid var(--rule)"><select name="cidade" aria-label="Cidade">${opcoesCidade(cidade)}</select>
        <select name="tipo" aria-label="Tipo"><option value="">Funerárias e cemitérios</option><option value="funeraria"${tipo === 'funeraria' ? ' selected' : ''}>Funerárias</option><option value="cemiterio"${tipo === 'cemiterio' ? ' selected' : ''}>Cemitérios</option></select>
        <button class="btn">Buscar</button></form>
      <div class="chips">${['24h', 'plano', 'cremacao', 'pet', 'jazigo', 'aovivo'].map((s) => `<a class="chip light" aria-pressed="${serv === s}" href="${link('serv', serv === s ? '' : s)}">${SERV[s]}</a>`).join('')}</div>
      <p class="muted" style="margin:22px 0 10px">${lista.length} ${lista.length === 1 ? 'resultado' : 'resultados'}</p>
      <div class="grid g3">${lista.map(cartaoEmpresa).join('') || '<p>Nada encontrado com esses filtros.</p>'}</div>
    </div></section>`;
  },

  agora() {
    const f = EMPRESAS.filter((e) => e.tipo === 'funeraria' && e.servicos.includes('24h')).slice(0, 3);
    return `<section class="band"><div class="wrap" style="max-width:820px">
      <div class="kicker">Alguém faleceu agora</div><h1 style="font-size:2.4rem">O que fazer, passo a passo</h1>
      <p class="muted">Respire. Você não precisa resolver tudo agora. Siga nesta ordem:</p>
      <div class="steps" style="margin:24px 0">
        <div class="step"><div><h3>Peça a declaração de óbito</h3><p class="muted">No hospital, o médico entrega. Em casa, ligue para o SAMU (192) ou para o médico da família.</p></div></div>
        <div class="step"><div><h3>Chame uma funerária</h3><p class="muted">Ela busca o corpo, cuida dos documentos e do velório. Veja o preço fechado antes.</p></div></div>
        <div class="step"><div><h3>Escolha o cemitério ou a cremação</h3><p class="muted">Se a família já tem jazigo, avise a funerária. Se não, dá para comprar aqui.</p></div></div>
        <div class="step"><div><h3>Avise as pessoas</h3><p class="muted">Compartilhe a página do velório: horário, sala, mapa e homenagens.</p></div></div>
      </div>
      <h2>Funerárias que atendem agora</h2>
      <div class="grid g3" style="margin-top:14px">${f.map(cartaoEmpresa).join('')}</div>
    </div></section>`;
  },

  f(q, id) {
    const e = emp(id); if (!e || e.tipo !== 'funeraria') return PAGINAS.nada();
    const sel = guardado('pac-' + id, { pac: 'tradicional', extras: [] });
    const preco = (p) => Math.round(p * e.mult);
    const pac = PACOTES_PADRAO.find((p) => p.id === sel.pac);
    const total = preco(pac.preco) + sel.extras.reduce((s, x) => s + EXTRAS_PADRAO.find((y) => y.id === x).preco, 0);
    const c = cid(e.cidade);
    return `<div class="cover" style="background-image:url(${e.foto})"></div>
    <div class="wrap"><div class="biz-head">${logo(e, true)}<div><h1>${esc(e.nome)}</h1><p style="margin:0;color:var(--on-dark-2)">${esc(e.bairro)} · ${c.nome}/${c.uf}</p></div></div></div>
    <section class="band" style="padding-top:36px"><div class="wrap grid split">
      <div>
        <div class="tags" style="margin-bottom:18px">${e.servicos.map((s) => `<span class="tag">${SERV[s]}</span>`).join('')}<span class="tag g">Preço fechado</span></div>
        <h2>Escolha o pacote</h2>
        <div class="grid" style="gap:12px;margin:14px 0 28px">${PACOTES_PADRAO.map((p) => `<label class="opt${p.id === sel.pac ? ' on' : ''}"><input type="radio" name="pac" value="${p.id}"${p.id === sel.pac ? ' checked' : ''}><div style="flex:1"><div class="row" style="justify-content:space-between"><b>${p.nome}</b><b>${brl(preco(p.preco))}</b></div><p class="small muted" style="margin:4px 0 0">${p.itens.join(' · ')}</p></div></label>`).join('')}</div>
        <h2>Adicionais</h2>
        <div class="grid g2" style="gap:12px;margin:14px 0 28px">${EXTRAS_PADRAO.map((x) => `<label class="opt${sel.extras.includes(x.id) ? ' on' : ''}"><input type="checkbox" name="extra" value="${x.id}"${sel.extras.includes(x.id) ? ' checked' : ''}><div style="flex:1"><b>${x.nome}</b><p class="small muted" style="margin:2px 0 0">+ ${brl(x.preco)}</p></div></label>`).join('')}</div>
        <div class="card hl"><h3>Plano funeral da ${esc(e.nome.replace('Funerária ', ''))}</h3><p>Família de até 6 pessoas por <b>${brl(Math.round(59 * e.mult))}/mês</b>, débito automático ou Pix. Carência de 90 dias.</p><button class="btn dark" data-plano="${Math.round(59 * e.mult)}">Contratar o plano</button></div>
      </div>
      <aside class="side card">
        <p class="small muted" style="margin:0">Pacote ${pac.nome}${sel.extras.length ? ` + ${sel.extras.length} adiciona${sel.extras.length > 1 ? 'is' : 'l'}` : ''}</p>
        <div class="total"><span>Total</span><span class="price">${brl(total)}</span></div>
        <p class="small muted">ou até 10x de ${brl(Math.ceil(total * 1.12 / 10))} no cartão</p>
        <button class="btn full" data-pagar="${total}">Contratar com Pix</button>
        <a class="btn ghost full" style="margin-top:8px" href="tel:${e.fone.replace(/\D/g, '')}">Ligar 24 h · ${e.fone}</a>
        <p class="small muted" style="margin-top:12px">O dinheiro vai direto para a funerária. Sem taxa escondida.</p>
      </aside>
    </div></section>`;
  },

  c(q, id) {
    const e = emp(id); if (!e || e.tipo !== 'cemiterio') return PAGINAS.nada();
    const c = cid(e.cidade), vs = velorios(hoje).filter((v) => v.cemiterio === id);
    const busca = (q.get('nome') || '').toLowerCase();
    const seps = sepultados(id).filter((s) => !busca || s.nome.toLowerCase().includes(busca)).slice(0, 8);
    return `<div class="cover" style="background-image:url(${e.foto})"></div>
    <div class="wrap"><div class="biz-head">${logo(e, true)}<div><h1>${esc(e.nome)}</h1><p style="margin:0;color:var(--on-dark-2)">${esc(e.bairro)} · ${c.nome}/${c.uf} · ${e.salas.length} salas de velório</p></div></div></div>
    <section class="band" style="padding-top:36px"><div class="wrap">
      <div class="tags" style="margin-bottom:22px">${e.servicos.map((s) => `<span class="tag">${SERV[s]}</span>`).join('')}</div>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h2 style="font-size:1.5rem">Velórios de hoje</h2>${vs.length ? `<div class="table-wrap"><table><tr><th>Nome</th><th>Sala</th><th class="r">Horário</th></tr>${vs.map((v) => `<tr><td><a href="#/homenagem">${esc(v.nome)}</a><div class="small muted">${v.idade} anos</div></td><td>${esc(v.sala)}</td><td class="r">${v.inicio}h–${v.fim}h${e.servicos.includes('aovivo') ? '<div><span class="tag g">Ao vivo</span></div>' : ''}</td></tr>`).join('')}</table></div>` : '<p class="muted">Nenhum velório agora.</p>'}</div>
        <div class="card"><h2 style="font-size:1.5rem">Encontrar um túmulo</h2>
          <form id="sep-form" class="row" style="margin-bottom:10px"><input name="nome" placeholder="Nome da pessoa" value="${esc(q.get('nome') || '')}" aria-label="Nome da pessoa" style="flex:1"><button class="btn">Buscar</button></form>
          <div class="table-wrap"><table><tr><th>Nome</th><th>Local</th><th class="r"></th></tr>${seps.map((s) => `<tr><td>${esc(s.nome)}<div class="small muted">${s.ano}</div></td><td>Quadra ${s.quadra}, lote ${s.lote}</td><td class="r"><button class="btn ghost sm" data-rota="${s.quadra}-${s.lote}">Como chegar</button></td></tr>`).join('') || '<tr><td colspan="3">Ninguém com esse nome.</td></tr>'}</table></div></div>
      </div>
      <h2 style="margin-top:44px">Jazigos à venda</h2>
      <div class="grid g4" style="margin-top:14px">${JAZIGOS_PADRAO.map((j) => { const p = Math.round(j.preco * e.mult); return `<div class="card"><h3>${j.nome}</h3><p class="small muted">${j.desc}</p><p class="price">${brl(p)}</p><p class="small muted">entrada de ${brl(Math.round(p * 0.2))} + 10x</p><button class="btn full" data-pagar="${Math.round(p * 0.2)}" data-titulo="Entrada · ${j.nome}">Reservar com Pix</button></div>`; }).join('')}</div>
      <div class="grid g2" style="margin-top:28px">
        <div class="card hl"><h3>Taxa de manutenção</h3><p>Cessionário paga aqui, por Pix ou débito automático. Valor anual: <b>${brl(Math.round(e.taxa * e.mult))}</b>.</p><button class="btn dark" data-pagar="${Math.round(e.taxa * e.mult)}" data-titulo="Taxa de manutenção ${new Date().getFullYear()}">Pagar a taxa</button></div>
        <div class="card"><h3>Coroas e flores no túmulo</h3><p class="muted">Entregues na sala de velório ou no túmulo, com foto quando chegar.</p><button class="btn ghost" data-pagar="290" data-titulo="Coroa de flores">Enviar coroa · ${brl(290)}</button></div>
      </div>
    </div></section>`;
  },

  velorios() {
    const vs = velorios(hoje);
    return `<section class="band"><div class="wrap">
      <div class="kicker">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</div><h1 style="font-size:2.4rem">Velórios de hoje na rede</h1>
      <div class="card" style="margin-top:20px"><div class="table-wrap"><table><tr><th>Nome</th><th>Cemitério</th><th>Sala</th><th class="r">Horário</th></tr>
      ${vs.map((v) => { const c = emp(v.cemiterio); return `<tr><td><a href="#/homenagem">${esc(v.nome)}</a><div class="small muted">${v.idade} anos</div></td><td><a href="#/c/${c.id}">${esc(c.nome)}</a><div class="small muted">${cid(c.cidade).nome}/${cid(c.cidade).uf}</div></td><td>${esc(v.sala)}</td><td class="r">${v.inicio}h às ${v.fim}h</td></tr>`; }).join('')}</table></div></div>
    </div></section>`;
  },

  homenagem() {
    const h = HOMENAGEM, velas = guardado('velas', h.velas), msgs = guardado('msgs', []).concat(h.mensagens);
    return `<section class="hero" style="--hero-img:url(img/flores-mesa.jpg)"><div class="wrap" style="text-align:center;padding:72px 0 56px">
      <div class="kicker" style="color:var(--gold)">Em memória</div><h1 style="margin:0 auto">${h.nome}</h1>
      <p class="lead" style="margin:10px auto">${h.nasc} – ${h.morte} · ${h.cidade}</p><p style="font-family:var(--serif);font-size:1.3rem;color:#fff;max-width:640px;margin:16px auto 0">“${h.frase}”</p></div></section>
    <section class="band"><div class="wrap grid split">
      <div><h2>A história dela</h2><p style="font-size:1.1rem">${h.historia}</p>
        <h2 style="margin-top:32px">Mensagens</h2>
        <form id="msg-form" class="card flat" style="margin-bottom:14px"><label class="f">Seu nome<input name="de" required maxlength="40"></label><label class="f" style="margin-top:10px">Mensagem<textarea name="txt" rows="3" required maxlength="280"></textarea></label><button class="btn" style="margin-top:10px">Deixar mensagem</button></form>
        ${msgs.map((m) => `<div class="card flat" style="margin-bottom:10px"><p style="margin:0">${esc(m.txt)}</p><p class="small muted" style="margin:6px 0 0">${esc(m.de)}</p></div>`).join('')}
      </div>
      <aside class="side grid" style="gap:16px">
        <div class="card" style="text-align:center"><img src="img/vela.jpg" alt="" style="width:100%;height:150px;object-fit:cover;border-radius:8px"><p class="num" style="margin-top:12px">${velas}</p><p class="muted">velas acesas</p><button class="btn full" data-vela>Acender uma vela</button></div>
        <div class="card"><h3>Placa com QR na lápide</h3><p class="small muted">Quem visita o túmulo lê o QR e abre esta página.</p><div style="display:flex;justify-content:center">${qrSvg(h.nome)}</div></div>
        <div class="card"><h3>Enviar flores</h3><p class="small muted">Entregues no túmulo, com foto.</p><button class="btn ghost full" data-pagar="180" data-titulo="Flores no túmulo">Enviar · ${brl(180)}</button></div>
      </aside></div></section>`;
  },

  empresas() {
    const planos = [['Essencial', 390, ['Site e app com a sua marca', 'Pagamento por Pix e cartão', 'Página de velório e homenagem', 'Até 2 acessos']], ['Profissional', 790, ['Tudo do Essencial', 'Planos com débito automático', 'Cobrança pelo WhatsApp', 'Até 8 acessos'], true], ['Rede', 1490, ['Tudo do Profissional', 'Várias unidades e cidades', 'Cobrador da região', 'Acessos sem limite']]];
    return `<section class="hero" style="--hero-img:url(img/alameda.jpg)"><div class="wrap"><div class="kicker" style="color:var(--gold)">Para funerárias e cemitérios</div><h1>Venda online, receba em dia e cobre quem atrasou</h1><p class="lead">Cada empresa com seu acesso, sua marca e seus preços. O dinheiro cai direto na sua conta, já dividido.</p><div class="row" style="margin-top:20px"><a class="btn" href="#/painel/ipe-branco">Ver painel da funerária</a><a class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.4)" href="#/painel/parque-acacias">Ver painel do cemitério</a></div></div></section>
    <section class="band"><div class="wrap"><h2>Planos</h2><div class="grid g3" style="margin-top:18px">
      ${planos.map(([n, p, it, d]) => `<div class="card${d ? ' hl' : ''}">${d ? '<span class="tag d">Mais escolhido</span>' : ''}<h3 style="margin-top:8px">${n}</h3><p class="price">${brl(p)}<span class="small muted">/mês</span></p><ul>${it.map((i) => `<li>${i}</li>`).join('')}</ul><p class="small muted">+ 2% a 3% das mensalidades pagas pela plataforma</p></div>`).join('')}
    </div></div></section>
    <section class="band alt"><div class="wrap"><div class="kicker">Cobrança por resultado</div><h2>Você só paga se o dinheiro voltar</h2>
      <div class="grid g4" style="margin-top:20px">${[['Lista', 'Você libera a lista de atrasados.'], ['WhatsApp', 'Mensagem gentil com link para pagar.'], ['Cobrador', 'Quem não responde recebe uma visita.'], ['Pagou', 'Pix na hora; você recebe já dividido.']].map(([t, d], i) => `<div class="card flat"><span class="num">${i + 1}</span><h3 style="margin-top:10px">${t}</h3><p class="muted">${d}</p></div>`).join('')}</div>
      <p style="margin-top:20px"><b>20% do atraso recuperado pelo WhatsApp, 30% pelo cobrador</b> e 10% das mensalidades de quem voltou, por 12 meses.</p>
      <a class="btn dark" href="#/cobrador">Ver o app do cobrador</a></div></section>`;
  },

  painel(q, id) {
    const e = emp(id) || emp('ipe-branco');
    const st = guardado('cob-' + e.id, {});
    const lista = atrasados(e.id).map((a) => ({ ...a, status: st[a.id] || a.status }));
    const total = lista.reduce((s, a) => s + a.meses * a.valor, 0);
    const pagos = lista.filter((a) => a.status === 'pago'), rec = pagos.reduce((s, a) => s + a.meses * a.valor, 0);
    const fun = e.tipo === 'funeraria';
    const ROT = { novo: 'Novo', wa: 'WhatsApp enviado', visita: 'Visita marcada', pago: 'Pagou', nao: 'Não pagou' };
    const outras = EMPRESAS.filter((x) => ['ipe-branco', 'parque-acacias', 'memorial-horizonte'].includes(x.id));
    return `<div class="app"><aside><div class="brand-side" style="padding:4px 12px 18px"><div class="biz">${logo(e)}<div><b style="color:#fff">${esc(e.nome)}</b><div class="small" style="color:var(--on-dark-2)">${fun ? 'Funerária' : 'Cemitério'}</div></div></div></div>
      <a href="#/painel/${e.id}" aria-current="page">Cobrança</a><a href="#/${fun ? 'f' : 'c'}/${e.id}">Minha página</a>${outras.filter((x) => x.id !== e.id).map((x) => `<a href="#/painel/${x.id}">Trocar: ${esc(x.nome)}</a>`).join('')}<a href="#/cobrador">App do cobrador</a></aside>
    <main><div class="kicker">Painel · demonstração</div><h1 style="font-size:2rem">Bom dia, equipe da ${esc(e.nome.replace(/^(Funerária|Cemitério)\s+/, ''))}</h1>
      <div class="grid g4" style="margin:18px 0">
        <div class="kpi"><div class="v">${fun ? '1.480' : '9.860'}</div><div class="l">${fun ? 'planos ativos' : 'cessionários'}</div></div>
        <div class="kpi"><div class="v">${brl(fun ? 87300 : 172000)}</div><div class="l">${fun ? 'mensalidades este mês' : 'taxas este ano'}</div></div>
        <div class="kpi"><div class="v">${lista.length}</div><div class="l">em atraso nesta lista</div></div>
        <div class="kpi"><div class="v">${brl(rec)}</div><div class="l">recuperado de ${brl(total)}</div><div class="bar" style="margin-top:8px"><i style="width:${Math.round(rec / total * 100)}%"></i></div></div>
      </div>
      <div class="card"><div class="row" style="justify-content:space-between"><h2 style="font-size:1.4rem;margin:0">Atrasados</h2><button class="btn sm" data-wa-todos>Mandar WhatsApp para os novos</button></div>
      <div class="table-wrap" style="margin-top:10px"><table><tr><th>${fun ? 'Titular' : 'Cessionário'}</th><th>Endereço</th><th class="r">Atraso</th><th>Situação</th><th class="r"></th></tr>
      ${lista.map((a) => `<tr><td>${esc(a.nome)}</td><td>${esc(a.end)}<div class="small muted">${esc(a.bairro)}</div></td><td class="r">${brl(a.meses * a.valor)}<div class="small muted">${a.meses} ${a.meses > 1 ? 'meses' : 'mês'}</div></td><td><span class="status s-${a.status}">${ROT[a.status]}</span></td>
      <td class="r">${a.status === 'novo' ? `<button class="btn ghost sm" data-st="${a.id}:wa">WhatsApp</button>` : a.status === 'wa' ? `<button class="btn ghost sm" data-st="${a.id}:visita">Mandar cobrador</button>` : a.status === 'visita' ? `<button class="btn ghost sm" data-st="${a.id}:pago">Marcar pago</button>` : ''}</td></tr>`).join('')}</table></div></div>
    </main></div>`;
  },

  cobrador() {
    const e = emp('ipe-branco'), st = guardado('cob-' + e.id, {});
    const rota = atrasados(e.id).map((a) => ({ ...a, status: st[a.id] || a.status })).filter((a) => a.status === 'visita' || a.status === 'wa').slice(0, 6);
    const feitos = Object.values(guardado('cob-' + e.id, {})).filter((s) => s === 'pago').length;
    return `<section class="band"><div class="wrap" style="max-width:560px">
      <div class="kicker">App do cobrador · demonstração</div><h1 style="font-size:2rem">Rota de hoje · Carlos</h1>
      <div class="grid g2" style="margin:14px 0"><div class="kpi"><div class="v">${rota.length}</div><div class="l">visitas na rota</div></div><div class="kpi"><div class="v">${brl(feitos * 25)}</div><div class="l">comissão hoje</div></div></div>
      <div class="mapa card flat" style="padding:0;overflow:hidden"><svg viewBox="0 0 400 200" role="img" aria-label="Mapa da rota"><path d="M0 60 H400 M0 140 H400 M90 0 V200 M210 0 V200 M320 0 V200" stroke="#fff" stroke-width="10"/><polyline points="40,170 90,140 210,140 210,60 320,60 360,30" fill="none" stroke="#C8792C" stroke-width="4" stroke-dasharray="8 6"/>${rota.map((_, i) => { const p = [[90, 140], [210, 140], [210, 60], [320, 60], [360, 30], [150, 60]][i]; return `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="#5B4632"/><text x="${p[0]}" y="${p[1] + 4}" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">${i + 1}</text>`; }).join('')}</svg></div>
      <div class="grid" style="gap:12px;margin-top:16px">${rota.map((a, i) => `<div class="card"><div class="row" style="justify-content:space-between"><b>${i + 1}. ${esc(a.nome)}</b><span class="price" style="font-size:1.2rem">${brl(a.meses * a.valor)}</span></div><p class="small muted">${esc(a.end)} · ${esc(a.bairro)} · ${a.meses} ${a.meses > 1 ? 'meses' : 'mês'} em atraso</p>
        <div class="row"><button class="btn sm" data-cobrar="${a.id}" data-valor="${a.meses * a.valor}">Receber com Pix</button><button class="btn ghost sm" data-st="${a.id}:nao">Não estava</button><button class="btn ghost sm" data-plano-novo>Vender plano novo</button></div></div>`).join('') || '<p class="card">Rota concluída. Bom trabalho!</p>'}</div>
      <p class="small muted" style="margin-top:14px">No painel da funerária, “Mandar cobrador” coloca a pessoa nesta rota.</p>
    </div></section>`;
  },

  nada() { return `<section class="band"><div class="wrap"><h1>Página não encontrada</h1><a class="btn" href="#/">Voltar ao início</a></div></section>`; },
};

/* ---------- rotas e ações ---------- */
function render() {
  const [caminho, qs] = (location.hash.slice(2) || '').split('?');
  const [nome, id] = caminho.split('/');
  const fn = PAGINAS[nome || 'inicio'] || PAGINAS.nada;
  app.innerHTML = fn(new URLSearchParams(qs || ''), id);
  document.querySelectorAll('nav.main a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href').split(/[/?]/)[1] === (nome || '-')));
  $('#nav').classList.remove('open');
  if (!render.mesma) window.scrollTo(0, 0);
  render.mesma = false;
}
const mudarSemRolar = (h) => { render.mesma = true; location.hash === h ? render() : (location.hash = h); };

app.addEventListener('submit', (ev) => {
  ev.preventDefault(); const f = ev.target, d = new FormData(f);
  if (f.id === 'busca-form') { const p = new URLSearchParams(); for (const [k, v] of d) if (v) p.set(k, v); location.hash = '#/busca?' + p; }
  if (f.id === 'sep-form') mudarSemRolar(location.hash.split('?')[0] + '?nome=' + encodeURIComponent(d.get('nome')));
  if (f.id === 'msg-form') { guardar('msgs', [{ de: d.get('de'), txt: d.get('txt') }, ...guardado('msgs', [])]); mudarSemRolar(location.hash); toast('Mensagem publicada'); }
});

app.addEventListener('change', (ev) => {
  const id = location.hash.split('/')[2], k = 'pac-' + id, s = guardado(k, { pac: 'tradicional', extras: [] });
  if (ev.target.name === 'pac') s.pac = ev.target.value;
  else if (ev.target.name === 'extra') s.extras = [...app.querySelectorAll('[name=extra]:checked')].map((x) => x.value);
  else return;
  guardar(k, s); mudarSemRolar(location.hash);
});

app.addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  const emp1 = location.hash.split('/')[2] || 'ipe-branco';
  const mudar = (empId, alvo, novo) => { const s = guardado('cob-' + empId, {}); s[alvo] = novo; guardar('cob-' + empId, s); mudarSemRolar(location.hash); };
  if (b.dataset.pagar) pagar(b.dataset.titulo || 'Contratar funeral', Number(b.dataset.pagar));
  if (b.dataset.plano) pagar('Primeira mensalidade do plano', Number(b.dataset.plano), () => toast('Plano ativo. Carteirinha enviada no WhatsApp.'));
  if (b.dataset.vela !== undefined) { guardar('velas', guardado('velas', HOMENAGEM.velas) + 1); mudarSemRolar(location.hash); toast('Vela acesa'); }
  if (b.dataset.rota) toast(`Abrindo o caminho a pé até a quadra ${b.dataset.rota.replace('-', ', lote ')}`);
  if (b.dataset.st) { const [alvo, novo] = b.dataset.st.split(':'); const empId = location.hash.startsWith('#/cobrador') ? 'ipe-branco' : emp1; mudar(empId, alvo, novo); toast({ wa: 'WhatsApp enviado com o link de pagamento', visita: 'Colocado na rota do cobrador', pago: 'Marcado como pago', nao: 'Visita registrada: não estava' }[novo]); }
  if (b.dataset.waTodos !== undefined) { const s = guardado('cob-' + emp1, {}); atrasados(emp1).forEach((a) => { if ((s[a.id] || a.status) === 'novo') s[a.id] = 'wa'; }); guardar('cob-' + emp1, s); mudarSemRolar(location.hash); toast('WhatsApp enviado para todos os novos'); }
  if (b.dataset.cobrar) pagar('Receber do cliente', Number(b.dataset.valor), () => mudar('ipe-branco', b.dataset.cobrar, 'pago'));
  if (b.dataset.planoNovo !== undefined) pagar('Plano funeral novo · 1ª mensalidade', 59, () => toast('Plano novo vendido. Comissão registrada.'));
});

$('#menu').addEventListener('click', (ev) => { const n = $('#nav'); n.classList.toggle('open'); ev.currentTarget.setAttribute('aria-expanded', n.classList.contains('open')); });
addEventListener('hashchange', render);
render();
