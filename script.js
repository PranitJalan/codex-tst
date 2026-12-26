const $ = selector => document.querySelector(selector)
const ink = '#0a1938', blue = '#428aff', white = '#f4faff'
function theme(dark){
  document.documentElement.classList.toggle('dark', dark)
  $('#theme').setAttribute('aria-pressed',dark)
}
try { theme(localStorage.theme === 'dark') } catch { theme(false) }
$('#theme').onclick = () => {
  const dark = !document.documentElement.classList.contains('dark')
  theme(dark)
  try { localStorage.theme = dark ? 'dark' : 'light' } catch {}
}

function desktop(){
  const c = $('#hero').getContext('2d')
  const gray = '#8ba7d4', light = '#d4e6ff'
  function rect(x,y,w,h,color=ink){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function box(x,y,w,h,color){
    rect(x+2,y,w-4,h)
    rect(x,y+2,w,h-4)
    rect(x+2,y+2,w-4,h-4,color)
  }
  for(let x=8;x<110;x+=5) for(let y=9;y<78;y+=5) rect(x,y,.65,.65,'#99968b44')
  rect(6,77,101,2)
  rect(14,79,85,2,'#92897944')
  // Computer case, display and disk drive
  box(26,24,58,47,gray)
  rect(28,26,47,43,light)
  rect(75,26,2,43)
  rect(29,26,45,2,white)
  box(31,30,41,29,ink)
  rect(35,33,33,23,blue)
  rect(34,35,35,19,blue)
  for(let y=35;y<55;y+=3) rect(35,y,33,1,'#70aaff')
  rect(44,39,3,6);rect(56,39,3,6)
  rect(44,48,3,2);rect(56,48,3,2);rect(47,50,9,2)
  rect(32,62,4,4,blue);rect(55,63,16,2)
  for(let y=54;y<65;y+=4) rect(79,y,3,2)
  box(21,69,59,10,gray)
  rect(23,71,53,4,white)
  for(let x=25;x<75;x+=5) rect(x,72,3,2)
  rect(82,74,11,3);rect(84,72,7,2)
  // Cat and curled tail
  rect(37,16,42,9);rect(40,12,34,6);rect(60,10,11,3)
  rect(34,7,4,14);rect(36,9,5,6);rect(39,11,16,11)
  rect(51,9,5,9);rect(54,7,4,15);rect(32,15,27,7)
  rect(36,21,20,4)
  rect(38,16,3,3,white);rect(50,16,3,3,white)
  rect(44,19,3,2,blue)
  rect(38,24,6,5);rect(50,24,6,5)
  rect(77,19,6,7);rect(81,22,5,13);rect(83,32,8,5);rect(88,28,5,7)
  // Plant
  rect(13,54,2,13)
  for(let j=0;j<6;j++){
    rect(3+j,53+j,5,4)
    rect(17-j,47+j,4,5)
    rect(19-j,56+j,4,4)
  }
  box(7,64,14,15,blue);rect(5,63,18,5);rect(7,65,14,1,white)
  for(const [x,y,s] of [[18,30,4],[94,14,5],[101,45,3],[25,10,2]]){
    rect(x-s,y,2*s+1,2,blue);rect(x,y-s,2,2*s+1,blue)
    if(s>3) rect(x-1,y-1,4,4,blue)
  }
}
if ($('#hero')) desktop()

const account = 'PranitJalan'
async function github(path) {
  const response = await fetch('https://api.github.com/users/' + account + path, {
    credentials: 'omit', signal: AbortSignal.timeout(8000)
  })
  if (!response.ok) throw new Error('GitHub ' + response.status)
  return response.json()
}

function element(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}

function showProjects(data) {
  const repos = data.filter(repo => repo.name.toLowerCase() !== 'haven-' && !repo.fork && !repo.archived && !repo.private &&
    repo.name.toLowerCase() !== account.toLowerCase())
  if (!repos.length) return
  const languages = [...new Set(repos.map(repo => repo.language).filter(Boolean))]
  const controls = $('#languages')
  function render(language) {
    const list = repos.filter(repo => !language || repo.language === language)
    const rows = list.map(repo => {
      const row = document.createElement('a')
      row.href = 'https://github.com/' + account + '/' + encodeURIComponent(repo.name)
      row.append(element('strong', repo.name))
      const description = repo.description || (repo.name === 'codex-tst' ? 'This portfolio' : '')
      if (description) row.append(element('small', description))
      const details = [repo.language, ...(repo.topics || []).slice(0, 3)].filter(Boolean)
      if (details.length) {
        const tags = element('div', details.join(' / '))
        tags.className = 'tags'
        row.append(tags)
      }
      return row
    })
    $('#repos').replaceChildren(...rows)
    for (const button of controls.children) {
      button.setAttribute('aria-pressed', button.textContent === (language || 'All'))
    }
  }
  if (languages.length > 1) {
    for (const language of [null, ...languages]) {
      const button = element('button', language || 'All')
      button.onclick = () => render(language)
      controls.append(button)
    }
  }
  render(null)
}

if ($('#repos')) github('/repos?type=owner&sort=pushed&direction=desc&per_page=100')
  .then(showProjects).catch(() => {})
