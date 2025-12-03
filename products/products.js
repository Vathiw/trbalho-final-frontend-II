// products.js
const API_URL = 'https://dummyjson.com/products';
const STORAGE_KEY = 'loja_diversa_products_v1';

const el = {
  list: document.getElementById('productsList'),
  form: document.getElementById('productForm'),
  title: document.getElementById('title'),
  brand: document.getElementById('brand'),
  category: document.getElementById('category'),
  price: document.getElementById('price'),
  thumbnail: document.getElementById('thumbnail'),
  description: document.getElementById('description'),
  error: document.getElementById('productFormError'),
  resetBtn: document.getElementById('resetProducts')
};

let products = [];

function isTextValid(s){ return typeof s === 'string' && s.trim().length >=3 && s.trim().length <=50; }
function isNumberValid(n){ const num = Number(n); return Number.isFinite(num) && num > 0 && num < 120; }
function isUrlValid(u){ if(!u) return true; try{ new URL(u); return true; }catch(e){ return false; } }

function showError(msg){ el.error.textContent = msg || ''; if(msg) setTimeout(()=> el.error.textContent = '', 5000); }

function render(){
  el.list.innerHTML = '';
  products.forEach((p, idx) => {
    const item = document.createElement('div');
    item.className = 'item';
    item.innerHTML = `
      <img src="${p.thumbnail || 'https://via.placeholder.com/150?text=No+Image'}" alt="${p.title}">
      <div class="meta">
        <div><strong>${p.title}</strong> <span class="small">- ${p.brand}</span></div>
        <div class="small">${p.category} • R$ ${Number(p.price).toLocaleString('pt-BR', {minimumFractionDigits:2})}</div>
        <div class="small" style="margin-top:6px">${p.description}</div>
      </div>
      <div class="actions">
        <button class="remove" data-idx="${idx}">Remover</button>
      </div>
    `;
    el.list.appendChild(item);
  });

  el.list.querySelectorAll('.remove').forEach(btn=>{
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.idx);
      products.splice(i,1);
      saveLocal();
      render();
    });
  });
}

function saveLocal(){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); } catch(e){} }

async function loadFromApi(){
  try{
    const res = await fetch(API_URL);
    if(!res.ok) throw new Error('Erro ao buscar produtos');
    const data = await res.json();
    products = (data.products || []).map(p => ({
      title: p.title || '',
      description: p.description || '',
      price: p.price || 0,
      brand: p.brand || '',
      category: p.category || '',
      thumbnail: p.thumbnail || ''
    }));
    saveLocal();
    render();
  }catch(err){
    showError('Falha ao carregar API: ' + err.message);
    const local = localStorage.getItem(STORAGE_KEY);
    if(local){ products = JSON.parse(local); render(); }
  }
}

el.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const t = el.title.value;
  const b = el.brand.value;
  const c = el.category.value;
  const pr = el.price.value;
  const th = el.thumbnail.value;
  const desc = el.description.value;

  if(!isTextValid(t)) return showError('Título inválido: 3–50 caracteres.');
  if(!isTextValid(b)) return showError('Marca inválida: 3–50 caracteres.');
  if(!isTextValid(c)) return showError('Categoria inválida: 3–50 caracteres.');
  if(!isNumberValid(pr)) return showError('Preço inválido: número entre 0 e 120 (exclusivo).');
  if(!isTextValid(desc)) return showError('Descrição inválida: 3–50 caracteres.');
  if(!isUrlValid(th)) return showError('URL da foto inválida.');

  const newProduct = {
    title: t.trim(),
    description: desc.trim(),
    price: Number(pr),
    brand: b.trim(),
    category: c.trim(),
    thumbnail: th.trim()
  };
  products.unshift(newProduct);
  saveLocal();
  render();
  el.form.reset();
});

el.resetBtn.addEventListener('click', () => {
  if(confirm('Recarregar lista a partir da API pública (sobrescreverá alterações locais)?')){
    loadFromApi();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const local = localStorage.getItem(STORAGE_KEY);
  if(local){
    try{
      products = JSON.parse(local);
      render();
      // tenta atualizar em background se lista vazia
      fetch(API_URL).then(r=>r.json()).then(data=>{
        if(data && data.products && products.length === 0){
          products = data.products.map(p=>({
            title:p.title,description:p.description,price:p.price,brand:p.brand,category:p.category,thumbnail:p.thumbnail
          }));
          saveLocal(); render();
        }
      }).catch(()=>{});
    }catch(e){
      loadFromApi();
    }
  } else {
    loadFromApi();
  }
});
