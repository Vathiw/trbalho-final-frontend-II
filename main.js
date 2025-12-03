document.addEventListener('DOMContentLoaded', () => {
  const path = location.pathname.split('/').pop();
  const links = document.querySelectorAll('.nav a');
  links.forEach(a => {
    if(a.getAttribute('href') === path || (path === '' && a.getAttribute('href') === 'index.html')){
      a.style.fontWeight = '600';
    }
  });
});
