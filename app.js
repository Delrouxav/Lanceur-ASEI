'use strict';
const M=LauncherModel,$=id=>document.getElementById(id),KEY='asei-lanceur-v1-settings',native=!!window.ASEILauncher;
let state=M.defaults(),apps={},pending=null;
function el(tag,text,cls){let n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,cls,fn){let n=el('button',text,cls);n.type='button';n.onclick=fn;return n}
function img(a){let n=el('img',null,'app-icon');n.src='icons/'+a.id+'.png';n.alt='';return n}
function message(text,kind=''){let n=$('status');n.hidden=false;n.textContent=text;n.className=kind}
function save(next){try{let checked=M.normalizeState(next);localStorage.setItem(KEY,JSON.stringify(checked));state=checked;return true}catch(e){message('Enregistrement impossible : '+e.message,'error');return false}}
function call(name,...args){let r=JSON.parse(window.ASEILauncher[name](...args));if(!r.ok)throw Error(r.error||'Action impossible.');return r.value}
function readNative(){if(!native)return;try{apps=call('getApps')||{}}catch(e){apps={};message('Impossible de vérifier les applications : '+e.message,'error')}}
function remember(id){save({...state,recent:{id,time:new Date().toISOString()}});renderRecent()}
function navigate(id){let url=state.urls[id];try{url=M.safeUrl(url);if(!url)throw Error('Adresse PWA non configurée.');call('openWeb',url);remember(id);message('Ouverture demandée.','info')}catch(e){message(e.message,'error')}}
function launch(a){try{call('openApp',a.id);remember(a.id);message('Ouverture demandée : '+a.name+'.','info')}catch(e){readNative();renderHome();message(e.message,'error')}}
function configure(id){showPage('settings');let input=$('url-'+id);if(input){input.scrollIntoView({block:'center'});input.focus()}}
function link(a,text){let n=el('a',text,'action');n.href=state.urls[a.id];n.target='_blank';n.rel='noopener noreferrer';n.onclick=()=>remember(a.id);return n}
function openControl(a){
 if(native&&apps[a.id]?.launchable)return button('Ouvrir',null,()=>launch(a));
 if(state.urls[a.id])return native?button('Ouvrir la PWA',null,()=>navigate(a.id)):link(a,'Ouvrir');
 return button('Configurer','secondary',()=>configure(a.id))
}
function renderRecent(){let host=$('recent-item');host.replaceChildren();let r=state.recent;$('recent').hidden=!r;if(!r)return;let a=M.APPS.find(x=>x.id===r.id);let row=el('div',null,'recent-row'),label=el('div',a.name,'recent-name');label.append(el('small',new Date(r.time).toLocaleString('fr-FR')));row.append(img(a),label,openControl(a));host.append(row)}
function renderHome(){
 let ready=M.APPS.filter(a=>native?(apps[a.id]?.launchable||state.urls[a.id]):state.urls[a.id]).length;
 $('subtitle').textContent=ready+' sur '+M.APPS.length+' applications prêtes à ouvrir';
 $('refresh').hidden=!native;
 let n=$('setup-notice');n.replaceChildren();n.hidden=ready===M.APPS.length;
 if(!n.hidden){n.append(document.createTextNode(native?'Installe les APK manquants ou configure leur adresse PWA. ':'Ajoute les adresses de tes applications dans Paramètres. '),button('Configurer','plain',()=>showPage('settings')))}
 let host=$('cards');host.replaceChildren();
 for(let a of M.ordered(state)){
  let card=el('article',null,'app-card'),top=el('div'),head=el('div',null,'card-head'),fav=state.favorites.includes(a.id);
  let star=button(fav?'★':'☆','pin'+(fav?' active':''),()=>{if(save(M.toggle(state,a.id)))renderHome()});star.setAttribute('aria-label',(fav?'Retirer des favoris : ':'Ajouter aux favoris : ')+a.name);star.setAttribute('aria-pressed',String(fav));head.append(img(a),star);
  top.append(head,el('h2',a.name),el('p',a.description,'description'));
  let ai=apps[a.id],url=state.urls[a.id],st=el('div',null,'app-status');
  if(native&&ai?.launchable){st.textContent='Android installé'+(ai.version?' · '+ai.version:'');st.classList.add('ready')}
  else if(url){st.textContent=native?'APK non détecté · PWA configurée':'Lien PWA configuré';st.classList.add('ready')}
  else st.textContent=native?'APK non détecté · lien à configurer':'Adresse à configurer';
  top.append(st);card.append(top);
  let actions=el('div',null,'card-actions');actions.append(openControl(a));
  if(native&&ai?.launchable&&url)actions.append(button('PWA','secondary',()=>navigate(a.id)));
  else if(url)actions.append(button('Modifier','plain',()=>configure(a.id)));
  card.append(actions);host.append(card)
 }
 renderRecent()
}
function renderFields(){
 let host=$('url-fields');host.replaceChildren();
 for(let a of M.APPS){let row=el('div',null,'url-row'),label=el('label',a.name),input=el('input');input.type='url';input.id='url-'+a.id;input.placeholder='https://…';input.value=state.urls[a.id];input.maxLength=2048;input.autocomplete='off';input.spellcheck=false;label.append(input);row.append(img(a),label);host.append(row)}
}
function renderOrder(){
 let host=$('order-list');host.replaceChildren();
 state.order.forEach((id,i)=>{let a=M.APPS.find(x=>x.id===id),row=el('div',null,'order-row');let up=button('↑','secondary order-control',()=>{if(save(M.shift(state,id,-1)))renderOrder()}),down=button('↓','secondary order-control',()=>{if(save(M.shift(state,id,1)))renderOrder()});up.disabled=i===0;down.disabled=i===state.order.length-1;up.setAttribute('aria-label','Monter '+a.name);down.setAttribute('aria-label','Descendre '+a.name);row.append(img(a),el('div',a.name,'order-name'),up,down);host.append(row)})
}
function showPage(id){$('home').hidden=id!=='home';$('settings').hidden=id!=='settings';for(let b of document.querySelectorAll('nav button')){let on=b.dataset.page===id;b.classList.toggle('selected',on);b.setAttribute('aria-current',on?'page':'false')}if(id==='home'){readNative();renderHome()}else{renderFields();renderOrder()}window.scrollTo(0,0)}
function filename(){return 'Lanceur_ASEI_Parametres_'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'}
function download(){try{let content=M.backup(state);if(native){call('exportSettings',content,filename());message('Choisis le dossier de sauvegarde.','info');return}let u=URL.createObjectURL(new Blob([content],{type:'application/json'})),a=el('a');a.href=u;a.download=filename();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);message('Téléchargement de la sauvegarde demandé.')}catch(e){message(e.message,'error')}}
function startRestore(){try{if(native){call('importSettings');return}$('import-file').value='';$('import-file').click()}catch(e){message(e.message,'error')}}
function inspect(text){
 pending=null;let host=$('restore-preview');host.hidden=true;host.replaceChildren();
 try{pending=M.restore(text);let count=Object.values(pending.urls).filter(Boolean).length;host.className='restore-block';host.hidden=false;host.append(el('strong','Sauvegarde valide'),el('p',count+' lien(s) configuré(s), '+pending.favorites.length+' favori(s). La restauration remplace les réglages actuels du lanceur.'));let actions=el('div',null,'actions');actions.append(button('Confirmer la restauration',null,()=>{if(!pending)return;if(save({...pending,recent:state.recent})){pending=null;host.hidden=true;renderFields();renderOrder();message('Paramètres restaurés.')}}),button('Annuler','secondary',()=>{pending=null;host.hidden=true}));host.append(actions)}catch(e){message(e.message,'error')}
}
window.onBackupImported=inspect;
window.onBackupStatus=(ok,msg)=>message(msg,ok?'':'error');
window.refreshNative=()=>{readNative();if(!$('home').hidden)renderHome()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$('refresh').onclick=()=>{readNative();renderHome();message('Liste des applications actualisée.','info')};
$('clear-recent').onclick=()=>{if(save({...state,recent:null}))renderRecent()};
$('url-form').onsubmit=e=>{e.preventDefault();try{let urls={};for(let a of M.APPS){try{urls[a.id]=M.safeUrl($('url-'+a.id).value)}catch(err){throw Error(a.name+' : '+err.message)}}if(save({...state,urls})){renderFields();message('Adresses enregistrées.')}}catch(err){message(err.message,'error')}};
$('discard').onclick=()=>{renderFields();message('Changements non enregistrés annulés.','info')};
$('default-order').onclick=()=>{if(save({...state,order:M.defaults().order}))renderOrder()};
$('backup').onclick=download;$('restore').onclick=startRestore;
$('import-file').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(f.size>65536){message('Fichier trop volumineux.','error');return}try{inspect(await f.text())}catch(err){message('Lecture impossible : '+err.message,'error')}};
try{let x=localStorage.getItem(KEY);if(x)state=M.normalizeState(JSON.parse(x))}catch(e){message('Paramètres locaux illisibles. Ils n’ont pas été effacés. Restaure une sauvegarde si nécessaire.','error')}
$('settings-help').textContent=native?'Les APK installés sont ouverts directement. Les liens HTTPS restent disponibles pour ouvrir les PWA.':'Colle l’adresse HTTPS de chaque PWA GitHub Pages. Le navigateur choisit l’application installée ou un onglet. L’adresse vide désactive le raccourci.';
if(native){document.addEventListener('visibilitychange',()=>{if(!document.hidden)window.refreshNative()})}
else if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>message('Cache hors ligne non disponible.','info'));
readNative();renderHome();
