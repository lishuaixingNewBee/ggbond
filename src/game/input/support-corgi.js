import './community.css'

const paymentQr = new URL('../../../art/community/v50-qr.webp',import.meta.url).href

const corgi = `<svg viewBox="0 0 340 300" aria-hidden="true">
  <ellipse cx="169" cy="277" rx="110" ry="10" fill="#49314b" opacity=".34"/>
  <g stroke="#30283d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path fill="#b87351" d="M248 237q43-28 63-7 13 19-13 31-30 0-49 11"/>
    <path fill="#e5a561" d="M106 153q-26 38-28 101-1 25 28 27 63-11 122 0 32-1 32-25-1-54-30-103z"/>
    <path fill="#f7e3bc" d="M132 166q-27 31-22 84 0 15 10 22 48-7 98 0 20-28 1-104z"/>
    <path fill="#e1a260" d="M91 122Q53 57 64 25 77 5 124 57q41-19 88 0 48-51 61-32 13 29-23 96 15 27-8 54-28 33-74 31-61 2-85-36-14-22 8-48z"/>
    <path fill="#c67765" stroke="none" d="M79 34q14 4 38 33L89 103Q75 74 79 34zm179 0q-15 5-39 34l30 34q17-45 9-68z"/>
    <path fill="#fae7be" stroke="none" d="M170 57q15 29 14 58 20 21 52 28 5 28-34 48-36 17-78-1-32-14-34-36 19-5 46-28 2-45 34-69z"/>
    <path fill="none" d="M108 121q14-12 28 0m67 0q12-13 26-1"/>
    <path fill="#30283d" d="M156 139q13-7 27 0-4 13-13 13-9 0-14-13z"/>
    <path fill="none" d="M170 152v7q-10 10-20 4m20-4q11 10 22 3"/>
    <path fill="#f6d39d" d="M111 194q-27-10-35 6-7 13 18 21l23 2m112-29q26-9 33 6 6 13-17 21l-20 2"/>
  </g>
</svg>`

export function supportCorgi(line, id='') {
  return `<div class="corgi-support">
    <p ${id ? `id="${id}"` : ''} class="comic corgi-speech">${line}</p>
    <div class="corgi-figure">
      ${corgi}
      <img alt="微信二维码" src="${paymentQr}">
    </div>
  </div>`
}
