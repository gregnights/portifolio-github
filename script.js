const username = 'gregnights';
const projectsList = document.getElementById('projectsList');
const yearSpan = document.getElementById('year');
const exportBtn = document.querySelector('[data-testid="export-pdf-button"]');
const cvSection = document.querySelector('[data-testid="section-cv"]');

yearSpan.textContent = new Date().getFullYear();

async function fetchJSON(url){
  const res = await fetch(url);
  if(!res.ok) throw new Error(res.status);
  return res.json();
}

// Cores do linguist, as mesmas que o GitHub usa na barra de linguagens
const LANG_COLORS = {
  'HTML':'#e34c26', 'JavaScript':'#f1e05a', 'CSS':'#563d7c', 'TypeScript':'#3178c6',
  'Python':'#3572A5', 'Java':'#b07219', 'Shell':'#89e051', 'Batchfile':'#C1F12E',
  'Makefile':'#427819', 'Dockerfile':'#384d54', 'Dart':'#00B4AB', 'PHP':'#4F5D95',
  'Ruby':'#701516', 'Go':'#00ADD8', 'Rust':'#dea584', 'C':'#555555', 'C++':'#f34b7d',
  'C#':'#178600', 'Vue':'#41b883', 'SCSS':'#c6538c', 'Kotlin':'#A97BFF',
  'Swift':'#F05138', 'Jupyter Notebook':'#DA5B0B', 'EJS':'#a91e50'
};

function langColor(nome){
  return LANG_COLORS[nome] || '#00e5ff';
}

// O campo repo.language traz só a linguagem principal e vem null em vários
// repositórios. O endpoint /languages devolve os bytes por linguagem, que é
// de onde sai a barra de porcentagens exibida no próprio GitHub.
async function fetchLanguages(repo){
  try{
    return await fetchJSON(repo.languages_url);
  }catch(e){
    return null;
  }
}

function toPercent(langs){
  const total = Object.values(langs).reduce((a, b) => a + b, 0);
  if(!total) return [];
  return Object.entries(langs)
    .sort((a, b) => b[1] - a[1])
    .map(([nome, bytes]) => ({ nome, pct: (100 * bytes) / total }));
}

function renderLanguages(lista){
  const resumo = lista.map(l => `${l.nome} ${l.pct.toFixed(1)}%`);
  const barra = lista.map(l =>
    `<span class="lang-seg" style="width:${l.pct}%;background:${langColor(l.nome)}"></span>`
  ).join('');
  const chips = lista.slice(0, 4).map(l =>
    `<span class="lang-chip"><i class="lang-dot" style="background:${langColor(l.nome)}"></i>${l.nome} ${l.pct.toFixed(1)}%</span>`
  ).join('');
  return `<div class="lang-bar" role="img" aria-label="Linguagens: ${resumo.join(', ')}">${barra}</div>
    <div class="lang-list">${chips}</div>`;
}

// Preenche depois da renderização do card, para não atrasar a lista
async function fillLanguages(repo, card){
  const slot = card.querySelector('.langs');
  if(!slot) return;
  const langs = await fetchLanguages(repo);
  let lista = langs ? toPercent(langs) : [];
  if(!lista.length && repo.language){
    lista = [{ nome: repo.language, pct: 100 }];
  }
  if(!lista.length){
    slot.remove();
    return;
  }
  slot.innerHTML = renderLanguages(lista);
}

function renderRepoCard(repo){
  const summary = repo.description ? repo.description : 'Resumo rápido do repositório não disponível.';
  const readmeUrl = `https://github.com/${username}/${repo.name}/blob/${repo.default_branch}/README.md`;
  const updated = new Date(repo.updated_at).toLocaleDateString('pt-BR', { year:'numeric', month:'short' });

  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `
    <h3><a href="${repo.html_url}" target="_blank">${repo.name}</a></h3>
    <div class="langs"></div>
    <div class="repo-summary">${summary}</div>
    <div class="repo-meta">Última atualização: ${updated}</div>
    <a class="readme-link" href="${readmeUrl}" target="_blank"><span class="chev" aria-hidden="true">&gt;&gt;</span> Ver README</a>
  `;
  return div;
}

async function loadRepos(){
  projectsList.innerHTML = '<p class="muted">Carregando projetos...</p>';
  try{
    const repos = await fetchJSON(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`);
    if(!repos || repos.length===0){
      projectsList.innerHTML = '<p class="muted">Nenhum repositório encontrado.</p>';
      return;
    }
    projectsList.innerHTML = '';
    repos.forEach(r => {
      const card = renderRepoCard(r);
      projectsList.appendChild(card);
      fillLanguages(r, card);
    });
    const g = repos.find(r=>/garapuvu/i.test(r.name));
    if(g){
      highlightGarapuvu(g);
    }
  }catch(err){
    projectsList.innerHTML = `<p class="muted">Erro ao buscar repositórios: ${err.message}</p>`;
  }
}

function highlightGarapuvu(repo){
  const section = document.getElementById('garapuvu');
  const readmeUrl = `https://github.com/${username}/${repo.name}/blob/${repo.default_branch}/README.md`;
  const container = document.createElement('div');
  container.className = 'card';
  container.innerHTML = `
    <h4><a href="${repo.html_url}" target="_blank">${repo.name} — README</a></h4>
    <div class="langs"></div>
    <div class="repo-summary">Este repositório contém o app freelance 360 dentro do projeto Garapuvu. Consulte o README para detalhes de arquitetura, funções, deploy e histórico de versão.</div>
    <a class="readme-link" href="${readmeUrl}" target="_blank"><span class="chev" aria-hidden="true">&gt;&gt;</span> Ver README do Garapuvu</a>
  `;
  section.appendChild(container);
  fillLanguages(repo, container);
}

exportBtn.addEventListener('click', async ()=>{
  const opt = {
    margin:       0.5,
    filename:     'curriculo-gregor-neetzow.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    // o html2pdf sempre clona para um container branco: o fundo precisa acompanhar
    html2canvas:  { scale: 2, backgroundColor: '#ffffff', useCORS: true },
    jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' },
    pagebreak:    { mode: ['avoid-all', 'css'] }
  };

  // troca para o tema de impressão só durante a geração
  cvSection.classList.add('pdf-export');
  exportBtn.disabled = true;
  try{
    await html2pdf().set(opt).from(cvSection).save();
  }catch(err){
    console.error('Falha ao exportar o currículo em PDF', err);
    alert('Não foi possível gerar o PDF. Tente novamente.');
  }finally{
    cvSection.classList.remove('pdf-export');
    exportBtn.disabled = false;
  }
});

// Auto-load on open
loadRepos();
