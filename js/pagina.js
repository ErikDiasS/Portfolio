const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
setInterval(()=>$('#clk').textContent=new Date().toTimeString().slice(0,5),1000);
/* terminal */
const out=$('#term');let visitor='';
function say(m){out.textContent+=m+'\n';out.scrollTop=1e6}
const hr=new Date().getHours();
say((hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite')+', viajante. Como posso te chamar?');
const go=id=>$(id).scrollIntoView();
function run(raw){const v=raw.trim();if(!v)return;say('> '+v);const k=v.toLowerCase();
 if(k==='projetos'){say('Abrindo os quadros...');go('#projetos')}
 else if(k==='sobre'){say('Erik: da infraestrutura de TI para o back-end com Python.');go('#perfil')}
 else if(k==='contato'){say('Canal aberto.');go('#contato')}
 else if(k==='tempestade'){window.storm&&window.storm();say('Alerta: tempestade de areia!')}
 else if(k==='ajuda')say('Comandos: sobre, projetos, contato, tempestade');
 else if(!visitor){visitor=v.slice(0,24);say('Prazer, '+visitor+'. Arraste para olhar em volta,\nclique na areia para andar ou digite "ajuda".')}
 else say('Comando desconhecido, '+visitor+'. Digite "ajuda".')}
$('.term form').onsubmit=e=>{e.preventDefault();run($('#in').value);$('#in').value=''};
$$('[data-c]').forEach(b=>b.onclick=()=>run(b.dataset.c));
/* projetos */
const fotos=["assets/img/portfolio.jpg","assets/img/chatbot.jpg","assets/img/estudos.jpg","assets/img/diafit.jpg"];
[['PORTFÓLIO','Este site: minha trajetória em forma de experiência interativa.','HTML5 · CSS3 · JavaScript','https://github.com/erikdiass/Portfolio'],
['CHATBOT MOTORISTA','Atendimento automatizado com menus e chamados, hospedado em um servidor Linux local. Criado para agilizar as dúvidas dos motoristas da transportadora onde trabalho, como postos de abastecimento e documentos atualizados. O chatbot faz a triagem, e o analista já abre a conversa sabendo a situação, pronto para enviar a resposta certa sem perder tempo.','Python · JSON · Linux','https://github.com/ErikDiasS/chatbot-motorista'],
['ESTUDOS DE PROGRAMAÇÃO','Registro da minha evolução em programação:<br><br><b>Python:</b> PySide6, Django, Selenium e expressões regulares<br><b>Fundamentos:</b> lógica, algoritmos, POO, testes, TDD e padrões de projeto GoF<br><b>DevOps:</b> Docker, Terraform, Ansible, Kubernetes, CI/CD no Azure e Datadog<br><b>Linux:</b> shell script e automações<br><b>Em estudo:</b> Inteligência Artificial e LLMs','Python · DevOps · Linux','https://github.com/ErikDiasS/Estudos'],
['DIAFIT','Aplicativo que desenvolvi, em APK e PWA, para resolver um problema da academia onde treino. As fichas eram escritas à mão pelo professor e guardadas em uma prateleira na parede. Alunos reclamavam de fichas sumidas, e as de alunos inativos se acumulavam. O DiaFit leva essas fichas para o celular.','JavaScript · TypeScript · HTML · CSS · SQL (Postgres) · Supabase · JSON','']].forEach(([n,d,s,u],k)=>{
 const el=document.createElement('article');el.className='card';
 el.innerHTML=`<img class="foto" src="${fotos[k]}" alt="Imagem ilustrativa: ${n}"><h3>${n}</h3><p>${d}</p><span class="mono">${s}</span>`+(u?`<a class="btn" href="${u}">ACESSAR CÓDIGO</a>`:'<span class="btn">EM DESENVOLVIMENTO</span>');
 $('#proj').append(el);
 el.onpointerleave=()=>el.style.transform='';
});
$$('.card').forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 el.style.setProperty('--x',x+'px');el.style.setProperty('--y',y+'px');
 if(!calm)el.style.transform=`perspective(800px) rotateY(${(x/r.width-.5)*7}deg) rotateX(${(.5-y/r.height)*7}deg)`}));
$$('.ev').forEach(e=>e.onclick=()=>e.classList.toggle('on'));
/* rede de skills */
const nc=$('#net'),n=nc.getContext('2d');let nw,nodes,drag,near;
const names=['Python','Django','MySQL','Git','HTML5','CSS3','JavaScript','Redes','Servidores','Firewall','VPN','CI/CD GitHub','AWS','Azure','Terraform','Inglês','Docker'];
const links=[[0,1],[0,2],[1,2],[0,3],[1,4],[4,5],[4,6],[7,8],[7,9],[7,10],[8,2],[8,0],[3,11],[11,12],[11,13],[14,12],[14,13],[8,12],[0,15],[16,11],[16,8],[16,0]];
const wide=[[.30,.42],[.43,.22],[.43,.60],[.18,.28],[.63,.12],[.82,.16],[.66,.36],[.72,.66],[.54,.78],[.88,.84],[.90,.52],[.10,.52],[.18,.78],[.34,.90],[.29,.70],[.22,.08],[.44,.80]];
const tall=[[.45,.34],[.66,.22],[.70,.42],[.20,.27],[.60,.07],[.84,.12],[.80,.31],[.66,.66],[.46,.58],[.84,.78],[.83,.57],[.15,.44],[.22,.68],[.18,.90],[.46,.80],[.20,.09],[.36,.58]];
let NH=480;
function nsize(){nw=nc.width=nc.clientWidth;NH=nw<600?620:480;nc.height=NH;nc.style.height=NH+'px';nodes=(nw<600?tall:wide).map(([x,y])=>({x:x*nw,y:y*NH}))}
function net(){n.clearRect(0,0,nw,NH);n.font='12px JB,monospace';n.textAlign='center';
 links.forEach(([a,b])=>{const A=nodes[a],B=nodes[b],hl=near===a||near===b;n.strokeStyle=hl?'#ff8a1f':'#3a3a42';n.beginPath();n.moveTo(A.x,A.y);n.lineTo(B.x,B.y);n.stroke();
  const q=(performance.now()/1800+a*.13)%1;n.fillStyle='#ff8a1f';n.fillRect(A.x+(B.x-A.x)*q-2,A.y+(B.y-A.y)*q-2,4,4)});
 nodes.forEach((p,i)=>{const r=i?7:11;n.fillStyle=near===i?'#ff8a1f':'#f2f0ec';n.fillRect(p.x-r/2,p.y-r/2,r,r);n.fillText(names[i],p.x,p.y+24)});
 requestAnimationFrame(net)}
const at=e=>{const r=nc.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
nc.onpointerdown=e=>{const[x,y]=at(e),i=nodes.findIndex(p=>Math.hypot(p.x-x,p.y-y)<24);if(i>=0){drag=near=i;nc.setPointerCapture(e.pointerId)}};
nc.onpointermove=e=>{const[x,y]=at(e);if(drag!=null){nodes[drag]={x,y}}else{const i=nodes.findIndex(p=>Math.hypot(p.x-x,p.y-y)<24);near=i<0?null:i}nc.style.cursor=near!=null?'grab':''};
nc.onpointerup=()=>drag=null;addEventListener('resize',nsize);nsize();net();
addEventListener('scroll',()=>document.querySelector('#veil').style.opacity=Math.min(1,scrollY/(innerHeight*.7)),{passive:true});
