/* Lanceur ASEI — local configuration only. */
(function(g){
 'use strict';
 const APPS=Object.freeze([
  Object.freeze({id:'proximite',name:'Suivi Proximité ASEI',description:'Activités, heures supplémentaires et absences.',package:'com.asei.suiviproximite'}),
  Object.freeze({id:'pv',name:'PV Déploiement ASEI',description:'PV, signatures et suivi du stock.',package:'fr.asei.pvdeploiement'}),
  Object.freeze({id:'glpi',name:'Remonte GLPI',description:'Inventaire, scanner et contrôles des matériels.',package:'fr.remonte.glpi'}),
  Object.freeze({id:'fichiers',name:'Gestionnaire de fichiers ASEI',description:'Actualisation Excel et copie de fichiers.',package:'fr.asei.gestionnairefichiers'}),
  Object.freeze({id:'planning',name:'Planning ASEI',description:'Planning de proximité et exports calendrier.',package:'fr.asei.planning'})
 ]);
 const ids=APPS.map(a=>a.id), validId=x=>ids.includes(x);
 function safeUrl(input){
  if(typeof input!=='string')throw Error('Adresse invalide.');
  let s=input.trim();if(s==='')return '';
  if(s.length>2048||/[\u0000-\u0020\u007f]/.test(s))throw Error('Adresse invalide : vérifie les espaces.');
  let u;try{u=new URL(s)}catch{throw Error('Adresse complète HTTPS requise.')}
  if(u.protocol!=='https:'||!u.hostname||u.username||u.password)throw Error('Utilise une adresse HTTPS sans identifiants.');
  return u.href;
 }
 function defaults(){return {format:1,urls:Object.fromEntries(ids.map(id=>[id,''])),order:[...ids],favorites:[],recent:null}}
 function normalizeState(s){
  if(!s||s.format!==1||!s.urls||typeof s.urls!=='object'||Array.isArray(s.urls)||!Array.isArray(s.order)||!Array.isArray(s.favorites))throw Error('Paramètres incompatibles.');
  if(s.order.length!==ids.length||new Set(s.order).size!==ids.length||s.order.some(x=>!validId(x)))throw Error('Ordre des applications invalide.');
  if(s.favorites.some(x=>!validId(x))||new Set(s.favorites).size!==s.favorites.length)throw Error('Favoris invalides.');
  if(Object.keys(s.urls).length!==ids.length||ids.some(id=>!Object.prototype.hasOwnProperty.call(s.urls,id)))throw Error('Adresses incomplètes.');
  let urls=Object.fromEntries(ids.map(id=>[id,safeUrl(s.urls[id])]));
  let recent=null;if(s.recent!=null){if(!validId(s.recent.id)||typeof s.recent.time!=='string'||!Number.isFinite(Date.parse(s.recent.time)))throw Error('Dernière ouverture invalide.');recent={id:s.recent.id,time:s.recent.time}}
  return {format:1,urls,order:[...s.order],favorites:[...s.favorites],recent}
 }
 function ordered(s){return [...s.order].sort((a,b)=>Number(s.favorites.includes(b))-Number(s.favorites.includes(a))).map(id=>APPS.find(x=>x.id===id))}
 function shift(s,id,by){let order=[...s.order],i=order.indexOf(id),j=i+by;if(i<0||j<0||j>=order.length)return s;[order[i],order[j]]=[order[j],order[i]];return {...s,order}}
 function toggle(s,id){if(!validId(id))throw Error('Application inconnue.');return {...s,favorites:s.favorites.includes(id)?s.favorites.filter(x=>x!==id):[...s.favorites,id]}}
 function backup(s){let {recent,...data}=normalizeState(s);return JSON.stringify({kind:'lanceur-asei-settings',version:1,state:{...data,recent:null}},null,2)}
 function restore(text){if(typeof text!=='string'||text.length>65536)throw Error('Fichier trop volumineux.');let o;try{o=JSON.parse(text)}catch{throw Error('Fichier JSON illisible.')}if(!o||o.kind!=='lanceur-asei-settings'||o.version!==1)throw Error('Ce n’est pas une sauvegarde du lanceur ASEI.');return normalizeState(o.state)}
 const api={APPS,defaults,safeUrl,normalizeState,ordered,shift,toggle,backup,restore};if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.LauncherModel=api
})(typeof globalThis!=='undefined'?globalThis:this);
