// users.js
const API_URL = 'https://dummyjson.com/users';
const STORAGE_KEY = 'loja_diversa_users_v1';

const elements = {
  usersList: document.getElementById('usersList'),
  userForm: document.getElementById('userForm'),
  firstName: document.getElementById('firstName'),
  lastName: document.getElementById('lastName'),
  email: document.getElementById('email'),
  age: document.getElementById('age'),
  image: document.getElementById('image'),
  error: document.getElementById('userFormError'),
  resetBtn: document.getElementById('resetUsers')
};

let users = [];

// Validation helpers (segui regex do enunciado)
const emailRegex = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

function isTextValid(s){
  return typeof s === 'string' && s.trim().length >= 3 && s.trim().length <= 50;
}
function isEmailValid(e){
  return emailRegex.test(String(e).toLowerCase());
}
function isNumberValid(n){
  const num = Number(n);
  return Number.isFinite(num) && num > 0 && num < 120;
}
function isUrlValid(u){
  if(!u) return true;
  try { new URL(u); return true; } catch(e){ return false; }
}

function showError(msg){
  elements.error.textContent = msg || '';
  if(msg) setTimeout(()=> elements.error.textContent = '', 5000);
}

function renderList(){
  elements.usersList.innerHTML = '';
  users.forEach((u, idx) => {
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <img src="${u.image || 'https://via.placeholder.com/150?text=No+Image'}" alt="${u.firstName}">
      <div class="meta">
        <div><strong>${u.firstName} ${u.lastName}</strong></div>
        <div class="small">${u.email} • ${u.age} anos</div>
      </div>
      <div class="actions">
        <button class="remove" data-idx="${idx}">Remover</button>
      </div>
    `;
    elements.usersList.appendChild(el);
  });
  // attach removes
  elements.usersList.querySelectorAll('.remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.idx);
      users.splice(i, 1);
      saveLocal();
      renderList();
    });
  });
}

function saveLocal(){
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(users)); }
  catch(e){}
}

async function loadFromApi(){
  try{
    const res = await fetch(API_URL);
    if(!res.ok) throw new Error('Erro ao buscar usuários');
    const data = await res.json();
    // dummyjson returns {users: [...]}
    users = (data.users || []).map(u => ({
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      email: u.email || '',
      age: u.age || '',
      image: u.image || u.avatar || ''
    }));
    saveLocal();
    renderList();
  }catch(err){
    showError('Falha ao carregar API: ' + err.message);
    // se tiver local fallback, usa
    const local = localStorage.getItem(STORAGE_KEY);
    if(local) {
      users = JSON.parse(local);
      renderList();
    }
  }
}

elements.userForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = elements.firstName.value;
  const l = elements.lastName.value;
  const e = elements.email.value;
  const a = elements.age.value;
  const img = elements.image.value;

  if(!isTextValid(f)) return showError('Nome inválido: 3–50 caracteres.');
  if(!isTextValid(l)) return showError('Sobrenome inválido: 3–50 caracteres.');
  if(!isEmailValid(e)) return showError('Email inválido.');
  if(!isNumberValid(a)) return showError('Idade inválida: número entre 1 e 119.');
  if(!isUrlValid(img)) return showError('URL da foto inválida.');

  const newUser = { firstName: f.trim(), lastName: l.trim(), email: e.trim(), age: Number(a), image: img.trim() };
  users.unshift(newUser); // adiciona topo
  saveLocal();
  renderList();

  elements.userForm.reset();
});

elements.resetBtn.addEventListener('click', () => {
  if(confirm('Recarregar lista a partir da API pública (sobrescreverá alterações locais)?')){
    loadFromApi();
  }
});

// on load: if localStorage exists, use; else fetch API
document.addEventListener('DOMContentLoaded', () => {
  const local = localStorage.getItem(STORAGE_KEY);
  if(local){
    try{
      users = JSON.parse(local);
      renderList();
      // também tenta atualizar em background (sem bloquear)
      fetch(API_URL).then(r=>r.json()).then(data=>{
        if(data && data.users){
          // não sobrescreve automaticamente; conserva local, mas if local vazio usa API
          if(users.length === 0){
            users = data.users.map(u=>({firstName:u.firstName,lastName:u.lastName,email:u.email,age:u.age,image:u.image||u.avatar||''}));
            saveLocal();
            renderList();
          }
        }
      }).catch(()=>{});
    }catch(e){
      loadFromApi();
    }
  } else {
    loadFromApi();
  }
});
