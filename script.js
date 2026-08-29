const STORAGE_KEY = 'fernanda-kitchen-state-v1';
let pendingQuickAction = null;

const COMMON_PRODUCTS = [
  { name: 'Aceite de oliva', category: 'liquidos', unit: 'botellas', minStock: 1, stock: 2 },
  { name: 'Vinagre', category: 'liquidos', unit: 'botellas', minStock: 1, stock: 1 },
  { name: 'Leche', category: 'liquidos', unit: 'litros', minStock: 2, stock: 3 },
  { name: 'Agua mineral', category: 'liquidos', unit: 'botellas', minStock: 6, stock: 8 },
  { name: 'Arroz', category: 'granos', unit: 'kilos', minStock: 2, stock: 3 },
  { name: 'Garbanzos', category: 'granos', unit: 'kilos', minStock: 1, stock: 2 },
  { name: 'Lentejas', category: 'granos', unit: 'kilos', minStock: 1, stock: 2 },
  { name: 'Judías blancas', category: 'granos', unit: 'kilos', minStock: 1, stock: 2 },
  { name: 'Harina', category: 'granos', unit: 'kilos', minStock: 1, stock: 2 },
  { name: 'Detergente', category: 'aseo', unit: 'botellas', minStock: 1, stock: 2 },
  { name: 'Lejía', category: 'aseo', unit: 'botellas', minStock: 1, stock: 1 },
  { name: 'Jabón de cocina', category: 'aseo', unit: 'barras', minStock: 2, stock: 3 },
  { name: 'Papel de cocina', category: 'aseo', unit: 'rollos', minStock: 3, stock: 5 },
  { name: 'Bolsas de basura', category: 'aseo', unit: 'paquetes', minStock: 2, stock: 3 },
  { name: 'Sal', category: 'granos', unit: 'kilos', minStock: 1, stock: 2 },
  { name: 'Azúcar', category: 'granos', unit: 'kilos', minStock: 1, stock: 2 },
  { name: 'Pasta', category: 'granos', unit: 'paquetes', minStock: 4, stock: 6 },
  { name: 'Ajo', category: 'granos', unit: 'kilos', minStock: 1, stock: 1 },
  { name: 'Patatas', category: 'granos', unit: 'kilos', minStock: 2, stock: 3 },
  { name: 'Cebollas', category: 'granos', unit: 'kilos', minStock: 2, stock: 3 }
];

const categoryLabels = {
  liquidos: 'Líquidos',
  granos: 'Granos',
  aseo: 'Productos de aseo'
};

function normalizeProductName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function findExistingItemByName(items, name) {
  const normalized = normalizeProductName(name);
  return items.find((item) => normalizeProductName(item.name) === normalized);
}

function createDefaultState() {
  const now = new Date();
  const iso = (date) => date.toISOString().slice(0, 10);

  const items = [
    { id: 'item-1', name: 'Aceite de oliva', category: 'liquidos', stock: 2, unit: 'botellas', minStock: 1, note: 'Para cocinar y aliñar' },
    { id: 'item-2', name: 'Arroz', category: 'granos', stock: 3, unit: 'kilos', minStock: 2, note: 'Para paella y guisos' },
    { id: 'item-3', name: 'Lejía', category: 'aseo', stock: 1, unit: 'botellas', minStock: 1, note: 'Para limpieza de cocina' },
    { id: 'item-4', name: 'Vinagre', category: 'liquidos', stock: 1, unit: 'botellas', minStock: 1, note: 'Para aliños' },
    { id: 'item-5', name: 'Garbanzos', category: 'granos', stock: 0, unit: 'kilos', minStock: 1, note: 'Para cocido y potajes' },
    { id: 'item-6', name: 'Detergente', category: 'aseo', stock: 2, unit: 'botellas', minStock: 1, note: 'Lavavajillas y fregar' }
  ];

  const movements = [
    { id: 'move-1', itemId: 'item-1', type: 'consumo', amount: 1, note: 'Paella de domingo', date: iso(new Date(now.getFullYear(), now.getMonth(), 3)) },
    { id: 'move-2', itemId: 'item-2', type: 'reposicion', amount: 2, note: 'Compra semanal', date: iso(new Date(now.getFullYear(), now.getMonth(), 8)) },
    { id: 'move-3', itemId: 'item-3', type: 'consumo', amount: 1, note: 'Limpieza de la cocina', date: iso(new Date(now.getFullYear(), now.getMonth(), 12)) },
    { id: 'move-4', itemId: 'item-5', type: 'consumo', amount: 1, note: 'Cocido del lunes', date: iso(new Date(now.getFullYear(), now.getMonth(), 18)) },
    { id: 'move-5', itemId: 'item-4', type: 'reposicion', amount: 1, note: 'Abastecimiento', date: iso(new Date(now.getFullYear(), now.getMonth(), 20)) },
    { id: 'move-6', itemId: 'item-6', type: 'consumo', amount: 1, note: 'Lavavajillas', date: iso(new Date(now.getFullYear(), now.getMonth(), 22)) }
  ];

  return { items, movements };
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    const fallback = createDefaultState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed.items || !parsed.movements) {
      const fallback = createDefaultState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      return fallback;
    }
    return parsed;
  } catch {
    const fallback = createDefaultState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getItemById(itemId, items) {
  return items.find((item) => item.id === itemId);
}

function getCurrentMonthStats(state) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const monthMovements = state.movements.filter((move) => {
    const date = new Date(move.date);
    return date >= monthStart && date <= monthEnd;
  });

  const consumed = monthMovements.filter((move) => move.type === 'consumo');
  const replenished = monthMovements.filter((move) => move.type === 'reposicion');

  const consumedTotal = consumed.reduce((sum, move) => sum + Number(move.amount || 0), 0);
  const replenishedTotal = replenished.reduce((sum, move) => sum + Number(move.amount || 0), 0);

  return { consumed, replenished, consumedTotal, replenishedTotal };
}

function getStatus(item) {
  if (Number(item.stock) <= 0) return { label: 'Necesita compra', className: 'danger' };
  if (Number(item.stock) <= Number(item.minStock)) return { label: 'Se está acabando', className: 'warn' };
  return { label: 'Suficiente', className: 'good' };
}

function formatAmount(value) {
  return Number(value).toFixed(1).replace(/\.0$/, '');
}

function renderCatalogButtons(state) {
  const catalogButtons = document.getElementById('catalog-buttons');
  catalogButtons.innerHTML = COMMON_PRODUCTS.map((product) => `
    <button class="catalog-item" type="button" data-catalog-item="${product.name}">${product.name}</button>
  `).join('');
}

function renderSummaryCards(state) {
  const summaryCards = document.getElementById('summary-cards');
  const monthStats = getCurrentMonthStats(state);
  const lowItems = state.items.filter((item) => Number(item.stock) <= Number(item.minStock));
  const totalItems = state.items.length;

  summaryCards.innerHTML = `
    <div class="stat-box">
      <strong>${totalItems}</strong>
      <span>Insumos</span>
    </div>
    <div class="stat-box">
      <strong>${state.items.filter((item) => Number(item.stock) > 0).length}</strong>
      <span>Con stock</span>
    </div>
    <div class="stat-box">
      <strong>${formatAmount(monthStats.consumedTotal)}</strong>
      <span>Consumido</span>
    </div>
    <div class="stat-box">
      <strong>${lowItems.length}</strong>
      <span>Por comprar</span>
    </div>
  `;

  const monthStatusText = document.getElementById('month-status-text');
  const monthHighlightText = document.getElementById('month-highlight-text');

  if (lowItems.length === 0) {
    monthStatusText.textContent = 'Todo está bien abastecido este mes.';
  } else {
    monthStatusText.textContent = `${lowItems.length} insumos necesitan atención.`;
  }

  if (monthStats.consumedTotal > 0) {
    monthHighlightText.textContent = `Se han consumido ${formatAmount(monthStats.consumedTotal)} unidades en este mes.`;
  } else {
    monthHighlightText.textContent = 'Aún no hay consumo registrado este mes.';
  }
}

function renderCategoryGrid(state) {
  const categoryGrid = document.getElementById('category-grid');
  const categories = ['liquidos', 'granos', 'aseo'];

  const markup = categories.map((category) => {
    const items = state.items.filter((item) => item.category === category);
    const totalStock = items.reduce((sum, item) => sum + Number(item.stock || 0), 0);
    const urgent = items.filter((item) => Number(item.stock) <= Number(item.minStock)).length;
    const badge = urgent > 0 ? 'warn' : 'ok';
    const badgeText = urgent > 0 ? 'Revisar' : 'Bien';

    const itemMarkup = items.length
      ? items.map((item) => {
          const status = getStatus(item);
          return `
            <div class="item-line">
              <div>
                <strong>${item.name}</strong>
                <span class="meta-text">${formatAmount(item.stock)} ${item.unit} · Mín ${formatAmount(item.minStock)}</span>
              </div>
              <span class="status-pill ${status.className}">${status.label}</span>
            </div>
          `;
        }).join('')
      : '<div class="empty">Sin insumos</div>';

    return `
      <article class="card space-card">
        <div class="space-header">
          <h3>${categoryLabels[category]}</h3>
          <span class="badge ${badge}">${badgeText}</span>
        </div>
        <div class="space-count">${formatAmount(totalStock)}</div>
        <div class="space-meta">
          <span>${items.length} productos</span>
          <span>${urgent} alertas</span>
        </div>
        <div style="margin-top: 16px; display: grid; gap: 10px;">${itemMarkup}</div>
      </article>
    `;
  }).join('');

  categoryGrid.innerHTML = markup;
}

function renderMonthlySummary(state) {
  const summary = document.getElementById('monthly-summary');
  const monthStats = getCurrentMonthStats(state);
  const buyList = state.items.filter((item) => Number(item.stock) <= Number(item.minStock));

  const summaryItems = [
    { title: 'Consumido', subtitle: `${formatAmount(monthStats.consumedTotal)} unidades`, value: `${monthStats.consumed.length} registros` },
    { title: 'Reposición', subtitle: `${formatAmount(monthStats.replenishedTotal)} unidades`, value: `${monthStats.replenished.length} movimientos` },
    { title: 'Necesita compra', subtitle: buyList.length > 0 ? `${buyList.length} productos` : 'Sin alertas', value: buyList.length > 0 ? buyList.map((item) => item.name).slice(0, 2).join(', ') : 'Todo bien' }
  ];

  summary.innerHTML = summaryItems.map((item) => `
    <div class="summary-item">
      <div>
        <strong>${item.title}</strong>
        <span>${item.subtitle}</span>
      </div>
      <strong>${item.value}</strong>
    </div>
  `).join('');
}

function renderShoppingList(state) {
  const list = document.getElementById('shopping-list');
  const buyList = state.items.filter((item) => Number(item.stock) <= Number(item.minStock));

  if (!buyList.length) {
    list.innerHTML = '<li><strong>Todo está bien abastecido.</strong><span> Puedes descansar.</span></li>';
    return;
  }

  list.innerHTML = buyList.map((item) => `
    <li>
      <strong>${item.name}</strong>
      <span>Quedan ${formatAmount(item.stock)} ${item.unit}. Debes reponer antes de que se agote.</span>
    </li>
  `).join('');
}

function renderMovementLists(state) {
  const consumedList = document.getElementById('consumed-list');
  const replenishedList = document.getElementById('replenished-list');
  const recentList = document.getElementById('recent-list');
  const buyList = document.getElementById('buy-list');

  const consumed = [...state.movements.filter((move) => move.type === 'consumo')].sort((a, b) => new Date(b.date) - new Date(a.date));
  const replenished = [...state.movements.filter((move) => move.type === 'reposicion')].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recent = [...state.movements].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);
  const urgent = state.items.filter((item) => Number(item.stock) <= Number(item.minStock));

  const renderMovements = (moves, type) => {
    if (!moves.length) {
      return '<li class="empty">Sin registros</li>';
    }

    return moves.map((move) => {
      const item = getItemById(move.itemId, state.items);
      return `
        <li>
          <div class="item-line">
            <div>
              <strong>${item ? item.name : 'Insumo eliminado'}</strong>
              <span class="meta-text">${move.note || 'Sin nota'} · ${move.date}</span>
            </div>
            <button class="mini-btn danger" data-move-id="${move.id}" data-move-action="delete">Borrar</button>
          </div>
          <span class="meta-text">${type === 'consumo' ? 'Consumo' : 'Reposición'}: ${formatAmount(move.amount)} ${item ? item.unit : ''}</span>
        </li>
      `;
    }).join('');
  };

  consumedList.innerHTML = renderMovements(consumed, 'consumo');
  replenishedList.innerHTML = renderMovements(replenished, 'reposicion');
  recentList.innerHTML = recent.map((move) => {
    const item = getItemById(move.itemId, state.items);
    const label = move.type === 'consumo' ? 'Consumió' : 'Repuso';
    return `
      <li>
        <div class="item-line">
          <div>
            <strong>${item ? item.name : 'Insumo eliminado'}</strong>
            <span class="meta-text">${label} ${formatAmount(move.amount)} · ${move.date}</span>
          </div>
          <button class="mini-btn danger" data-move-id="${move.id}" data-move-action="delete">Borrar</button>
        </div>
      </li>
    `;
  }).join('') || '<li class="empty">Sin movimientos recientes</li>';

  buyList.innerHTML = urgent.length
    ? urgent.map((item) => `
        <li>
          <div class="item-line">
            <div>
              <strong>${item.name}</strong>
              <span class="meta-text">Quedan ${formatAmount(item.stock)} ${item.unit}</span>
            </div>
            <button class="mini-btn danger" data-item-id="${item.id}" data-item-action="delete">Borrar</button>
          </div>
        </li>
      `).join('')
    : '<li class="empty">No hay productos pendientes</li>';
}

function renderInventoryTable(state) {
  const tableContainer = document.getElementById('inventory-table-container');
  tableContainer.innerHTML = `
    <table class="inventory-table">
      <thead>
        <tr>
          <th>Insumo</th>
          <th>Tipo</th>
          <th>Stock</th>
          <th>Min</th>
          <th>Estado</th>
          <th>Acción</th>
        </tr>
      </thead>
      <tbody>
        ${state.items.map((item) => {
          const status = getStatus(item);
          return `
            <tr>
              <td><strong>${item.name}</strong><br /><span class="meta-text">${item.note || 'Sin nota'}</span></td>
              <td>${categoryLabels[item.category]}</td>
              <td>${formatAmount(item.stock)} ${item.unit}</td>
              <td>${formatAmount(item.minStock)}</td>
              <td><span class="status-tag ${status.className}">${status.label}</span></td>
              <td>
                <div class="inventory-actions">
                  <button type="button" class="mini-btn" data-item-id="${item.id}" data-item-action="consume">Consumir</button>
                  <button type="button" class="mini-btn" data-item-id="${item.id}" data-item-action="replenish">Reponer</button>
                  <button type="button" class="mini-btn danger" data-item-id="${item.id}" data-item-action="delete">Borrar</button>
                </div>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function renderFernanda() {
  const chat = document.getElementById('fernanda-chat');
  const messages = JSON.parse(localStorage.getItem('fernanda-chat-messages') || '[]');

  if (!messages.length) {
    const welcome = {
      role: 'fernanda',
      text: 'Hola, soy Fernanda. Te ayudo a controlar la cocina. Pregúntame qué se ha consumido, qué está acabándose o qué debes comprar.'
    };
    localStorage.setItem('fernanda-chat-messages', JSON.stringify([welcome]));
  }

  const persisted = JSON.parse(localStorage.getItem('fernanda-chat-messages') || '[]');
  chat.innerHTML = persisted.map((message) => {
    const roleClass = message.role === 'fernanda' ? 'assistant' : message.role;
    return `<div class="message ${roleClass}">${message.text}</div>`;
  }).join('');
  chat.scrollTop = chat.scrollHeight;
}

function addFernandaMessage(role, text) {
  const messages = JSON.parse(localStorage.getItem('fernanda-chat-messages') || '[]');
  messages.push({ role, text });
  localStorage.setItem('fernanda-chat-messages', JSON.stringify(messages.slice(-12)));
}

function showToast(message, type = 'info') {
  const existing = document.getElementById('fernanda-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'fernanda-toast';
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('visible'), 10);
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 260);
  }, 1800);
}

function showConfirmDialog(message, onConfirm) {
  const existing = document.getElementById('fernanda-confirm');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'fernanda-confirm';
  overlay.className = 'modal';
  overlay.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <h3>Confirmación</h3>
      </div>
      <p>${message}</p>
      <div class="modal-actions">
        <button type="button" class="mini-btn" data-confirm-action="no">Cancelar</button>
        <button type="button" class="danger-btn" data-confirm-action="yes">Sí, borrar</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      overlay.remove();
    }
  });

  overlay.querySelector('[data-confirm-action="no"]').addEventListener('click', () => overlay.remove());
  overlay.querySelector('[data-confirm-action="yes"]').addEventListener('click', () => {
    overlay.remove();
    onConfirm();
  });
}

function findProductInPrompt(prompt, state) {
  const normalizedPrompt = normalizeProductName(prompt);
  const matches = state.items
    .map((item) => ({ item, score: 0 }))
    .filter(({ item }) => normalizeProductName(item.name).length > 0);

  for (const candidate of matches) {
    const name = normalizeProductName(candidate.item.name);
    if (normalizedPrompt.includes(name)) {
      candidate.score += 5;
    }
    const tokens = name.split(' ');
    for (const token of tokens) {
      if (token.length > 2 && normalizedPrompt.includes(token)) {
        candidate.score += 2;
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score)[0]?.item || null;
}

function askFernanda(prompt, state) {
  const lower = normalizeProductName(prompt);
  const monthStats = getCurrentMonthStats(state);
  const lowItems = state.items.filter((item) => Number(item.stock) <= Number(item.minStock));
  const product = findProductInPrompt(prompt, state);

  if (product) {
    const itemMoves = state.movements.filter((move) => move.itemId === product.id);
    const consumed = itemMoves.filter((move) => move.type === 'consumo').reduce((sum, move) => sum + Number(move.amount || 0), 0);
    const replenished = itemMoves.filter((move) => move.type === 'reposicion').reduce((sum, move) => sum + Number(move.amount || 0), 0);
    const status = getStatus(product);

    if (/(queda|stock|hay|cantidad|cuanto|dispon)/.test(lower) || /quedan|cantidad/.test(lower)) {
      return `${product.name} tiene ${formatAmount(product.stock)} ${product.unit} disponibles. Su mínimo recomendado es ${formatAmount(product.minStock)} ${product.unit}. Estado: ${status.label.toLowerCase()}.`;
    }

    if (/(consum|gasto|gastado|utiliz)/.test(lower)) {
      return `${product.name} se ha consumido ${formatAmount(consumed)} ${product.unit} este mes y se ha repuesto ${formatAmount(replenished)} ${product.unit}.`;
    }

    if (/(reponer|comprar|falta|minimo|umbral|alerta)/.test(lower)) {
      return status.className === 'danger'
        ? `${product.name} está a punto de agotarse o se ha quedado sin stock. Debes reponerlo.`
        : status.className === 'warn'
          ? `${product.name} está bajo el mínimo recomendado (${formatAmount(product.minStock)} ${product.unit}). Te conviene comprarlo pronto.`
          : `${product.name} está bien abastecido. No hace falta comprarlo todavía.`;
    }
  }

  let response = 'No tengo información suficiente para responderte todavía.';

  if (/(consum|gasto|mes)/.test(lower)) {
    if (monthStats.consumed.length) {
      const names = monthStats.consumed.map((move) => {
        const item = getItemById(move.itemId, state.items);
        return `${item ? item.name : 'Insumo'} (${formatAmount(move.amount)})`;
      }).join(', ');
      response = `Este mes se ha consumido: ${names}. En total, ${formatAmount(monthStats.consumedTotal)} unidades.`;
    } else {
      response = 'Este mes todavía no has registrado consumo alguno.';
    }
  } else if (/(acab|bajo|alert)/.test(lower)) {
    if (lowItems.length) {
      response = 'Están acabándose: ' + lowItems.map((item) => `${item.name} (${formatAmount(item.stock)} ${item.unit})`).join(', ') + '.';
    } else {
      response = 'Todo está bien abastecido. No hay productos pendientes de compra.';
    }
  } else if (/(compr|reponer|falta)/.test(lower)) {
    if (lowItems.length) {
      response = 'Debes comprar de nuevo: ' + lowItems.map((item) => item.name).join(', ') + '.';
    } else {
      response = 'No tienes ninguna compra urgente. Puedes esperar a la próxima lista.';
    }
  } else if (/(resumen|estado|como va)/.test(lower)) {
    const total = state.items.length;
    response = `Hay ${total} insumos en total, ${lowItems.length} necesitan atención y este mes se han consumido ${formatAmount(monthStats.consumedTotal)} unidades. La cocina va ${lowItems.length ? 'bien pero con varios puntos de revisión.' : 'muy bien abastecida.'}`;
  } else if (/(borrar|eliminar)/.test(lower)) {
    response = 'Puedes borrar registros individuales desde cada tarjeta o limpiar todo con el botón de “Borrar todos los datos”.';
  } else {
    response = 'Puedes preguntarme por consumo, productos casi agotados o compras pendientes. También puedo ayudarte a borrar información. Si quieres, prueba con “¿Cuánto queda de arroz?” o “¿Qué está acabándose?”';
  }

  return response;
}

function rehydrateSelects(state) {
  const movementSelect = document.getElementById('movement-item');
  const currentValue = movementSelect.value;
  movementSelect.innerHTML = state.items.length
    ? state.items.map((item) => `<option value="${item.id}">${item.name}</option>`).join('')
    : '<option value="">No hay insumos</option>';

  if (state.items.length && currentValue) {
    const matchingItem = state.items.find((item) => item.id === currentValue);
    if (matchingItem) {
      movementSelect.value = currentValue;
    } else {
      movementSelect.selectedIndex = 0;
    }
  }
}

function openQuickActionModal(item, type) {
  pendingQuickAction = { itemId: item.id, type };
  const modal = document.getElementById('quick-action-modal');
  const amountInput = document.getElementById('quick-action-amount');
  const noteInput = document.getElementById('quick-action-note');
  const title = document.getElementById('quick-modal-title');

  title.textContent = type === 'consumo' ? `Consumir ${item.name}` : `Reponer ${item.name}`;
  amountInput.value = '1';
  noteInput.value = '';
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  amountInput.focus();
}

function closeQuickActionModal() {
  const modal = document.getElementById('quick-action-modal');
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
  pendingQuickAction = null;
}

function renderAll() {
  const state = loadState();
  renderSummaryCards(state);
  renderCatalogButtons(state);
  renderCategoryGrid(state);
  renderMonthlySummary(state);
  renderShoppingList(state);
  renderMovementLists(state);
  rehydrateSelects(state);
  renderFernanda();
  renderInventoryTable(state);
  document.getElementById('movement-item').disabled = state.items.length === 0;
}

function addItem(state, itemData) {
  const existing = findExistingItemByName(state.items, itemData.name);

  if (existing) {
    existing.name = itemData.name.trim();
    existing.category = itemData.category || existing.category;
    existing.stock = Number(itemData.stock);
    existing.unit = itemData.unit || existing.unit;
    existing.minStock = Number(itemData.minStock);
    existing.note = itemData.note || existing.note || 'Insumo actualizado';
    saveState(state);
    return existing;
  }

  state.items.push({
    id: generateId('item'),
    ...itemData,
    stock: Number(itemData.stock),
    minStock: Number(itemData.minStock)
  });
  saveState(state);
  return state.items[state.items.length - 1];
}

function addMovement(state, movementData) {
  const item = getItemById(movementData.itemId, state.items);
  if (!item) return;

  if (movementData.type === 'consumo') {
    item.stock = Number(item.stock) - Number(movementData.amount);
  } else {
    item.stock = Number(item.stock) + Number(movementData.amount);
  }

  state.movements.push({
    id: generateId('move'),
    itemId: movementData.itemId,
    type: movementData.type,
    amount: Number(movementData.amount),
    note: movementData.note || 'Sin nota',
    date: new Date().toISOString().slice(0, 10)
  });

  saveState(state);
}

function bindEvents() {
  document.getElementById('quick-action-modal').addEventListener('click', (event) => {
    if (event.target.id === 'quick-action-modal') {
      closeQuickActionModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && pendingQuickAction) {
      closeQuickActionModal();
    }
  });

  document.getElementById('inventory-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const state = loadState();
    const itemData = {
      name: document.getElementById('item-name').value.trim(),
      category: document.getElementById('item-category').value,
      stock: Number(document.getElementById('item-stock').value),
      unit: document.getElementById('item-unit').value.trim(),
      minStock: Number(document.getElementById('item-min').value),
      note: 'Insumo registrado manualmente'
    };

    if (!itemData.name || !itemData.unit) return;

    addItem(state, itemData);
    event.target.reset();
    document.getElementById('item-stock').value = 1;
    document.getElementById('item-min').value = 1;
    renderAll();
  });

  document.getElementById('movement-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const state = loadState();
    const itemId = document.getElementById('movement-item').value;
    const amount = Number(document.getElementById('movement-amount').value);
    const type = document.getElementById('movement-type').value;
    const note = document.getElementById('movement-note').value.trim();

    if (!itemId || !amount) return;

    addMovement(state, { itemId, type, amount, note });
    event.target.reset();
    document.getElementById('movement-amount').value = 1;
    renderAll();
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.itemAction === 'delete') {
      const state = loadState();
      state.items = state.items.filter((item) => item.id !== button.dataset.itemId);
      state.movements = state.movements.filter((move) => move.itemId !== button.dataset.itemId);
      saveState(state);
      renderAll();
      return;
    }

    if (button.dataset.itemAction === 'consume' || button.dataset.itemAction === 'replenish') {
      const state = loadState();
      const item = getItemById(button.dataset.itemId, state.items);
      if (!item) return;
      const type = button.dataset.itemAction === 'consume' ? 'consumo' : 'reposicion';
      openQuickActionModal(item, type);
      return;
    }

    if (button.id === 'close-quick-modal') {
      closeQuickActionModal();
      return;
    }

    if (button.id === 'confirm-quick-action') {
      if (!pendingQuickAction) return;
      const state = loadState();
      const item = getItemById(pendingQuickAction.itemId, state.items);
      if (!item) return;

      const amount = Number(document.getElementById('quick-action-amount').value);
      const note = document.getElementById('quick-action-note').value.trim() || `${pendingQuickAction.type === 'consumo' ? 'Consumo rápido' : 'Reposición rápida'}`;

      if (!amount || amount <= 0) {
        showToast('Introduce una cantidad válida.', 'warn');
        return;
      }

      addMovement(state, { itemId: item.id, type: pendingQuickAction.type, amount, note });
      closeQuickActionModal();
      renderAll();
      return;
    }

    if (button.dataset.catalogItem) {
      const state = loadState();
      const product = COMMON_PRODUCTS.find((item) => item.name === button.dataset.catalogItem);
      if (!product) return;

      const existing = findExistingItemByName(state.items, product.name);
      const item = existing || addItem(state, {
        name: product.name,
        category: product.category,
        stock: product.stock,
        unit: product.unit,
        minStock: product.minStock,
        note: 'Producto de compra diaria'
      });

      const movementSelect = document.getElementById('movement-item');
      movementSelect.value = item.id;
      document.getElementById('movement-type').value = 'reposicion';
      document.getElementById('movement-amount').value = '1';
      document.getElementById('movement-note').value = `Compra diaria: ${product.name}`;
      document.getElementById('movement-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast(`${product.name} listo para registrar compra.`, 'info');
      return;
    }

    if (button.dataset.moveAction === 'delete') {
      const state = loadState();
      state.movements = state.movements.filter((move) => move.id !== button.dataset.moveId);
      saveState(state);
      renderAll();
      return;
    }

    if (button.dataset.prompt) {
      const state = loadState();
      addFernandaMessage('user', button.dataset.prompt);
      const answer = askFernanda(button.dataset.prompt, state);
      addFernandaMessage('fernanda', answer);
      renderFernanda();
      return;
    }

    if (button.id === 'show-summary-btn') {
      const state = loadState();
      const prompt = 'Haz un resumen del mes';
      addFernandaMessage('user', prompt);
      const answer = askFernanda(prompt, state);
      addFernandaMessage('fernanda', answer);
      renderFernanda();
      return;
    }

    if (button.id === 'show-low-stock-btn') {
      const state = loadState();
      const prompt = '¿Qué está acabándose?';
      addFernandaMessage('user', prompt);
      const answer = askFernanda(prompt, state);
      addFernandaMessage('fernanda', answer);
      renderFernanda();
      return;
    }

    if (button.id === 'clear-all-btn') {
      showConfirmDialog('¿Seguro que quieres borrar todos los datos de Fernanda?', () => {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('fernanda-chat-messages');
        const defaultState = createDefaultState();
        saveState(defaultState);
        renderAll();
        showToast('Todos los datos han sido borrados.', 'danger');
      });
      return;
    }

    if (button.id === 'delete-chat-btn') {
      localStorage.removeItem('fernanda-chat-messages');
      const welcome = {
        role: 'fernanda',
        text: 'Conversación reiniciada. ¿Qué te gustaría saber sobre tu cocina?'
      };
      localStorage.setItem('fernanda-chat-messages', JSON.stringify([welcome]));
      renderFernanda();
    }
  });

  document.getElementById('fernanda-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = document.getElementById('fernanda-input');
    const prompt = input.value.trim();
    if (!prompt) return;

    const state = loadState();
    addFernandaMessage('user', prompt);
    const answer = askFernanda(prompt, state);
    addFernandaMessage('fernanda', answer);
    input.value = '';
    renderFernanda();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderAll();
  bindEvents();
});
