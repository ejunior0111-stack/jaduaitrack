const leadsListEl = document.getElementById('leads-list');
const emptyStateEl = document.getElementById('empty-state');
const template = document.getElementById('lead-card-template');

const filterCity = document.getElementById('filter-city');
const filterCategory = document.getElementById('filter-category');
const filterStatus = document.getElementById('filter-status');
const refreshBtn = document.getElementById('refresh-btn');

let JADU_WEBSITE_URL = 'https://jadutechnologyus.netlify.app/';

const STATUS_LABELS = {
  new: 'Mpya',
  contacted: 'Nimewasiliana',
  replied: 'Amejibu',
  converted: 'Amekuwa mteja',
  not_interested: 'Hana hamu',
};

function buildWhatsappMessage(lead) {
  return (
    `Habari ${lead.name}, mimi ni kutoka Jadu Technology. ` +
    `Tunatengeneza tovuti, application na huduma za AI kwa biashara Tanzania. ` +
    `Tumeona biashara yenu bado haina tovuti - je, mngependa kujua zaidi? ` +
    `Angalia kazi zetu: ${JADU_WEBSITE_URL}`
  );
}

function waLink(lead) {
  if (!lead.whatsapp_number) return null;
  const text = encodeURIComponent(buildWhatsappMessage(lead));
  return `https://wa.me/${lead.whatsapp_number}?text=${text}`;
}

async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

async function loadEnv() {
  try {
    const env = await fetchJSON('/api/env-public');
    if (env.jaduWebsiteUrl) JADU_WEBSITE_URL = env.jaduWebsiteUrl;
    document.getElementById('jadu-link').href = JADU_WEBSITE_URL;
  } catch (e) {
    console.warn('env-public haikupatikana, natumia default URL.');
  }
}

async function loadMeta() {
  try {
    const meta = await fetchJSON('/api/leads-meta');
    fillOptions(filterCity, meta.cities);
    fillOptions(filterCategory, meta.categories);
  } catch (e) {
    console.warn('Imeshindwa kupata meta:', e.message);
  }
}

function fillOptions(selectEl, values) {
  const current = selectEl.value;
  const placeholder = selectEl.options[0];
  selectEl.innerHTML = '';
  selectEl.appendChild(placeholder);
  values.sort().forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    selectEl.appendChild(opt);
  });
  selectEl.value = current;
}

function computeStats(leads) {
  const byStatus = { new: 0, contacted: 0, replied: 0, converted: 0, not_interested: 0 };
  leads.forEach((l) => { byStatus[l.status] = (byStatus[l.status] || 0) + 1; });
  document.getElementById('stat-total').textContent = leads.length;
  document.getElementById('stat-new').textContent = byStatus.new;
  document.getElementById('stat-contacted').textContent = byStatus.contacted + byStatus.replied;
  document.getElementById('stat-converted').textContent = byStatus.converted;
}

function renderLeads(leads) {
  leadsListEl.querySelectorAll('.lead-card').forEach((el) => el.remove());

  if (!leads.length) {
    emptyStateEl.textContent = 'Hakuna leads bado. Subiri utafutaji wa kila siku, au muulize msimamizi aendeshe utafutaji.';
    emptyStateEl.style.display = 'block';
    return;
  }
  emptyStateEl.style.display = 'none';

  leads.forEach((lead) => {
    const node = template.content.cloneNode(true);
    node.querySelector('.lead-name').textContent = lead.name;
    node.querySelector('.lead-category').textContent = lead.category || '—';
    node.querySelector('.lead-city').textContent = lead.city || '—';
    node.querySelector('.lead-address').textContent = lead.address || '';
    node.querySelector('.lead-phone').textContent = lead.phone || 'Namba haipo';

    const pill = node.querySelector('.status-pill');
    pill.textContent = STATUS_LABELS[lead.status] || lead.status;
    pill.classList.add(lead.status);

    const waBtn = node.querySelector('.btn-whatsapp');
    const link = waLink(lead);
    if (link) {
      waBtn.href = link;
    } else {
      waBtn.textContent = 'Hakuna namba';
      waBtn.classList.add('disabled');
      waBtn.removeAttribute('href');
      waBtn.style.pointerEvents = 'none';
      waBtn.style.opacity = '0.5';
    }

    const select = node.querySelector('.status-select');
    select.value = lead.status;
    select.addEventListener('change', async (e) => {
      await updateStatus(lead.id, e.target.value);
      pill.textContent = STATUS_LABELS[e.target.value] || e.target.value;
      pill.className = 'status-pill ' + e.target.value;
    });

    leadsListEl.appendChild(node);
  });
}

async function updateStatus(id, status) {
  try {
    await fetchJSON(`/api/leads`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
  } catch (e) {
    alert('Imeshindwa kubadilisha hali: ' + e.message);
  }
}

async function loadLeads() {
  const params = new URLSearchParams();
  if (filterCity.value) params.set('city', filterCity.value);
  if (filterCategory.value) params.set('category', filterCategory.value);
  if (filterStatus.value) params.set('status', filterStatus.value);

  emptyStateEl.style.display = 'block';
  emptyStateEl.textContent = 'Inapakia leads...';

  try {
    const leads = await fetchJSON(`/api/leads?${params.toString()}`);
    computeStats(leads);
    renderLeads(leads);
  } catch (e) {
    emptyStateEl.textContent = 'Imeshindwa kupakia leads: ' + e.message;
  }
}

[filterCity, filterCategory, filterStatus].forEach((el) => el.addEventListener('change', loadLeads));
refreshBtn.addEventListener('click', loadLeads);

(async function init() {
  await loadEnv();
  await loadMeta();
  await loadLeads();
})();
