(async () => {
  'use strict';
  const id = new URLSearchParams(location.search).get('farm');
  const launch = document.getElementById('farmLaunch');
  const buttons = document.getElementById('launchActions');
  const install = document.getElementById('installFarmEvents');
  const phone = window.matchMedia('(max-width: 760px) and (pointer: coarse)').matches;
  const accessMessage = document.getElementById('event-access-message');
  if (phone) launch.hidden = false;
  else launch.after(accessMessage);

  let installPrompt;
  window.addEventListener('beforeinstallprompt', event => {
    if (!phone) return;
    event.preventDefault();
    installPrompt = event;
    install.hidden = false;
  });
  install.onclick = async () => {
    const prompt = installPrompt;
    installPrompt = null;
    install.hidden = true;
    if (prompt) await prompt.prompt();
  };
  window.addEventListener('appinstalled', () => { install.hidden = true; });
  const generator = document.createElement('script');
  generator.src = 'generator.js?v=my-neighbours-1';
  const panel = document.createElement('p');
  panel.className = 'event-save-status';
  panel.setAttribute('role', 'status');
  const status = document.createElement('span');
  const back = document.createElement('a');
  back.className = 'event-farm-link';
  back.href = id ? '../my-farm/?farm=' + encodeURIComponent(id) + '#random-events-farm' : '../my-farm/';
  back.textContent = id ? 'Farm Settings' : 'Open My Farm';
  accessMessage.append(panel, back);
  panel.append(status);
  status.textContent = 'Checking book access…';

  try {
    await new Promise((resolve, reject) => {
      const sdk = document.createElement('script');
      sdk.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      sdk.onload = resolve;
      sdk.onerror = reject;
      document.head.append(sdk);
    });
    const client = window.supabase.createClient(
      'https://cuioopkcmhvkwwheeikv.supabase.co',
      'sb_publishable_d4l29QfLiltyRpNbC-CQRg_vtq0ZM6q'
    );
    const { data, error } = await client.auth.getUser();
    if (error || !data?.user) throw new Error('Sign in through My Farm to open this save.');
    const access = await client.rpc('fsg_has_book_access');
    if (access.error) throw new Error('Could not check book access. Try again.');
    if (!access.data) throw new Error('Enter your book access code in My Farm to play.');
    const game = document.querySelector('main.wrap');
    const tools = document.getElementById('event-farm-tools');
    if (id) {
      game.classList.add('saved-farm-play');
      document.querySelector('.mobile-game-bar .farm-settings-link').href = back.href;
    }
    const accountLabel = document.querySelector('.header-account-label');
    accountLabel.hidden = true;
    const mobileName = document.getElementById('mobileFarmName');
    const lastFarmKey = 'fsg-events-last-farm:' + data.user.id;
    function playButton(label) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'launch-primary';
      button.textContent = label;
      button.onclick = showGame;
      return button;
    }
    function launchLink(label, href, primary = false) {
      const link = document.createElement('a');
      link.className = primary ? 'launch-primary' : 'mobile-secondary';
      link.textContent = label;
      link.href = href;
      return link;
    }
    function showGame() {
      launch.hidden = true;
      tools.append(back, panel);
      if (id) document.getElementById('categorySettings').hidden = true;
      accessMessage.hidden = true;
      game.hidden = false;
      if (phone) {
        game.tabIndex = -1;
        game.focus({preventScroll: true});
        window.scrollTo(0, 0);
      }
      document.body.append(generator);
    }
    if (!id) {
      status.textContent = '';
      mobileName.textContent = 'This device';
      if (!phone) {
        showGame();
        return;
      }
      accessMessage.hidden = true;
      let lastFarm;
      try { lastFarm = localStorage.getItem(lastFarmKey); } catch {}
      if (lastFarm) {
        buttons.append(launchLink('Resume last farm', '?farm=' + encodeURIComponent(lastFarm) + '&resume=1', true));
      } else {
        buttons.append(launchLink('Open My Farm', '../my-farm/?activity=farm-events', true));
      }
      if (lastFarm) buttons.append(launchLink('Open My Farm', '../my-farm/?activity=farm-events'));
      const localPlay = playButton('Play on this device');
      localPlay.className = 'mobile-secondary';
      buttons.append(localPlay);
      buttons.hidden = false;
      return;
    }
    const farms = window.FSGSavedFarms;
    let farm = await farms.get(client, id);
    if (!farm) throw new Error('This saved farm could not be opened.');
    const farmName = document.getElementById('event-farm-name');
    farmName.textContent = /^\d+$/.test(farm.name) ? 'Farm ' + farm.name : farm.name;
    farmName.hidden = false;
    mobileName.textContent = farmName.textContent;
    try { localStorage.setItem(lastFarmKey, id); } catch {}
    let pending = null;
    let writing = false;
    let conflict = false;
    let resetPending = false;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Retry save';
    retry.hidden = true;
    retry.onclick = flush;
    panel.append(' ', retry);

    function warnBeforeLeaving(event) {
      event.preventDefault();
      event.returnValue = true;
    }

    async function flush() {
      if (writing || conflict || pending === null) return;
      writing = true;
      retry.hidden = true;
      status.textContent = 'Saving…';
      const snapshot = pending;
      pending = null;
      try {
        const saved = await farms.save(client, farm, 'progress', snapshot);
        if (!saved) {
          conflict = true;
          panel.id = 'event-save-alert';
          status.textContent = 'A newer save exists on another device. Reload to open that save.';
          window.removeEventListener('beforeunload', warnBeforeLeaving);
          return;
        }
        farm = saved;
        panel.removeAttribute('id');
        status.textContent = 'Progress saved';
        if (resetPending && pending === null) {
          window.removeEventListener('beforeunload', warnBeforeLeaving);
          location.reload();
        }
      } catch {
        pending ??= snapshot;
        panel.id = 'event-save-alert';
        status.textContent = 'Save failed. Stay on this page and retry.';
        retry.hidden = false;
      } finally {
        writing = false;
      }
      if (pending === null) window.removeEventListener('beforeunload', warnBeforeLeaving);
      else if (retry.hidden) flush();
    }

    function save(state) {
      if (conflict || resetPending) return;
      pending = JSON.parse(JSON.stringify(state));
      window.addEventListener('beforeunload', warnBeforeLeaving);
      flush();
    }

    window.FSGCloudFarm = {
      id, setup: farm.setup, progress: farm.progress, save,
      reset() {
        if (conflict || resetPending) return;
        save({});
        resetPending = true;
      }
    };
    status.textContent = '';
    accessMessage.hidden = true;
    if (!phone || new URLSearchParams(location.search).get('resume') === '1') {
      showGame();
    } else {
      buttons.append(
        playButton(farm.progress?.current ? 'Resume ' + farmName.textContent : 'Play ' + farmName.textContent),
        launchLink('Farm Settings', back.href)
      );
      buttons.hidden = false;
    }
  } catch (error) {
    status.textContent = error?.message || 'Could not load Farm Events. Check your connection and try again.';
    back.textContent = phone ? 'Open My Farm' : 'Sign in or unlock in My Farm';
    const demo = document.createElement('a');
    demo.href = 'demo.html';
    demo.textContent = 'Try the free demo';
    demo.style.color = '#f5d48c';
    panel.append(' · ', demo);
  }
})();

