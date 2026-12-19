const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname+'/../',html=fs.readFileSync(root+'index.html','utf8');
class El {
 constructor(tag='div',doc){this.tagName=tag.toUpperCase();this.doc=doc;this.children=[];this.value='';this.hidden=false;this.textContent='';this.dataset={};this.className='';this.classList={add:(x)=>{this.className+=' '+x},toggle(){}}}
 set id(v){this._id=v;if(this.doc)this.doc.ids[v]=this}get id(){return this._id}
 append(...nodes){this.children.push(...nodes)} replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this[k]=v} scrollIntoView(){} focus(){} remove(){} click(){return this.onclick?.()}
}
function test(native){
 let d={ids:{},createElement:t=>new El(t,d),getElementById:id=>d.ids[id],createTextNode:t=>t,body:null,addEventListener(){},hidden:false};
 for(let m of html.matchAll(/<([\w-]+)[^>]*\bid="([^"]+)"/g)){let e=new El(m[1],d);e.id=m[2];}
 let nav=['home','settings'].map(page=>Object.assign(new El('button',d),{dataset:{page}}));d.querySelectorAll=()=>nav;d.body=new El('body',d);
 d.ids.settings.hidden=true;let store={},launch=[],exported,imported=false;
 let c={console,URL,Blob,TextEncoder,TextDecoder,Date,setTimeout(){},navigator:{},location:{protocol:'http:'},document:d,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v}},scrollTo(){}};
 if(native){
  let info={proximite:{installed:true,launchable:true,version:'2.6.5'},pv:{installed:true,launchable:true,version:'3.3.4'},glpi:{installed:false,launchable:false},planning:{installed:true,launchable:true,version:'1.0'},fichiers:{installed:true,launchable:true,version:'1.0'}};
  const ok=value=>JSON.stringify({ok:true,value});
  c.ASEILauncher={getApps:()=>ok(info),openApp:id=>{launch.push(id);return ok(true)},openWeb:url=>{launch.push(url);return ok(true)},exportSettings:text=>{exported=text;return ok(true)},importSettings:()=>{imported=true;return ok(true)}}
 }
 c.window=c;vm.createContext(c);const run=code=>vm.runInContext(code,c);for(let n of ['model.js','app.js'])vm.runInContext(fs.readFileSync(root+n,'utf8'),c,{filename:n});
 assert.equal(d.ids.cards.children.length,5);
 assert.equal(d.ids.subtitle.textContent,native?'4 sur 5 applications prêtes à ouvrir':'0 sur 5 applications prêtes à ouvrir');
 run("showPage('settings')");
 d.ids['url-proximite'].value='https://example.org/proximite/';
 d.ids['url-glpi'].value='https://example.org/glpi/';
 d.ids['url-form'].onsubmit({preventDefault(){}});
 assert.equal(run('state.urls.glpi'),'https://example.org/glpi/');
 d.ids['url-pv'].value='javascript:alert(1)';d.ids['url-form'].onsubmit({preventDefault(){}});
 assert.equal(run('state.urls.pv'),'');assert(d.ids.status.className==='error');
 run("showPage('home')");
 assert.equal(d.ids.subtitle.textContent,native?'5 sur 5 applications prêtes à ouvrir':'2 sur 5 applications prêtes à ouvrir');
 if(native){run("launch(M.APPS[0])");run("navigate('glpi')");assert.deepEqual(launch,['proximite','https://example.org/glpi/']);run('download()');assert(exported);run('startRestore()');assert(imported)}
 else {let a=run("link(M.APPS[0],'Ouvrir')");assert.equal(a.href,'https://example.org/proximite/');a.onclick()}
 let snap=run("M.backup(state)");run("showPage('settings')");d.ids['url-glpi'].value='';d.ids['url-form'].onsubmit({preventDefault(){}});assert.equal(run('state.urls.glpi'),'');
 c.onBackupImported(snap);assert(!d.ids['restore-preview'].hidden);let confirm=d.ids['restore-preview'].children.at(-1).children[0];confirm.onclick();assert.equal(run('state.urls.glpi'),'https://example.org/glpi/');
 assert(store['asei-lanceur-v1-settings']);console.log('PASS: interface simulée '+(native?'Android':'PWA')+', 5 applications, liens, navigation, mémorisation et restauration.');
}
test(false);test(true);
