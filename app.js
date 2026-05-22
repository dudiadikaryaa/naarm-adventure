let suburbs = []
let activeFilter = 'any'
let lastSuburb = null

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))

const TRANSPORT_EMOJI = {
  Tram:    '🚋',
  Bus:     '🚌',
  Train:   '🚆',
  Ferry:   '⛴️',
  Walking: '🚶',
}

const LEAF_SVG = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M13.5 2.5C13.5 2.5 8 2 5 5C2 8 2.5 13.5 2.5 13.5C2.5 13.5 8 14 11 11C14 8 13.5 2.5 13.5 2.5Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M3 13L8 8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
</svg>`

const PIN_SVG = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M8 14.5C8 14.5 13 10 13 6.5C13 3.74 10.76 1.5 8 1.5C5.24 1.5 3 3.74 3 6.5C3 10 8 14.5 8 14.5Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
  <circle cx="8" cy="6.5" r="1.8" stroke="currentColor" stroke-width="1.3"/>
</svg>`

const MAP_ICON_SVG = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M8 14.5C8 14.5 13 10 13 6.5C13 3.74 10.76 1.5 8 1.5C5.24 1.5 3 3.74 3 6.5C3 10 8 14.5 8 14.5Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
  <circle cx="8" cy="6.5" r="1.8" stroke="currentColor" stroke-width="1.3"/>
</svg>`

function placeSearchUrl(name, suburbName) {
  return 'https://www.google.com/maps/search/' +
    encodeURIComponent(name + ', ' + suburbName + ', Victoria, Australia')
}

function typeTagClass(type) {
  if (!type) return ''
  const terra = ['cafe', 'food', 'bar', 'restaurant', 'market', 'bakery']
  return terra.includes(type.toLowerCase()) ? 'type-tag--terra' : 'type-tag--sage'
}

async function init() {
  const res = await fetch('suburbs.json')
  suburbs = await res.json()

  const knob = document.getElementById('filter-knob')

  document.querySelectorAll('.filter-btn').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b, i) => {
        b.classList.remove('active')
      })
      btn.classList.add('active')
      activeFilter = btn.dataset.filter
      knob.style.left = `calc(4px + ${idx} * (100% - 8px) / 3)`
    })
  })

  document.getElementById('pick-btn').addEventListener('click', pick)
  document.getElementById('pick-again-btn').addEventListener('click', () => {
    history.replaceState(null, '', window.location.pathname)
    showState('picker')
  })

  const hash = window.location.hash.slice(1)
  if (hash) {
    const match = suburbs.find(s => s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === hash)
    if (match) {
      lastSuburb = match
      render(match)
      showState('result')
      return
    }
  }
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

  const btn = document.getElementById('pick-btn')
  const pickLabel = btn.querySelector('.pick-label')
  const pickSub = btn.querySelector('.pick-sub')

  btn.classList.add('spinning')
  btn.disabled = true
  pickLabel.textContent = 'Searching…'
  pickSub.textContent = '•  •  •'

  const candidates = lastSuburb ? pool.filter(s => s.name !== lastSuburb.name) : pool
  const suburb = (candidates.length > 0 ? candidates : pool)[Math.floor(Math.random() * (candidates.length || pool.length))]

  setTimeout(() => {
    btn.classList.remove('spinning')
    btn.disabled = false
    pickLabel.textContent = 'Pick a Suburb'
    pickSub.textContent = 'Tap to wander'
    lastSuburb = suburb
    render(suburb)
    showState('result')
    window.location.hash = suburb.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  }, 750)
}

function render(suburb) {
  document.getElementById('suburb-name').textContent = suburb.name

  document.getElementById('travel-time').innerHTML =
    `<strong style="color:var(--ink)">${esc(suburb.pt_time_min)}–${esc(suburb.pt_time_max)} min</strong><span style="color:var(--ink-faint)"> from CBD</span>`

  document.getElementById('transport-badges').innerHTML =
    suburb.transport.map(t => {
      const emoji = TRANSPORT_EMOJI[t] || ''
      return `<span class="badge">${emoji ? emoji + ' ' : ''}${esc(t)}</span>`
    }).join('')

  const mapsUrl =
    'https://www.google.com/maps/dir/?api=1' +
    `&destination=${encodeURIComponent(suburb.name + ' Victoria Australia')}` +
    '&travelmode=transit'
  document.getElementById('directions-link').href = mapsUrl

  const parks = suburb.parks.filter((p, i, a) => a.findIndex(x => x.name === p.name) === i)
  const places = suburb.places.filter((p, i, a) => a.findIndex(x => x.name === p.name) === i)

  document.getElementById('parks-count').textContent = String(parks.length).padStart(2, '0')
  document.getElementById('places-count').textContent = String(places.length).padStart(2, '0')

  document.getElementById('parks-list').innerHTML = parks.map((park, i) => {
    const link = placeSearchUrl(park.name, suburb.name)
    const mapBtn = `<a href="${esc(link)}" target="_blank" rel="noopener" class="entry-map-btn entry-map-btn--park" aria-label="Open ${esc(park.name)} in Google Maps">${MAP_ICON_SVG}</a>`
    if (i === 0 && park.image) {
      return `<div class="entry-hero">
        <div class="entry-img-container">
          <img src="${esc(park.image)}" alt="${esc(park.name)}" loading="lazy" class="entry-img">
          <a href="${esc(link)}" target="_blank" rel="noopener" class="entry-map-overlay entry-map-overlay--park" aria-label="Open ${esc(park.name)} in Google Maps">${MAP_ICON_SVG}</a>
        </div>
        <div class="entry-name">${esc(park.name)}</div>
      </div>`
    }
    return `<div class="entry-row">
      <div class="entry-icon entry-icon--park">${LEAF_SVG}</div>
      <div class="entry-body">
        <div class="entry-name">${esc(park.name)}</div>
      </div>
      ${mapBtn}
    </div>`
  }).join('')

  document.getElementById('places-list').innerHTML = places.map((place, i) => {
    const tagClass = typeTagClass(place.type)
    const tag = place.type ? `<span class="type-tag ${tagClass}">${esc(place.type)}</span>` : ''
    const link = placeSearchUrl(place.name, suburb.name)
    const mapBtn = `<a href="${esc(link)}" target="_blank" rel="noopener" class="entry-map-btn entry-map-btn--place" aria-label="Open ${esc(place.name)} in Google Maps">${MAP_ICON_SVG}</a>`
    if (i === 0 && place.image) {
      return `<div class="entry-hero">
        <div class="entry-img-container">
          <img src="${esc(place.image)}" alt="${esc(place.name)}" loading="lazy" class="entry-img">
          <a href="${esc(link)}" target="_blank" rel="noopener" class="entry-map-overlay" aria-label="Open ${esc(place.name)} in Google Maps">${MAP_ICON_SVG}</a>
        </div>
        <div class="entry-name-row" style="padding-left:2px">
          <div class="entry-name">${esc(place.name)}</div>${tag}
        </div>
      </div>`
    }
    return `<div class="entry-row">
      <div class="entry-icon entry-icon--place">${PIN_SVG}</div>
      <div class="entry-body">
        <div class="entry-name-row">
          <div class="entry-name">${esc(place.name)}</div>${tag}
        </div>
      </div>
      ${mapBtn}
    </div>`
  }).join('')

  const now = new Date()
  const dateStr = now.toLocaleDateString('en-AU', { day: '2-digit', month: 'short' }).toLowerCase()
  document.getElementById('result-footer').textContent = `naarm · melbourne · ${dateStr}`
}

function showState(state) {
  const picker = document.getElementById('picker-state')
  const result = document.getElementById('result-state')
  picker.classList.toggle('hidden', state !== 'picker')
  picker.classList.toggle('active', state === 'picker')
  result.classList.toggle('hidden', state !== 'result')
  if (state === 'result') window.scrollTo(0, 0)
}

init()
