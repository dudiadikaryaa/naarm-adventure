let suburbs = []
let activeFilter = 'any'

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))

async function init() {
  const res = await fetch('suburbs.json')
  suburbs = await res.json()

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      activeFilter = btn.dataset.filter
    })
  })

  document.getElementById('pick-btn').addEventListener('click', pick)
  document.getElementById('pick-again-btn').addEventListener('click', pick)
}

function getPool() {
  return suburbs.filter(s => {
    if (activeFilter === 'quick') return s.pt_time_max <= 45
    if (activeFilter === 'adventure') return s.pt_time_min >= 45
    return true
  })
}

function pick() {
  const pool = getPool()

  if (pool.length === 0) {
    document.getElementById('no-results').classList.remove('hidden')
    showState('picker')
    return
  }

  document.getElementById('no-results').classList.add('hidden')
  const suburb = pool[Math.floor(Math.random() * pool.length)]
  render(suburb)
  showState('result')
}

function render(suburb) {
  document.getElementById('suburb-name').textContent = suburb.name

  document.getElementById('travel-time').textContent =
    `${suburb.pt_time_min}–${suburb.pt_time_max} min from CBD`

  document.getElementById('transport-badges').innerHTML =
    suburb.transport
      .map(t => `<span class="badge badge-${esc(t)}">${esc(t)}</span>`)
      .join('')

  const mapsUrl =
    'https://www.google.com/maps/dir/?api=1' +
    `&destination=${encodeURIComponent(suburb.name + ' Victoria Australia')}` +
    '&travelmode=transit'
  document.getElementById('directions-link').href = mapsUrl

  document.getElementById('parks-list').innerHTML = suburb.parks
    .map((park, i) => {
      if (i === 0 && park.image) {
        return `<div class="entry entry-hero">
          <img src="${esc(park.image)}" alt="${esc(park.name)}" loading="lazy" class="entry-img">
          <span class="entry-name">${esc(park.name)}</span>
        </div>`
      }
      return `<div class="entry"><span class="entry-name">${esc(park.name)}</span></div>`
    })
    .join('')

  document.getElementById('places-list').innerHTML = suburb.places
    .map((place, i) => {
      const tag = `<span class="type-tag type-${esc(place.type)}">${esc(place.type)}</span>`
      if (i === 0 && place.image) {
        return `<div class="entry entry-hero">
          <img src="${esc(place.image)}" alt="${esc(place.name)}" loading="lazy" class="entry-img">
          <span class="entry-name">${esc(place.name)}</span>${tag}
        </div>`
      }
      return `<div class="entry"><span class="entry-name">${esc(place.name)}</span>${tag}</div>`
    })
    .join('')
}

function showState(state) {
  const picker = document.getElementById('picker-state')
  const result = document.getElementById('result-state')
  picker.classList.toggle('hidden', state !== 'picker')
  picker.classList.toggle('active', state === 'picker')
  result.classList.toggle('hidden', state !== 'result')
}

init()
