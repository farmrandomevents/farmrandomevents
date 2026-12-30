(() => {
  'use strict';
  const element = id => document.getElementById(id);
  const menu = element('farm');
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  const farmTitle = name => /^\d+$/.test(name) ? 'Farm ' + name : name;
  const status = element('farm-settings-status');
  const setup = window.FSGFarmSetup;
  const farms = window.FSGSavedFarms;
  const savedFarmsSection = element('random-events-farm');
  if (!setup || !farms) {
    window.addEventListener('fsg-account', event => {
      savedFarmsSection.hidden = !event.detail;
      status.textContent = 'Farm settings could not load. Reload My Farm and try again.';
    });
    return;
  }

  const form = element('farm-settings-form');
  const choices = element('farm-choices');
  const brand = element('farm-tractor-brand');
  const size = element('farm-tractor-size');
  const list = element('farm-event-tractors');
  const add = element('farm-add-tractor');
  const model = element('farm-tractor-model');
  const groups = [
    ['cropsOwned', 'Crops', setup.cropNames],
    ['animalsOwned', 'Livestock', setup.animalNames],
    ['dealershipPacks', 'Installed DLC', setup.dealershipPacks],
    ['machineryOwned', 'Machinery', setup.machineryNames]
  ];
  const picker = element('saved-farm-picker');
  const panel = element('saved-farms');
  const create = element('new-saved-farm');
  const existing = element('existing-farms');
  const setupHeading = element('farm-setup-heading');
  const params = new URLSearchParams(location.search);
  const activities = element('activities');
  const cards = element('farm-cards');
  const tabs = element('setup-tabs');
  const tractorOptions = element('tractor-options');
  const copyFarm = element('copy-farm');
  const gameUrl = id => '../random-events/?farm=' + encodeURIComponent(id);

  const customPanel = element('custom-events');
  const neighbourPanel = element('my-neighbours');
  const neighbourMode = element('neighbour-mode');
  const neighbourList = element('neighbour-list');
  const addNeighbour = element('add-neighbour');
  let neighbourDraft = [];
  function syncNeighbourMode() {
    element('neighbour-mode-note').textContent = neighbourMode.value === 'realistic'
      ? 'Only compatible named neighbours receive neighbour-specific jobs. Other merchant and buyer contracts remain available.'
      : 'Generic contracts work with existing sell points. Saved neighbours are kept if you change modes.';
  }
  neighbourMode.onchange = () => {syncNeighbourMode();markDirty();};
  function renderNeighbours() {
    neighbourList.replaceChildren();
    neighbourDraft.forEach((item,index) => {
      const row = document.createElement('fieldset');
      row.className = 'neighbour-fields';
      const heading = document.createElement('legend');
      heading.textContent = 'Neighbour '+(index+1);
      row.append(heading);
      function control(key, title, max) {
        const label = document.createElement('label');
        label.textContent = title;
        const input = document.createElement(key === 'type' ? 'select' : 'input');
        if (key === 'type') {
          for (const [value, text] of setup.neighbourTypes) input.add(new Option(text,value));
        } else {input.type = 'text';input.maxLength = max;}
        input.value = item[key] || '';
        input.addEventListener('input', () => {item[key] = input.value;markDirty();});
        label.append(input);row.append(label);
      }
      control('name','Farm name',60);
      control('farmer','Farmer name (optional)',60);
      control('type','Farm type');
      control('location','Location / field (optional)',100);
      control('deliveryPoint','Designated delivery point',100);
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Remove neighbour';
      remove.onclick = () => {neighbourDraft.splice(index,1);renderNeighbours();markDirty();addNeighbour.focus();};
      row.append(remove);neighbourList.append(row);
    });
    addNeighbour.disabled = neighbourDraft.length >= 50;
  }
  addNeighbour.onclick = () => {
    if (neighbourDraft.length >= 50) return;
    neighbourDraft.push({name:'',farmer:'',type:'mixed',location:'',deliveryPoint:''});
    renderNeighbours();markDirty();
    neighbourList.lastElementChild.querySelector('input').focus();
  };
  function loadNeighbours(source) {
    neighbourMode.value = source.neighbourMode || 'casual';
    neighbourDraft = source.neighbours.map(n => ({...n}));
    syncNeighbourMode();renderNeighbours();
  }

  const customList = element('custom-event-list');
  const customDialog = element('custom-event-dialog');
  const customEditor = element('custom-event-editor');
  const customCategory = customEditor.elements.category;
  const artworkPicker = element('custom-event-artwork');
  const gallery = element('custom-event-gallery');
  const settingsBack = element('back-to-settings');
  const calendarPanel = element('farm-calendar-settings');
  const eventPanel = element('farm-event-settings');
  const picturePanel = element('farm-picture-settings');
  const settingsFields = form.elements;
  const narrowSettings = matchMedia('(max-width: 760px)');
  let activeSection = null;
  for (const [index, month] of setup.months.entries()) settingsFields.calendarMonth.add(new Option(month, index));
  for (const [key, label] of setup.frequencies) settingsFields.frequency.add(new Option(label, key));
  for (let count = 0; count <= 10; count++) {
    settingsFields.minEvents.add(new Option(count, count));
    settingsFields.maxEvents.add(new Option(count, count));
  }
  const categoryPanel = element('farm-event-categories');
  const allCategories = checkbox('Select all / deselect all');
  categoryPanel.append(allCategories.label);
  const categoryOptions = document.createElement('div');
  categoryOptions.className = 'farm-options';
  categoryPanel.append(categoryOptions);
  const categoryInputs = setup.eventCategories.map(([name], index) => {
    const {label, input} = checkbox(name);
    input.value = index;
    input.name = 'eventCategory';
    categoryOptions.append(label);
    return input;
  });
  function syncCategorySelection() {
    const checked = categoryInputs.filter(input => input.checked).length;
    allCategories.input.checked = checked === categoryInputs.length;
    allCategories.input.indeterminate = checked > 0 && checked < categoryInputs.length;
  }
  allCategories.input.onchange = () => {
    for (const input of categoryInputs) input.checked = allCategories.input.checked;
    syncCategorySelection();
  };
  categoryOptions.addEventListener('change', syncCategorySelection);
  function syncDay() {
    const max = Number(settingsFields.daysPerMonth.value) || 1;
    settingsFields.calendarDay.max = max;
    if (Number(settingsFields.calendarDay.value) > max) settingsFields.calendarDay.value = max;
  }
  settingsFields.daysPerMonth.onchange = syncDay;
  for (const key of ['minEvents','maxEvents']) settingsFields[key].onchange = () => {
    if (Number(settingsFields.minEvents.value) > Number(settingsFields.maxEvents.value)) {
      settingsFields[key === 'minEvents' ? 'maxEvents' : 'minEvents'].value = settingsFields[key].value;
    }
  };
  form.addEventListener('change', event => {
    if (event.target.closest('#farm-calendar-settings,#farm-event-settings,#farm-section-dealershipPacks')) markDirty();
  });
  function showPlaySettings(progress) {
    const prefs = setup.readPlaySettings(progress);
    settingsFields.tracking.checked = prefs.tracking;
    settingsFields.calendarMonth.value = prefs.calendar.month;
    settingsFields.calendarDay.value = prefs.calendar.day;
    settingsFields.daysPerMonth.value = prefs.calendar.daysPerMonth;
    syncDay();
    for (const field of ['frequency','minEvents','maxEvents','areaUnit','currency']) settingsFields[field].value = prefs[field];
    for (const input of categoryInputs) input.checked = prefs.selected.includes(Number(input.value));
    syncCategorySelection();
  }
  const mixEvents = element('mix-custom-events');
  const customOnly = element('only-custom-events');
  for (const [option, other] of [[mixEvents, customOnly], [customOnly, mixEvents]]) {
    option.onchange = () => {
      if (option.checked) other.checked = false;
      markDirty();
    };
  }
  const artworkSummary = element('custom-event-image-summary');
  settingsBack.onclick = () => {
    const tile = tabs.querySelector('[aria-pressed="true"]');
    showSetupSection(null);
    tile?.focus();
  };
  narrowSettings.addEventListener('change', () => showSetupSection(activeSection));
  const customStatus = element('custom-event-editor-status');
  const createEvent = element('create-custom-event');
  const artwork = {
    cropsOwned: '../random-events/images/contracts-neighbours/wheat-contract.webp',
    animalsOwned: '../random-events/images/animals/category-3.webp',
    machineryOwned: '../random-events/images/machinery/machinery-yard.webp',
    tractors: '../random-events/images/machinery/category-2.webp',
    dealershipPacks: '../random-events/images/dealership/tractor-lineup.webp',
    calendar: '../random-events/images/weather/early-frost.webp',
    eventSettings: '../random-events/images/weather/heavy-rain.webp',
    customEvents: '../random-events/images/community/farm-open-day.webp',
    neighbours: '../random-events/images/contracts-neighbours/neighbour-bales.webp'
  };
  const pictures = [
    ['home', 'Home Farm', '../assets/contact-farmyard.webp'],
    ['oakwood', 'Oakwood Farm', 'pictures/oakwood.webp'],
    ['american', 'American Farm', 'pictures/american.webp'],
    ['hill', 'Hill Farm', 'pictures/hill.webp'],
    ['arable', 'Arable Farm', 'pictures/arable.webp']
  ];
  const defaultPicture = name => /^oakwood(?: farm)?$/i.test(name?.trim() ?? '') ? 'oakwood' : 'home';
  const pictureFor = (id, name) => pictures.find(([key]) => key === id) ??
    pictures.find(([key]) => key === defaultPicture(name));
  const setupBanner = form.querySelector('.farm-setup-title');
  const editPictures = element('edit-farm-pictures');

  function applyPicture(target, id, name) {
    target.style.setProperty('--farm-picture', `url("${pictureFor(id, name)[2]}")`);
  }

  for (const panel of [element('new-farm-pictures'), editPictures]) {
    const gallery = document.createElement('div');
    gallery.className = 'farm-picture-gallery';
    for (const [id, title, path] of pictures) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'farmPicture';
      input.value = id;
      input.defaultChecked = id === 'home';
      const photo = document.createElement('img');
      photo.src = path;
      photo.alt = '';
      photo.loading = 'lazy';
      const caption = document.createElement('span');
      caption.append(photo, title);
      label.append(input, caption);
      gallery.append(label);
    }
    panel.append(gallery);
  }

  editPictures.addEventListener('change', event => {
    applyPicture(setupBanner, event.target.value);
    markDirty();
  });

  let customEvents = [];
  let editingEvent = null;
  let editorOpener = null;

  customCategory.add(new Option('Choose a category', ''));
  setup.eventCategories.forEach(([name], index) => customCategory.add(new Option(name, index)));
  function showArtwork(selected) {
    gallery.replaceChildren();
    artworkPicker.open = false;
    artworkPicker.hidden = customCategory.value === '';
    if (artworkPicker.hidden) return;
    const category = Number(customCategory.value);
    const options = setup.eventArtwork[category];
    const keepSavedTree = category === 0 && selected === 'fallen-tree';
    const selectedKey = keepSavedTree ? null : options.some(([key]) => key === selected) ? selected : options[0][0];
    const imageLabel = keepSavedTree ? 'Fallen tree (saved image)' : options.find(([key]) => key === selectedKey)[1];
    artworkSummary.textContent = 'Event image — ' + imageLabel;
    const imageRoot = '../random-events/images/';
    for (const [key, name] of options) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'image';
      radio.value = key;
      radio.checked = key === selectedKey;
      radio.onclick = () => {
        artworkSummary.textContent = 'Event image — ' + name;
        artworkPicker.open = false;
        artworkSummary.focus();
      };
      const caption = document.createElement('span');
      caption.textContent = name;
      const picture = document.createElement('picture');
      const mobile = document.createElement('source');
      mobile.media = '(max-width: 650px)';
      mobile.srcset = imageRoot + setup.eventImage(category, key, true);
      const image = document.createElement('img');
      image.src = imageRoot + setup.eventImage(category, key);
      image.alt = '';
      image.loading = 'lazy';
      picture.append(mobile, image);
      label.append(radio, caption, picture);
      gallery.append(label);
    }
  }
  customCategory.onchange = () => showArtwork();

  function openEventEditor(event, opener) {
    editingEvent = event;
    editorOpener = opener;
    customEditor.reset();
    customStatus.textContent = '';
    element('custom-event-editor-heading').textContent = event ? 'Edit event' : 'Create an event';
    element('accept-custom-event').textContent = event ? 'Update event' : 'Add event';
    if (event) {
      for (const key of ['title', 'description', 'action', 'category']) customEditor.elements[key].value = event[key];
    }
    showArtwork(event?.image);
    customDialog.showModal();
  }

  createEvent.onclick = () => openEventEditor(null, createEvent);
  element('cancel-custom-event').onclick = () => customDialog.close();
  customDialog.addEventListener('close', () => {
    (editorOpener?.isConnected ? editorOpener : createEvent).focus();
  });
  customEditor.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(customEditor);
    const draft = {
      id: editingEvent?.id ?? 'custom-' + crypto.randomUUID(),
      category: Number(data.get('category')),
      title: data.get('title'),
      description: data.get('description'),
      action: data.get('action'),
      image: data.get('image') ?? editingEvent?.image,
      enabled: editingEvent?.enabled ?? true
    };
    const [updated] = setup.normalize({customEvents: [draft]}).customEvents;
    if (!updated) {
      customStatus.textContent = 'Enter a title, category, description and action.';
      return;
    }
    if (editingEvent) customEvents = customEvents.map(item => item.id === updated.id ? updated : item);
    else customEvents.push(updated);
    markDirty();
    renderCustomEvents();
    customDialog.close();
  };

  function renderCustomEvents() {
    customList.replaceChildren();
    element('custom-events-empty').hidden = customEvents.length > 0;
    for (const event of customEvents) {
      const row = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = event.title;
      const category = document.createElement('p');
      category.textContent = setup.eventCategories[event.category][0];
      const {label, input} = checkbox('Enabled');
      label.classList.add('custom-event-switch');
      input.setAttribute('role', 'switch');
      input.checked = event.enabled;
      input.setAttribute('aria-label', 'Enable ' + event.title);
      input.onchange = () => {
        event.enabled = input.checked;
        markDirty();
      };
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = 'Edit';
      edit.setAttribute('aria-label', 'Edit ' + event.title);
      edit.onclick = () => openEventEditor(event, edit);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', 'Remove ' + event.title);
      remove.onclick = () => {
        if (!window.confirm('Remove “' + event.title + '” from this farm?')) return;
        customEvents = customEvents.filter(item => item.id !== event.id);
        markDirty();
        renderCustomEvents();
        createEvent.focus();
      };
      const actions = document.createElement('div');
      actions.append(label, edit, remove);
      row.append(title, category, actions);
      customList.append(row);
    }
  }

  function showSetupSection(selected) {
    activeSection = selected;
    tabs.hidden = narrowSettings.matches && selected !== null;
    settingsBack.hidden = !tabs.hidden;
    picturePanel.hidden = selected !== 'dealershipPacks';
    for (const button of tabs.children) {
      button.setAttribute('aria-pressed', String(button.dataset.section === selected));
    }
    for (const fieldset of [...choices.children, tractorOptions, calendarPanel, eventPanel, customPanel, neighbourPanel]) {
      fieldset.hidden = fieldset.dataset.section !== selected;
    }
  }

  function addSetupTab(key, title, panel) {
    const button = document.createElement('button');
    button.type = 'button';
    const caption = document.createElement('span');
    caption.textContent = title;
    if (artwork[key]) {
      const picture = document.createElement('img');
      picture.src = artwork[key];
      picture.alt = '';
      picture.loading = 'lazy';
      button.classList.add('illustrated-setup-card');
      button.append(picture);
    }
    button.append(caption);
    button.setAttribute('aria-controls', panel.id ||= 'farm-section-' + key);
    button.dataset.section = panel.dataset.section = key;
    button.onclick = () => {
      showSetupSection(key);
      if (narrowSettings.matches) {
        settingsBack.focus({preventScroll:true});
        settingsBack.scrollIntoView({block:'start'});
      }
    };
    tabs.append(button);
  }

  let creating = false;
  let hasFarms = false;
  let dirty = false;
  const farmStatus = element('saved-farm-status');
  let activeFarm = null;
  let account = null;
  let generation = 0;
  let savedSetup = setup.load();
  let tractors = savedSetup.tractorsOwned.map(tractor => ({...tractor}));

  function checkbox(text) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    label.append(input, text);
    return { label, input };
  }

  function renderChoices() {
    choices.replaceChildren();
    tabs.replaceChildren();
    for (const [key, title, names] of groups) {
      if (!names.length) continue;
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'farm-choices';
      const legend = document.createElement('legend');
      legend.textContent = title;
      const all = checkbox('Select all / deselect all');
      const options = document.createElement('div');
      options.className = 'farm-options';
      const modelFields = [];
      const checks = names.map(name => {
        const {label, input} = checkbox(name);
        input.name = key;
        input.value = name;
        input.checked = savedSetup[key].includes(name);
        if (key === 'machineryOwned') {
          const row = document.createElement('div');
          const model = document.createElement('input');
          model.type = 'text';
          model.name = 'machineryModel-' + name;
          model.maxLength = 60;
          model.placeholder = 'Make and model (optional)';
          model.setAttribute('aria-label', name + ' make and model (optional)');
          model.value = savedSetup.machineryModels[name] ?? '';
          modelFields.push({ input, model });
          row.append(label, model);
          options.append(row);
        } else {
          options.append(label);
        }
        return input;
      });
      function updateSelectAll() {
        const count = checks.filter(input => input.checked).length;
        all.input.checked = count === checks.length;
        all.input.indeterminate = count > 0 && count < checks.length;
        for (const {input, model} of modelFields) {
          model.hidden = model.disabled = !input.checked;
        }
      }
      all.input.onchange = () => {
        for (const input of checks) input.checked = all.input.checked;
        updateSelectAll();
      };
      options.addEventListener('change', updateSelectAll);
      updateSelectAll();
      fieldset.append(legend);
      if (key === 'machineryOwned') {
        const control = document.createElement('label');
        const mode = document.createElement('select');
        mode.name = 'machineryFilter';
        mode.append(new Option('Use all machinery events', 'all'), new Option('Use my machinery list', 'owned'));
        mode.value = savedSetup.filterMachinery ? 'owned' : 'all';
        const inventory = document.createElement('div');
        inventory.append(all.label, options);
        const syncInventory = () => { inventory.hidden = mode.value !== 'owned'; };
        mode.addEventListener('change', syncInventory);
        syncInventory();
        control.append('Machinery events ', mode);
        fieldset.append(control, inventory);
      } else {
        fieldset.append(all.label, options);
      }
      if (key === 'dealershipPacks') {
        const units = document.createElement('label');
        units.textContent = 'Area units ';
        const area = document.createElement('select');
        area.name = 'areaUnit';
        area.append(new Option('Acres','acres'),new Option('Hectares','hectares'));
        units.append(area);
        const money = document.createElement('label');
        money.textContent = 'Currency ';
        const currency = document.createElement('select');
        currency.name = 'currency';
        for (const [value,label] of [['GBP','GBP (£)'],['EUR','EUR (€)'],['USD','USD ($)']]) currency.add(new Option(label,value));
        money.append(currency);
        fieldset.prepend(units,money);
      }
      choices.append(fieldset);
      addSetupTab(key, key === 'dealershipPacks' ? 'Farm Profile & DLC' : key === 'machineryOwned' ? 'Other Machinery' : title, fieldset);
    }
    addSetupTab('tractors', 'Tractors', tractorOptions);
    addSetupTab('calendar', 'Calendar', calendarPanel);
    addSetupTab('eventSettings', 'Event Settings', eventPanel);
    addSetupTab('customEvents', 'Custom Events', customPanel);
    addSetupTab('neighbours', 'My Neighbours', neighbourPanel);
    for (const key of ['cropsOwned','animalsOwned','tractors','machineryOwned','calendar','eventSettings','neighbours','customEvents','dealershipPacks']) {
      tabs.append(tabs.querySelector('[data-section="' + key + '"]'));
    }
    showSetupSection(params.get('section') === 'custom-events' ? 'customEvents' : null);
  }

  for (const [select, placeholder, values] of [
    [brand, 'Select a brand', setup.tractorBrands],
    [size, 'Select a size', setup.tractorSizes]
  ]) {
    select.add(new Option(placeholder, ''));
    for (const value of values) select.add(new Option(value, value));
  }

  function updateAddButton() {
    add.disabled = !brand.value || !size.value;
  }

  function markDirty() {
    dirty = true;
    status.textContent = 'Save Changes to apply your changes.';
  }

  choices.addEventListener('change', markDirty);

  function renderTractors() {
    list.replaceChildren();
    for (const tractor of tractors) {
      const row = document.createElement('li');
      const remove = document.createElement('button');
      const name = tractor.brand + ' · ' + tractor.size;
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', 'Remove ' + name);
      remove.onclick = () => {
        tractors = tractors.filter(item => item !== tractor);
        renderTractors();
        markDirty();
        element('tractor-entry').querySelector('summary').focus();
      };
      const details = document.createElement('div');
      details.className = 'tractor-row-details';
      const title = document.createElement('strong');
      title.className = 'tractor-row-name';
      title.textContent = tractor.model ? tractor.brand + ' ' + tractor.model : name;
      const label = document.createElement('label');
      label.textContent = 'Model (optional)';
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 60;
      input.value = tractor.model ?? '';
      const editor = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = 'Edit model';
      const apply = document.createElement('button');
      apply.type = 'button';
      apply.textContent = 'Apply model';
      function applyModel() {
        tractor.model = input.value.trim();
        title.textContent = tractor.model ? tractor.brand + ' ' + tractor.model : name;
        remove.setAttribute('aria-label', 'Remove ' + title.textContent);
        editor.open = false;
        summary.focus();
        markDirty();
      }
      apply.onclick = applyModel;
      input.addEventListener('keydown', event => {
        if (event.key !== 'Enter' || event.isComposing) return;
        event.preventDefault();
        applyModel();
      });
      label.append(input);
      editor.append(summary, label, apply);
      details.append(title, editor);
      row.append(details, remove);
      list.append(row);
    }
    updateAddButton();
  }

  brand.onchange = size.onchange = updateAddButton;
  add.onclick = () => {
    tractors.push({brand: brand.value, size: size.value, model: model.value.trim()});
    brand.value = size.value = model.value = '';
    renderTractors();
    markDirty();
    const entry = element('tractor-entry');
    entry.open = false;
    entry.querySelector('summary').focus();
  };
  model.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    if (!add.disabled) add.click();
  });

  const farmTitleHeading = element('farm-title');
  const renameButton = element('rename-farm');
  const nameEditor = element('farm-name-editor');

  function showFarmName(name) {
    renameButton.textContent = name ? farmTitle(name) : '';
    renameButton.setAttribute('aria-label', 'Rename ' + renameButton.textContent);
    farmTitleHeading.hidden = false;
    nameEditor.hidden = true;
  }

  function editFarmName() {
    farmTitleHeading.hidden = true;
    nameEditor.hidden = false;
    setupHeading.focus();
    setupHeading.select();
  }

  function finishRename() {
    if (!setupHeading.value.trim()) {
      setupHeading.focus();
      setupHeading.reportValidity();
      return;
    }
    showFarmName(setupHeading.value.trim());
    renameButton.focus();
  }

  renameButton.onclick = editFarmName;
  element('finish-rename').onclick = finishRename;
  setupHeading.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    finishRename();
  });

  setupHeading.addEventListener('input', markDirty);

  form.onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(form);
    const current = activeFarm ? savedSetup : setup.load();
    if (JSON.stringify(current) !== JSON.stringify(savedSetup)) {
      savedSetup = current;
      loadNeighbours(current);
      tractors = current.tractorsOwned.map(tractor => ({...tractor}));
      renderChoices();
      renderTractors();
      status.textContent = 'Farm setup changed in another tab. Review the refreshed setup before making changes.';
      return;
    }
    const name = setupHeading.value.trim();
    if (!name) {
      status.textContent = 'Enter a farm name before saving.';
      editFarmName();
      return;
    }
    const neighbours = setup.normalizeNeighbours(neighbourDraft);
    if (neighbours.length !== neighbourDraft.length) {
      showSetupSection('neighbours');
      status.textContent = 'Each neighbour needs a unique farm name, a farm type and a designated delivery point.';
      neighbourPanel.scrollIntoView({block:'start'});
      return;
    }
    if (neighbourMode.value === 'realistic' && !neighbours.length) {
      showSetupSection('neighbours');
      status.textContent = 'Add at least one neighbouring farm, or choose Casual mode.';
      return;
    }
    const updated = { ...(activeFarm?.setup ?? {}), neighbourMode: neighbourMode.value, neighbours, farmPicture: pictureFor(data.get('farmPicture'), name)[0], customEvents, eventPool: customOnly.checked ? 'custom' : mixEvents.checked ? 'mixed' : 'built-in', tractorsOwned: tractors, filterMachinery: data.get('machineryFilter') === 'owned' };
    for (const [key] of groups) updated[key] = data.getAll(key);
    updated.machineryModels = Object.fromEntries(updated.machineryOwned.map(name => [
      name, data.get('machineryModel-' + name)
    ]));
    try {
      const farm = activeFarm;
      if (farm) {
        form.inert = true;
        picker.disabled = true;
        const progress = farm.progress ?? {};
        const playSettings = setup.readPlaySettings(progress);
        const nextProgress = setup.updatePlaySettings(progress, {
          tracking: settingsFields.tracking.checked,
          calendar: {
            year: playSettings.calendar.year,
            month: data.get('calendarMonth'),
            day: data.get('calendarDay'),
            daysPerMonth: data.get('daysPerMonth')
          },
          frequency: data.get('frequency'),
          minEvents: data.get('minEvents'),
          maxEvents: data.get('maxEvents'),
          selected: data.getAll('eventCategory').map(Number),
          areaUnit: data.get('areaUnit'),
          currency: data.get('currency')
        });
        const saved = await farms.saveSettings(window.FSGAccount, farm, updated, name, nextProgress);
        if (activeFarm !== farm) return;
        if (!saved) throw new Error('This setup changed on another device. Reopen the farm before editing.');
        activeFarm = saved;
        setupHeading.value = saved.name;
        showFarmName(saved.name);
        savedSetup = setup.normalize(saved.setup);
        dirty = false;
      } else {
        setup.save(updated);
        savedSetup = setup.load();
      }
      status.textContent = 'Farm setup saved.';
      if (event.submitter?.value === 'return') location.assign(gameUrl(activeFarm.id));
    } catch (error) {
      status.textContent = activeFarm ? error.message : 'The browser could not save your farm setup. Please try again.';
    } finally {
      form.inert = false;
      picker.disabled = false;
    }
  };

  function selectFarm(farm) {
    activeFarm = farm;
    dirty = false;
    savedSetup = farm ? setup.normalize(farm.setup) : setup.load();
    loadNeighbours(savedSetup);
    mixEvents.checked = savedSetup.eventPool === 'mixed';
    customOnly.checked = savedSetup.eventPool === 'custom';
    customEvents = savedSetup.customEvents.map(event => ({...event}));
    renderCustomEvents();
    tractors = savedSetup.tractorsOwned.map(tractor => ({...tractor}));
    renderChoices();
    showPlaySettings(farm?.progress ?? {});
    renderTractors();
    form.hidden = !farm;
    const allActivities = element('back-to-activities');
    if (farm) element('farm-settings-navigation').append(allActivities);
    else savedFarmsSection.prepend(allActivities);
    element('your-farms-heading').hidden = !!farm;
    existing.hidden = !!farm || creating || !hasFarms;
    element('tractor-entry').open = false;
    brand.value = size.value = model.value = '';
    updateAddButton();
    setupHeading.value = farm?.name ?? '';
    showFarmName(farm?.name);
    const [picture] = pictureFor(farm?.setup?.farmPicture, farm?.name);
    form.elements.farmPicture.value = picture;
    applyPicture(setupBanner, picture);
    picturePanel.open = false;
  }

  function showCreate(show) {
    creating = show;
    create.hidden = !show;
    existing.hidden = show || !hasFarms || !!activeFarm;
    form.hidden = show || !activeFarm;
    element('cancel-new-farm').hidden = !hasFarms;
    const local = setup.loadLocalProgress();
    const localSetup = setup.load();
    element('import-farm-option').hidden = !Object.keys(local).length &&
      !Object.values(localSetup).some(items => Array.isArray(items) && items.length) && localSetup.eventPool === 'mixed';
  }

  element('new-farm-button').onclick = () => {
    status.textContent = farmStatus.textContent = '';
    showCreate(true);
    create.elements.farmName.focus();
  };
  element('cancel-new-farm').onclick = () => {
    create.reset();
    showCreate(false);
    element('new-farm-button').focus();
  };

  async function refresh(preferred) {
    const request = ++generation;
    const availableFarms = await farms.list(window.FSGAccount);
    if (request !== generation) return;
    hasFarms = availableFarms.length > 0;
    showCreate(!hasFarms);
    picker.replaceChildren(new Option('Choose a farm', ''));
    copyFarm.replaceChildren(new Option('Start with an empty setup', ''));
    copyFarm.parentElement.hidden = !hasFarms;
    cards.replaceChildren();
    for (const item of availableFarms) {
      picker.add(new Option(item.name, item.id));
      copyFarm.add(new Option(item.name, item.id));
      const card = document.createElement('article');
      card.className = 'farm-card';
      applyPicture(card, item.picture, item.name);
      const name = document.createElement('h3');
      name.textContent = farmTitle(item.name);
      const play = document.createElement('button');
      play.type = 'button';
      play.className = 'play-saved-farm';
      play.textContent = 'Play Farm Events';
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'edit-farm-setup';
      edit.textContent = 'Farm Settings';
      async function open(playNow) {
        picker.value = item.id;
        await chooseFarm();
        if (activeFarm?.id !== item.id) return;
        if (playNow && activeFarm.setup_version > 0) location.assign(gameUrl(item.id));
        else {
          if (playNow) status.textContent = 'Review your setup and choose Save & Play Farm Events.';
          farmTitleHeading.focus();
        }
      }
      play.onclick = () => open(true);
      edit.onclick = () => open(false);
      const actions = document.createElement('div');
      actions.className = 'farm-card-actions';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'delete-farm';
      remove.textContent = 'Delete Farm';
      remove.setAttribute('aria-label', 'Delete Farm: ' + farmTitle(item.name));
      remove.onclick = () => deleteFarm(item);
      actions.append(play, edit, remove);
      card.append(name, actions);
      cards.append(card);
    }
    picker.value = preferred ?? '';
    if (picker.value) await chooseFarm();
    else if (preferred) farmStatus.textContent = 'This farm could not be found.';
  }

  async function chooseFarm() {
    const request = ++generation;
    const id = picker.value;
    selectFarm(null);
    status.textContent = '';
    farmStatus.textContent = '';
    try {
      if (!id) return;
      const farm = await farms.get(window.FSGAccount, id);
      if (request !== generation) return;
      if (!farm) throw new Error('This farm could not be found.');
      selectFarm(farm);
    } catch (error) {
      if (request === generation) farmStatus.textContent = error.message;
    }
  }

  picker.onchange = chooseFarm;
  create.onsubmit = async event => {
    event.preventDefault();
    const name = create.elements.farmName.value.trim();
    if (!name || !account) return;
    const owner = account;
    const importSave = create.elements.importSave.checked;
    const copyId = copyFarm.value;
    create.inert = true;
    try {
      if (copyId && importSave) throw new Error('Choose either a farm setup or a browser game to copy.');
      const source = copyId ? await farms.get(window.FSGAccount, copyId) : null;
      if (copyId && !source) throw new Error('The farm setup could not be found.');
      if (account !== owner) return;
      const farm = await farms.create(window.FSGAccount, {
        name,
        setup: {
          ...(source?.setup ?? (importSave ? setup.load() : {})),
          farmPicture: pictureFor(create.elements.farmPicture.value, name)[0]
        },
        progress: importSave ? setup.loadLocalProgress() : {}
      });
      if (account !== owner) return;
      create.reset();
      showCreate(false);
      await refresh(farm.id);
      if (account === owner && activeFarm?.id === farm.id) {
        status.textContent = 'Farm created. Choose your options, then select Save Changes or Save & Play Farm Events.';
        farmTitleHeading.focus();
      }
    } catch (error) {
      if (account === owner) farmStatus.textContent = error.message;
    } finally {
      create.inert = false;
    }
  };

  function leaveSetup() {
    if (form.inert || (dirty && !window.confirm('Discard unsaved setup changes?'))) return false;
    generation++;
    selectFarm(null);
    showCreate(!hasFarms);
    status.textContent = '';
    return true;
  }

  async function deleteFarm(farm) {
    const owner = account;
    const request = generation;
    if (!farm || !owner || savedFarmsSection.inert || form.inert) return;
    const dialog = element('delete-farm-dialog');
    if (dialog.open) return;
    element('delete-farm-description').textContent =
      'This will permanently delete ' + farmTitle(farm.name) + ' and all its Farm Events progress.';
    dialog.returnValue = 'cancel';
    const confirmed = await new Promise(resolve => {
      dialog.addEventListener('close', () => resolve(dialog.returnValue === 'delete'), { once: true });
      dialog.showModal();
    });
    if (!confirmed || generation !== request || account !== owner) return;

    savedFarmsSection.inert = true;
    farmStatus.textContent = 'Deleting farm…';
    try {
      const deleted = await farms.remove(window.FSGAccount, farm.id);
      if (generation !== request || account !== owner) return;
      if (!deleted) throw new Error('This farm could not be deleted. Reopen Your Farms and try again.');
      if (params.get('farm') === farm.id) {
        const url = new URL(location.href);
        url.searchParams.delete('farm');
        url.searchParams.set('activity', 'farm-events');
        url.hash = '';
        history.replaceState(null, '', url);
        params.delete('farm');
      }
      selectFarm(null);
      status.textContent = '';
      await openEvents(undefined, farmTitle(farm.name) + ' deleted.');
    } catch (error) {
      if (generation === request && account === owner) farmStatus.textContent = error.message;
    } finally {
      savedFarmsSection.inert = false;
      if (account === owner && !savedFarmsSection.hidden) element('your-farms-heading').focus();
    }
  }

  element('back-to-farms').onclick = () => {
    if (leaveSetup()) openEvents();
  };
  element('back-to-activities').onclick = () => {
    if (!leaveSetup()) return;
    savedFarmsSection.hidden = true;
    activities.hidden = false;
    element('activities-heading').focus();
  };

  async function openEvents(requestedFarm, successMessage = '') {
    activities.hidden = true;
    savedFarmsSection.hidden = false;
    existing.hidden = create.hidden = true;
    farmStatus.textContent = 'Loading your farms…';
    const owner = account;
    try {
      await refresh(requestedFarm);
      if (account !== owner || savedFarmsSection.hidden) return;
      if (farmStatus.textContent === 'Loading your farms…') farmStatus.textContent = successMessage;
      if (requestedFarm && activeFarm?.id === requestedFarm) farmTitleHeading.focus();
      else element('your-farms-heading').focus();
    } catch {
      if (account !== owner || savedFarmsSection.hidden) return;
      farmStatus.textContent = 'Could not load your farms. Go back to All activities and try again.';
    }
  }

  element('open-events').onclick = () => {
    if (savedFarmsSection.hidden) openEvents();
    else element('your-farms-heading').focus();
  };

  window.addEventListener('fsg-account', async event => {
    generation++;
    if (customDialog.open) customDialog.close();
    account = event.detail?.id ?? null;
    form.inert = false;
    picker.disabled = false;
    create.reset();
    hasFarms = false;
    showCreate(false);
    panel.hidden = !account;
    savedFarmsSection.hidden = true;
    activities.hidden = true;
    element('farm').open = false;
    const bookPanel = element('book-access-panel');
    bookPanel.hidden = true;
    status.textContent = farmStatus.textContent = '';
    selectFarm(null);
    if (!account) return;
    const owner = account;
    const accessRequest = generation;
    const requestedFarm = params.get('farm');
    try {
      const { data, error } = await window.FSGAccount.rpc('fsg_has_book_access');
      if (accessRequest !== generation || account !== owner) return;
      if (error) throw error;
      if (!data) {
        bookPanel.hidden = false;
        return;
      }
      activities.hidden = false;
      if (requestedFarm || params.get('activity') === 'farm-events') await openEvents(requestedFarm);
    } catch (error) {
      if (account === owner) {
        savedFarmsSection.hidden = false;
        farmStatus.textContent = 'Could not check book access. Reload My Farm and try again.';
      }
    }
  });
  selectFarm(null);
})();

