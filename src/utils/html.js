export const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll("'", '&#39;')
export const json = value => JSON.stringify(value).replaceAll('<','\\u003c')

const paths = {
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0 M15 10a3 3 0 11-6 0 3 3 0 016 0',
  phone:'M5 3h3l2 5-2 2c1 3 3 5 6 6l2-2 5 2v3a2 2 0 01-2 2A18 18 0 013 5a2 2 0 012-2',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  bag:'M5 7h14l2 14H3L5 7Zm4 2V6a3 3 0 016 0v3',
  search:'M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0Zm-2 5.5 5 5',
  menu:'M3 6h18M3 12h18M3 18h18',
  down:'m6 9 6 6 6-6',
  plus:'M5 12h14M12 5v14',
  filter:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4v6m9 4v6',
  chat:'M21 11a9 9 0 01-13 8l-5 2 1-5A9 9 0 1121 11ZM8 11h.1m3.9 0h.1m3.9 0h.1',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  box:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4.5l9 5'
}
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
