const courses = window.COURSES || [];
const perPage = 18;
let currentPage = 1;
const favorites = new Set(JSON.parse(localStorage.getItem("moocFavorites") || "[]"));
const $ = (id) => document.getElementById(id);
const unique = (arr) => [...new Set(arr.filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const categoryColors = {
  "Programas básicos":"#64748b",
  "Educação":"#1873d3",
  "Artes e humanidades":"#7b61a8",
  "Ciências sociais, jornalismo e informação":"#167d8d",
  "Negócios, administração e direito":"#c47a22",
  "Ciências naturais, matemática e estatística":"#d6a11d",
  "Computação e Tecnologias da Informação e Comunicação (TIC)":"#135f9c",
  "Engenharia, produção e construção":"#526d82",
  "Agricultura, silvicultura, pesca e veterinária":"#4f8b52",
  "Saúde e bem-estar":"#2f8f6b",
  "Serviços":"#d97706",
  "Outras áreas":"#747b84"
};
const iconPaths = {
  "Programas básicos":"<path d='M5 4h14v16H5z'/><path d='M8 8h8M8 12h8M8 16h5'/>",
  "Educação":"<path d='m3 10 9-5 9 5-9 5-9-5zm3 3.5V18c3.5 2 8.5 2 12 0v-4.5'/>",
  "Artes e humanidades":"<path d='M4 19.5V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2.5z'/><path d='M8 7h7M8 11h7'/>",
  "Ciências sociais, jornalismo e informação":"<path d='M4 6h16v12H4z'/><path d='M8 10h8M8 14h5'/><path d='M7 3v3M17 3v3'/>",
  "Negócios, administração e direito":"<path d='M4 20V10m6 10V4m6 16v-7m4 7H2'/>",
  "Ciências naturais, matemática e estatística":"<path d='M18 5H7l6 7-6 7h11'/><circle cx='18' cy='17' r='2'/>",
  "Computação e Tecnologias da Informação e Comunicação (TIC)":"<rect x='3' y='4' width='18' height='13' rx='2'/><path d='M8 21h8m-4-4v4'/>",
  "Engenharia, produção e construção":"<path d='M4 20h16M6 20V9l6-5 6 5v11'/><path d='M9 20v-6h6v6'/>",
  "Agricultura, silvicultura, pesca e veterinária":"<path d='M20 4C12 4 6 8 6 15c0 3 2 5 5 5 7 0 9-8 9-16z'/><path d='M4 21c3-6 7-9 12-12'/>",
  "Saúde e bem-estar":"<path d='M12 21s-7-4.5-9.5-8.6C.5 9 2.2 5 6.2 5c2.1 0 3.3 1.3 3.8 2.2C10.5 6.3 11.7 5 13.8 5c4 0 5.7 4 3.7 7.4C15 16.5 12 21 12 21z'/>",
  "Serviços":"<circle cx='12' cy='12' r='8'/><path d='M12 8v8M8 12h8'/>",
  "Outras áreas":"<circle cx='12' cy='12' r='8'/><path d='M12 8v8M8 12h8'/>"
};
function svgIcon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths["Outras áreas"]}</svg>`}
function hoursValue(text){const match=String(text).match(/(\d+(?:[.,]\d+)?)/);return match?Number(match[1].replace(",",".")):99999}
function saveFavorites(){localStorage.setItem("moocFavorites",JSON.stringify([...favorites]))}
function toggleFavorite(id){favorites.has(id)?favorites.delete(id):favorites.add(id);saveFavorites();renderCurrent()}
function cleanCourseTitle(c){
  let title=String(c.nome||"").replace(/\s+/g," ").trim();
  title=title.replace(/\s+(?:UFRN|SEDIS|LAIS|ESUFRN|ESPECIALIZA[- ]AUDSUS|EBSERH|HUOL|MS|FIOCRUZ|OPAS|UAB|NAVI|IFRN|MPEENSA)(?:\s*\/\s*[^|]+)+$/i,"");
  title=title.replace(/\s+(?:UFRN|UFSC|UFRGS|UFES|UFSM|UFC|UFMA|UFVJM|UFSCAR|UFPR|UNB)\s*\/.*$/i,"");
  return title.trim() || String(c.nome||"Curso");
}
function cleanSummary(c){
  let text=String(c.observacoes||"").replace(/\s+/g," ").trim();

  text=text.replace(/Certificado\s*:\s*[^.;]+[.;]?\s*/gi,"");
  text=text.replace(/Certifica(?:ção|cao)\s*:\s*[^.;]+[.;]?\s*/gi,"");
  text=text.replace(/N[ií]vel\s*:\s*[^.;]+[.;]?\s*/gi,"");
  text=text.replace(/Ano\s*:\s*[^.;]+[.;]?\s*/gi,"");
  text=text.replace(/Idioma\s*:\s*[^.;]+[.;]?\s*/gi,"");
  text=text.replace(/Modalidade\s*:\s*[^.;]+[.;]?\s*/gi,"");

  text=text.replace(/(?:Realiza(?:ção|cao)|Parceria|Institui(?:ção|cao|ções|coes)|Produzido por)\s*:\s*[^.]*\b(?:UFRN|SEDIS|LAIS|MS)\b[^.]*\.?/gi,"");
  text=text.replace(/\bUFRN\s*\/\s*SEDIS\s*\/\s*LAIS(?:\s*\/\s*(?:ESUFRN|ESPECIALIZA[- ]AUDSUS|EBSERH|HUOL|MS|FIOCRUZ|OPAS|UAB|UC|NAVI|IFRN|MPEENSA))*\b[.;]?/gi,"");
  text=text.replace(/\b(?:SEDIS|LAIS|ESUFRN|ESPECIALIZA[- ]AUDSUS|EBSERH|HUOL|MPEENSA)\s*\/\s*(?:MS|UFRN)\b[.;]?/gi,"");

  text=text.replace(/\s*[;|]\s*/g,". ");
  text=text.replace(/\s+\./g,".");
  text=text.replace(/\.{2,}/g,".");
  text=text.replace(/\s+/g," ").trim();

  const technicalOnly=/^(?:não identificado|informação não disponível|sim|não|gratuito|extensão|básico|curso online|curso livre)[\s.,;-]*$/i;
  if(!text || text.length<35 || technicalOnly.test(text)){
    return "MOOC gratuito e autoinstrucional.";
  }
  return text;
}
function courseCard(c){
  const active=favorites.has(c.id)?"active":"";
  const accent=categoryColors[c.categoria]||categoryColors["Outras áreas"];
  return `<article class="course-card" style="--accent:${accent}">
    <span class="tag">${escapeHtml(c.categoria)}</span>
    <h3>${escapeHtml(cleanCourseTitle(c))}</h3>
    <div class="university">${escapeHtml(c.universidade)}</div>
    <div class="course-meta"><span class="pill">${escapeHtml(c.carga)}</span><span class="pill">${escapeHtml(c.certificado)}</span></div>
    <p class="summary">${escapeHtml(cleanSummary(c))}</p>
    <div class="card-actions"><button class="favorite ${active}" onclick="toggleFavorite('${c.id}')" aria-label="Favoritar">♥</button><a class="primary" href="#curso/${encodeURIComponent(c.slug)}">Ver detalhes</a></div>
  </article>`;
}
function showPage(id){document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));$(id).classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"})}
function populateSelect(id, values){const el=$(id);values.forEach(v=>el.insertAdjacentHTML("beforeend",`<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`))}
function init(){
  populateSelect("categoryFilter",unique(courses.map(c=>c.categoria)));
  populateSelect("universityFilter",unique(courses.map(c=>c.universidade)));
  populateSelect("stateFilter",unique(courses.map(c=>c.estado)));
  populateSelect("certificateFilter",unique(courses.map(c=>c.certificado)));
  renderCategories();renderFeatured();renderUniversities();
  ["searchInput","categoryFilter","universityFilter","stateFilter","certificateFilter","sortFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",()=>{currentPage=1;renderCourses()}));
  $("clearFilters").onclick=()=>{["searchInput","categoryFilter","universityFilter","stateFilter","certificateFilter"].forEach(id=>$(id).value="");$("sortFilter").value="name";currentPage=1;renderCourses()};
  $("prevPage").onclick=()=>{if(currentPage>1){currentPage--;renderCourses()}};$("nextPage").onclick=()=>{currentPage++;renderCourses()};
  $("heroSearchButton").onclick=heroSearch;$("heroSearch").addEventListener("keydown",e=>{if(e.key==="Enter")heroSearch()});
  $("menuButton").onclick=()=>$("mainNav").classList.toggle("open");window.addEventListener("hashchange",route);route();
}
function heroSearch(){$("searchInput").value=$("heroSearch").value;location.hash="cursos";currentPage=1;renderCourses()}
function renderCategories(){const counts=Object.entries(courses.reduce((a,c)=>(a[c.categoria]=(a[c.categoria]||0)+1,a),{})).sort((a,b)=>b[1]-a[1]);$("categoryGrid").innerHTML=counts.map(([name,count])=>`<article class="category-card" style="--accent:${categoryColors[name]||categoryColors["Outras áreas"]}" onclick="openCategory('${encodeURIComponent(name)}')"><div class="category-icon">${svgIcon(name)}</div><h3>${escapeHtml(name)}</h3><p>${count.toLocaleString("pt-BR")} cursos</p></article>`).join("")}
function openCategory(name){$("categoryFilter").value=decodeURIComponent(name);location.hash="cursos";currentPage=1;renderCourses()}
function renderFeatured(){$("featuredCourses").innerHTML=courses.slice(0,6).map(courseCard).join("")}
function filteredCourses(){const q=$("searchInput").value.trim().toLowerCase(),cat=$("categoryFilter").value,univ=$("universityFilter").value,state=$("stateFilter").value,cert=$("certificateFilter").value;let list=courses.filter(c=>(!q||[c.nome,c.universidade,c.palavrasChave,c.observacoes,c.plataforma].join(" ").toLowerCase().includes(q))&&(!cat||c.categoria===cat)&&(!univ||c.universidade===univ)&&(!state||c.estado===state)&&(!cert||c.certificado===cert));const sort=$("sortFilter").value;list.sort((a,b)=>sort==="university"?a.universidade.localeCompare(b.universidade,"pt-BR"):sort==="hours"?hoursValue(a.carga)-hoursValue(b.carga):a.nome.localeCompare(b.nome,"pt-BR"));return list}
function renderCourses(){const list=filteredCourses(),pages=Math.max(1,Math.ceil(list.length/perPage));if(currentPage>pages)currentPage=pages;const start=(currentPage-1)*perPage;$("courseGrid").innerHTML=list.slice(start,start+perPage).map(courseCard).join("")||`<div class="notice"><strong>Nenhum curso encontrado.</strong><p>Tente remover alguns filtros.</p></div>`;$("resultsText").textContent=`${list.length.toLocaleString("pt-BR")} cursos encontrados`;$("pageInfo").textContent=`Página ${currentPage} de ${pages}`;$("prevPage").disabled=currentPage===1;$("nextPage").disabled=currentPage===pages;const labels=[["searchInput","Busca"],["categoryFilter","Área CINE Brasil"],["universityFilter","Universidade"],["stateFilter","Estado"],["certificateFilter","Certificado"]].filter(([id])=>$(id).value).map(([id,label])=>`${label}: ${$(id).value}`);$("activeFilters").textContent=labels.join(" • ")}
function renderUniversities(){const groups={};courses.forEach(c=>{groups[c.universidade]??={count:0,platforms:new Set(),state:c.estado};groups[c.universidade].count++;groups[c.universidade].platforms.add(c.plataforma)});$("universityGrid").innerHTML=Object.entries(groups).sort((a,b)=>b[1].count-a[1].count).map(([name,g])=>`<article class="university-card" onclick="filterUniversity('${encodeURIComponent(name)}')"><strong>${g.count}</strong><h3>${escapeHtml(name)}</h3><p>${escapeHtml(g.state)} · ${escapeHtml([...g.platforms].join(", "))}</p><span class="text-link">Ver cursos →</span></article>`).join("")}
function filterUniversity(name){$("universityFilter").value=decodeURIComponent(name);location.hash="cursos";currentPage=1;renderCourses()}
function renderFavorites(){const list=courses.filter(c=>favorites.has(c.id));$("favoriteGrid").innerHTML=list.map(courseCard).join("")||`<div class="notice"><strong>Você ainda não favoritou cursos.</strong><p>Use o coração nos cartões para montar sua seleção.</p></div>`}
function renderDetail(slug){const c=courses.find(x=>x.slug===decodeURIComponent(slug));if(!c){location.hash="cursos";return}const site=c.site&&c.site!=="Informação não disponível"?`<a class="official-link" href="${escapeHtml(c.site)}" target="_blank" rel="noopener">Acessar página oficial ↗</a>`:"";$("courseDetail").innerHTML=`<div class="detail-shell"><a class="back-link" href="#cursos">← Voltar aos cursos</a><article class="detail-card"><span class="tag">${escapeHtml(c.categoria)}</span><div class="detail-grid"><div><h1>${escapeHtml(cleanCourseTitle(c))}</h1><p class="university">${escapeHtml(c.universidade)}</p><h2>Sobre o curso</h2><p>${escapeHtml(cleanSummary(c))}</p><h3>Palavras-chave</h3><div class="course-meta">${c.palavrasChave.split(";").map(k=>`<span class="pill">${escapeHtml(k.trim())}</span>`).join("")}</div></div><aside class="detail-side"><dl><dt>Carga horária</dt><dd>${escapeHtml(c.carga)}</dd><dt>Certificado</dt><dd>${escapeHtml(c.certificado)}</dd><dt>Plataforma</dt><dd>${escapeHtml(c.plataforma)}</dd><dt>Estado</dt><dd>${escapeHtml(c.estado)}</dd><dt>Área CINE Brasil</dt><dd>${escapeHtml(c.categoria)}</dd></dl>${site}<button class="button secondary full favorite ${favorites.has(c.id)?"active":""}" onclick="toggleFavorite('${c.id}')">♥ Favoritar</button></aside></div></article></div>`}
function route(){$("mainNav").classList.remove("open");const hash=location.hash.replace("#","")||"inicio";if(hash.startsWith("curso/")){showPage("detailPage");renderDetail(hash.split("/").slice(1).join("/"));return}const pages={inicio:"homePage",cursos:"coursesPage",universidades:"universitiesPage",favoritos:"favoritesPage",sobre:"aboutPage"};showPage(pages[hash]||"homePage");if(hash==="cursos")renderCourses();if(hash==="favoritos")renderFavorites()}
function renderCurrent(){const hash=location.hash.replace("#","");if(hash.startsWith("curso/"))renderDetail(hash.split("/").slice(1).join("/"));else if(hash==="favoritos")renderFavorites();else if(hash==="cursos")renderCourses();else renderFeatured()}
window.toggleFavorite=toggleFavorite;window.openCategory=openCategory;window.filterUniversity=filterUniversity;document.addEventListener("DOMContentLoaded",init);
