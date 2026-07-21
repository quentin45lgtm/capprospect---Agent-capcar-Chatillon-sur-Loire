'use strict';
const $ = (id) => document.getElementById(id);
const state = { prospects: [], agents: [], filtered: [] };
const SETTINGS_KEY = 'capprospectMobileSettingsV1';

function getSettings(){ try{return JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}')}catch{return {}} }
function saveSettings(s){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); }
function normalise(s){ return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(); }
function displayDate(v){ if(!v)return '—'; const d=new Date(v); if(Number.isNaN(d.getTime()))return String(v); return new Intl.DateTimeFormat('fr-FR',{dateStyle:'short'}).format(d); }
function todayISO(){ return new Date().toISOString().slice(0,10); }
function vehicleName(p){ return [p.brand,p.model,p.year].filter(Boolean).join(' ') || 'Véhicule non renseigné'; }
function locationName(p){ return [p.postalCode,p.city].filter(Boolean).join(' ') || 'Localisation non renseignée'; }

async function api(action,payload={}){
  const {apiUrl,secret}=getSettings();
  if(!apiUrl||!secret) throw new Error('Configure d’abord l’URL Apps Script et la clé secrète.');
  const res=await fetch(apiUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,payload,secret}),redirect:'follow'});
  if(!res.ok) throw new Error(`Serveur indisponible (${res.status})`);
  const json=await res.json();
  if(!json.ok) throw new Error(json.error||'Erreur de la base partagée');
  return json.data;
}

async function loadData(){
  showLoading(true); hideError();
  try{
    const [prospects,agents]=await Promise.all([api('listProspects'),api('listAgents')]);
    state.prospects=Array.isArray(prospects)?prospects:[];
    state.agents=Array.isArray(agents)?agents:[];
    populateAgents(); applyFilters();
  }catch(e){ showError(e.message); }
  finally{ showLoading(false); }
}

function populateAgents(){
  const current=$('agentFilter').value;
  $('agentFilter').innerHTML='<option value="">Tous les agents</option>'+state.agents.map(a=>`<option value="${escapeHtml(a.id)}">${escapeHtml(a.name||'Agent')}</option>`).join('');
  $('agentFilter').value=current;
}

function applyFilters(){
  const q=normalise($('searchInput').value); const agent=$('agentFilter').value; const status=$('statusFilter').value; const due=$('followupOnly').checked;
  state.filtered=state.prospects.filter(p=>{
    const hay=normalise([p.brand,p.model,p.year,p.city,p.postalCode,p.agentName,p.status,p.notes,p.lastMessage,p.phone,p.url,p.kronosId].join(' '));
    const dueOk=!due || (p.followUpDate && String(p.followUpDate).slice(0,10)<=todayISO());
    return (!q||hay.includes(q)) && (!agent||String(p.agentId)===agent) && (!status||p.status===status) && dueOk;
  }).sort((a,b)=>String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||'')));
  renderList();
}

function renderList(){
  $('resultCount').textContent=`${state.filtered.length} prospect${state.filtered.length>1?'s':''}`;
  $('emptyBox').classList.toggle('hidden',state.filtered.length!==0);
  $('prospectList').innerHTML=state.filtered.map((p,i)=>{
    const agent=p.agentName||state.agents.find(a=>String(a.id)===String(p.agentId))?.name||'Non attribué';
    return `<article class="prospect" data-index="${i}">
      <div class="prospect-top"><div><div class="vehicle">${escapeHtml(vehicleName(p))}</div><div class="location">${escapeHtml(locationName(p))}</div></div><span class="status-pill" data-status="${escapeHtml(p.status||'')}">${escapeHtml(p.status||'Sans statut')}</span></div>
      <div class="meta"><div>Agent : <strong>${escapeHtml(agent)}</strong></div><div>Relance : <strong>${escapeHtml(displayDate(p.followUpDate))}</strong></div></div>
      ${p.notes?`<div class="note-preview">${escapeHtml(p.notes)}</div>`:''}
    </article>`;
  }).join('');
  document.querySelectorAll('.prospect').forEach(el=>el.addEventListener('click',()=>openDetail(state.filtered[Number(el.dataset.index)])));
}

function openDetail(p){
  const agent=p.agentName||state.agents.find(a=>String(a.id)===String(p.agentId))?.name||'Non attribué';
  $('detailAgent').textContent=agent; $('detailVehicle').textContent=vehicleName(p); $('detailLocation').textContent=locationName(p);
  $('detailStatus').textContent=p.status||'—'; $('detailContact').textContent=displayDate(p.contactDate); $('detailFollowup').textContent=displayDate(p.followUpDate); $('detailKronos').textContent=p.kronosId||'—';
  $('detailNotes').textContent=p.notes||'Aucune note.'; $('detailMessage').textContent=p.lastMessage||'Aucun message enregistré.';
  const phone=String(p.phone||p.telephone||'').replace(/[^+\d]/g,'');
  $('callBtn').href=phone?`tel:${phone}`:'#'; $('callBtn').setAttribute('aria-disabled',phone?'false':'true'); $('callBtn').textContent=phone?`Appeler ${p.phone||p.telephone}`:'Téléphone absent';
  const kronosUrl = p.kronosUrl || (p.kronosId ? `https://kronos.capcar.fr/#/sellers/quotations/${encodeURIComponent(String(p.kronosId).trim())}` : '');
  setLink('lbcBtn',p.url); setLink('kronosBtn',kronosUrl,true);
  $('detailDialog').showModal();
}
function setLink(id,url,hideIfEmpty=false){ const el=$(id); el.classList.toggle('hidden',hideIfEmpty&&!url); el.href=url||'#'; el.setAttribute('aria-disabled',url?'false':'true'); }
function escapeHtml(v){ return String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function showLoading(v){ $('loading').classList.toggle('hidden',!v); }
function showError(msg){ $('errorBox').textContent=msg; $('errorBox').classList.remove('hidden'); }
function hideError(){ $('errorBox').classList.add('hidden'); }
function toggleSetup(force){ const s=getSettings(); const show=force ?? !(s.apiUrl&&s.secret); $('setupCard').classList.toggle('hidden',!show); if(show){$('apiUrlInput').value=s.apiUrl||'';$('apiSecretInput').value=s.secret||'';} }

async function testConnection(){ const box=$('setupStatus'); box.textContent='Test…'; box.className='status'; try{ const s={apiUrl:$('apiUrlInput').value.trim(),secret:$('apiSecretInput').value.trim()}; const old=getSettings(); saveSettings(s); await api('ping'); box.textContent='Connexion réussie.'; box.className='status ok'; saveSettings(s); }catch(e){box.textContent=e.message;box.className='status bad';} }

$('refreshBtn').addEventListener('click',loadData); $('searchInput').addEventListener('input',applyFilters); $('agentFilter').addEventListener('change',applyFilters); $('statusFilter').addEventListener('change',applyFilters); $('followupOnly').addEventListener('change',applyFilters);
$('settingsBtn').addEventListener('click',()=>toggleSetup(true)); $('testBtn').addEventListener('click',testConnection);
$('saveSettingsBtn').addEventListener('click',async()=>{ saveSettings({apiUrl:$('apiUrlInput').value.trim(),secret:$('apiSecretInput').value.trim()}); toggleSetup(false); await loadData(); });

window.addEventListener('load',async()=>{
  toggleSetup();
  if('serviceWorker' in navigator){ try{await navigator.serviceWorker.register('./service-worker.js')}catch(e){console.warn('Service worker',e)} }
  const s=getSettings(); if(s.apiUrl&&s.secret) await loadData();
});
