const directions = [
  { id: 'beloreck', icon: '🏭', title: 'Производство Белорецк', desc: 'Управление производством' },
  { id: 'technopark', icon: '🏗️', title: 'Производство Технопарк', desc: 'Инновационные линии' },
  { id: 'rnd', icon: '🔬', title: 'RnD и Технология', desc: 'Исследования и разработка' },
  { id: 'sales', icon: '📈', title: 'Продажи', desc: 'Коммерческий блок' },
  { id: 'supply', icon: '📦', title: 'Снабжение', desc: 'Закупки и логистика' },
  { id: 'dev', icon: '🚀', title: 'Развитие', desc: 'Стратегическое планирование' },
  { id: 'ops', icon: '⚙️', title: 'Операционная эффективность', desc: 'Оптимизация процессов' },
  { id: 'hr', icon: '👥', title: 'Персонал', desc: 'Департамент персонала' },
  { id: 'finance', icon: '💰', title: 'Финансы', desc: 'Отчетность и контроль' },
  { id: 'security', icon: '🛡️', title: 'Безопасность', desc: 'Защита активов' },
  { id: 'safety', icon: '🦺', title: 'СОТПБ и ЭБ', desc: 'Охрана труда и экология' },
  { id: 'law', icon: '⚖️', title: 'Право', desc: 'Юридический департамент' },
  { id: 'it', icon: '💻', title: 'ИТ', desc: 'Инфраструктура и сервисы' },
  { id: 'admin', icon: '🗂️', title: 'Администрирование', desc: 'Обеспечение офиса' },
  { id: 'policy', icon: '🛠️', title: 'Техническая политика', desc: 'Модернизация' },
  { id: 'ai', icon: '🧠', title: 'Искусственный интеллект', desc: 'Автоматизация и ИИ' }
];

const navList = document.getElementById('nav-list');
const grid = document.getElementById('direction-grid');
const integrationZone = document.getElementById('integration-zone');
const search = document.getElementById('global-search');
const tpl = document.getElementById('integration-template');

let activeDirection = directions[0].id;
let serviceManifest = {};

init();

async function init() {
  try {
    const response = await fetch('./services.manifest.json');
    serviceManifest = await response.json();
  } catch {
    serviceManifest = {};
  }

  render();
  search.addEventListener('input', () => render(search.value.trim().toLowerCase()));
}

function render(filter = '') {
  const visible = directions.filter(
    ({ title, desc }) => !filter || title.toLowerCase().includes(filter) || desc.toLowerCase().includes(filter)
  );

  renderNav(visible);
  renderDirections(visible);

  if (!visible.some((d) => d.id === activeDirection) && visible[0]) {
    activeDirection = visible[0].id;
  }

  renderIntegrations(activeDirection);
}

function renderNav(list) {
  navList.innerHTML = '';
  list.forEach((dir) => {
    const btn = document.createElement('button');
    btn.className = `nav-btn ${dir.id === activeDirection ? 'active' : ''}`;
    btn.textContent = dir.title;
    btn.onclick = () => {
      activeDirection = dir.id;
      render(search.value.trim().toLowerCase());
    };
    navList.append(btn);
  });
}

function renderDirections(list) {
  grid.innerHTML = '';
  list.forEach((dir) => {
    const card = document.createElement('article');
    card.className = `direction-card ${dir.id === activeDirection ? 'active' : ''}`;
    card.innerHTML = `<h3>${dir.icon} ${dir.title}</h3><p>${dir.desc}</p>`;
    card.onclick = () => {
      activeDirection = dir.id;
      render(search.value.trim().toLowerCase());
    };
    grid.append(card);
  });
}

function renderIntegrations(directionId) {
  integrationZone.innerHTML = '';
  const widgets = serviceManifest[directionId] ?? [
    {
      name: 'Сервис не подключен',
      tech: 'TBD',
      description: 'Создайте запись в services.manifest.json и задайте режим встраивания.',
      mode: 'placeholder'
    }
  ];

  widgets.forEach((widget) => {
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.querySelector('h3').textContent = widget.name;
    node.querySelector('.tech-badge').textContent = widget.tech;
    node.querySelector('.integration-card__desc').textContent = widget.description;
    const host = node.querySelector('[data-host]');
    mountWidget(host, widget);
    integrationZone.append(node);
  });
}

function mountWidget(host, widget) {
  if (widget.mode === 'iframe' && widget.url) {
    host.innerHTML = `<iframe title="${widget.name}" src="${widget.url}" loading="lazy" referrerpolicy="no-referrer" style="width:100%;min-height:130px;border:0;border-radius:8px"></iframe>`;
    return;
  }

  if (widget.mode === 'web-component' && widget.tagName) {
    host.innerHTML = `<${widget.tagName}></${widget.tagName}>`;
    return;
  }

  if (widget.mode === 'module-federation') {
    host.textContent = `Module Federation контейнер: ${widget.remote} / ${widget.exposedModule}.`;
    return;
  }

  host.textContent = 'Плейсхолдер контейнер для будущего сервиса';
}
