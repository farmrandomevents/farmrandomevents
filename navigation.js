document.querySelectorAll('.nav-toggle').forEach(button=>{button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!open));});});document.addEventListener('click',e=>{document.querySelectorAll('.nav-menu').forEach(menu=>{if(!menu.contains(e.target))menu.querySelector('button').setAttribute('aria-expanded','false');});});
const accountUrl = new URL('my-farm/', document.currentScript.src);
document.querySelectorAll('nav.nav').forEach(nav => {
  const links = [...nav.querySelectorAll('a[href]')];
  if (links.some(link => link.href === accountUrl.href)) return;

  const home = links.find(link => link.textContent.trim() === 'Home');
  const accountLink = document.createElement('a');
  accountLink.href = accountUrl.href;
  accountLink.textContent = 'Sign in / My Farm';
  if (home) home.after(accountLink);
  else nav.append(accountLink);
});
