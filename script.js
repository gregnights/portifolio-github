const username = 'gregnights';
const projectsList = document.getElementById('projectsList');
const yearSpan = document.getElementById('year');
const refreshBtn = document.getElementById('refreshRepos');
const exportBtn = document.getElementById('exportPdf');

yearSpan.textContent = new Date().getFullYear();

async function fetchJSON(url){
  const res = await fetch(url);
  if(!res.ok) throw new Error(res.status);
  return res.json();
}

async function fetchText(url){
  const res = await fetch(url);
  if(!res.ok) throw new Error(res.status);
  return res.text();
}

async function tryReadme(user, repo){
  const branches = ['main','master'];
  for(const b of branches){
    const url = `https://raw.githubusercontent.com/${user}/${repo}/${b}/README.md`;
    try{
      const text = await fetchText(url);
      return text;
    }catch(e){
      // try next
    }
  }
  return null;
}

function renderRepoCard(repo, readmeHtml){
  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `
    <h3><a href="${repo.html_url}" target="_blank">${repo.name}</a></h3>
    <div class="repo-desc">${repo.description || ''}</div>
    <div class="readme">${readmeHtml || ''}</div>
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
    for(const r of repos){
      const repoDiv = document.createElement('div');
      repoDiv.className = 'card';
      repoDiv.innerHTML = `<h3><a href="${r.html_url}" target="_blank">${r.name}</a></h3><div class="repo-desc">${r.description||''}</div><div class="readme muted">Carregando README...</div>`;
      projectsList.appendChild(repoDiv);
      // fetch readme
      try{
        const md = await tryReadme(username, r.name);
        const readmeEl = repoDiv.querySelector('.readme');
        if(md){
          readmeEl.classList.remove('muted');
          readmeEl.innerHTML = marked.parse(md.substring(0, 2000));
        }else{
          readmeEl.textContent = '(README não encontrado)';
        }
      }catch(e){
        const readmeEl = repoDiv.querySelector('.readme');
        readmeEl.textContent = '(Erro ao carregar README)';
      }
    }
    // Highlight Garapuvu if present
    const g = repos.find(r=>/garapuvu/i.test(r.name));
    if(g){
      highlightGarapuvu(g);
    }
  }catch(err){
    projectsList.innerHTML = `<p class="muted">Erro ao buscar repositórios: ${err.message}</p>`;
  }
}

async function highlightGarapuvu(repo){
  try{
    const md = await tryReadme(username, repo.name);
    const section = document.getElementById('garapuvu');
    if(md){
      const html = marked.parse(md);
      // append README content to the Garapuvu section
      const container = document.createElement('div');
      container.className = 'card';
      container.innerHTML = `<h4><a href="${repo.html_url}" target="_blank">${repo.name} — README</a></h4>${html}`;
      section.appendChild(container);
    }
  }catch(e){
    console.warn('Não foi possível carregar README do Garapuvu', e);
  }
}

refreshBtn.addEventListener('click', ()=>{
  loadRepos();
});

exportBtn.addEventListener('click', ()=>{
  const cv = document.getElementById('cv');
  const opt = {
    margin:       0.5,
    filename:     'curriculo.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
  };
  html2pdf().set(opt).from(document.getElementById('cv')).save();
});

// Auto-load on open
loadRepos();
