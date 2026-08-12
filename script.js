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

function getTechChips(repo){
  const techs = new Set();
  if(repo.language){
    techs.add(repo.language);
  }
  if(repo.topics){
    repo.topics.forEach(topic => {
      const normalized = topic.toLowerCase();
      const allowed = ['react','vue','angular','svelte','node','express','firebase','docker','flutter','django','rails','laravel','typescript','javascript','python','go','rust','java','php','spring'];
      if(allowed.includes(normalized)){
        techs.add(normalized);
      }
    });
  }
  return Array.from(techs).slice(0, 5);
}

function techLabel(iconName){
  const map = {
    javascript: 'JS',
    typescript: 'TS',
    html: 'HTML',
    css: 'CSS',
    python: 'Python',
    dart: 'Dart',
    flutter: 'Flutter',
    react: 'React',
    node: 'Node',
    express: 'Express',
    firebase: 'Firebase',
    docker: 'Docker',
    vue: 'Vue',
    angular: 'Angular',
    svelte: 'Svelte',
    next: 'Next.js',
    nuxt: 'Nuxt',
    rails: 'Rails',
    laravel: 'Laravel',
    go: 'Go',
    rust: 'Rust',
    java: 'Java',
    spring: 'Spring',
    php: 'PHP',
    c: 'C',
    'c++': 'C++',
    'c#': 'C#'
  };
  return map[iconName.toLowerCase()] || iconName.charAt(0).toUpperCase() + iconName.slice(1);
}

function renderTechIcons(repo){
  const techs = getTechChips(repo);
  if(!techs.length) return '';
  return `<div class="tech-icons">${techs.map(t => `<span class="tech-chip">${techLabel(t)}</span>`).join('')}</div>`;
}

function renderRepoCard(repo){
  const summary = repo.description ? repo.description : 'Resumo rápido do repositório não disponível.';
  const readmeUrl = `https://github.com/${username}/${repo.name}/blob/${repo.default_branch}/README.md`;
  const techIcons = renderTechIcons(repo);
  const updated = new Date(repo.updated_at).toLocaleDateString('pt-BR', { year:'numeric', month:'short' });

  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `
    <h3><a href="${repo.html_url}" target="_blank">${repo.name}</a></h3>
    ${techIcons}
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
    repos.forEach(r => projectsList.appendChild(renderRepoCard(r)));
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
    <div class="repo-summary">Este repositório contém o app freelance 360 dentro do projeto Garapuvu. Consulte o README para detalhes de arquitetura, funções, deploy e histórico de versão.</div>
    <a class="readme-link" href="${readmeUrl}" target="_blank"><span class="chev" aria-hidden="true">&gt;&gt;</span> Ver README do Garapuvu</a>
  `;
  section.appendChild(container);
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
