import { head } from './ink.js'
import { speechPosition } from './speech-position.js'
import './community.css'

const followQr = new URL('../../../art/community/douyin-qr.webp',import.meta.url).href
const paymentQr = new URL('../../../art/community/v50-qr.webp',import.meta.url).href
const rook = new URL('../../../art/community/rook-raised-hands.webp',import.meta.url).href

export function communityPanel(kind) {
  const pay = kind === 'support'
  const id = kind+'-title'
  const label = pay ? 'V我50' : '抖音关注我们'
  const node = document.createElement('section')
  node.className = 'community-panel'
  node.setAttribute('aria-labelledby',id)
  const art = pay
    ? `<div class="pay-figure">
         <img class="pay-hero" src="${rook}" alt="鲁克举着二维码">
         <img class="pay-qr" src="${paymentQr}" alt="V我50 二维码">
         <span class="comic pay-line">V我 50</span>
       </div>`
    : `<img class="follow-qr" src="${followQr}" width="720" height="720" alt="抖音关注二维码">`
  return {label,open(panel,back) {
    node.innerHTML = head(id,label)+art
    const button = node.querySelector('.back')
    button.onclick = back
    panel.append(node)
    button.focus({preventScroll:true})
  }}
}

export function openingLine() {
  const node = document.createElement('p')
  node.className = 'comic opening-line'
  node.textContent = '听说今天A股大跌了，应该是技术性调整'
  node.hidden = true
  document.body.append(node)
  let point
  return (camera,actor,show,finished) => {
    if (finished) { node.remove(); return }
    if (!show) { node.hidden = true; return }
    point ??= actor.eyes.clone()
    point.copy(actor.eyes)
    point.y += .24
    point.project(camera)
    if (Math.abs(point.x)>1 || Math.abs(point.y)>1 || Math.abs(point.z)>1) { node.hidden = true; return }
    const x = (point.x+1)*innerWidth*.5, y = (1-point.y)*innerHeight*.5
    node.hidden = false
    const hud = document.querySelectorAll('.ink-route :is(.hint,.tip,.watch,.map), .ink-controls :is(.corner,.cue)')
    const blockers = [...hud].map(el=>el.getBoundingClientRect()).filter(rect=>rect.width&&rect.height)
    const position = speechPosition(x,y,node.offsetWidth,node.offsetHeight,innerWidth,blockers)
    if (!position) { node.hidden = true; return }
    node.style.left = position.x+'px'
    node.style.top = position.y+'px'
    node.style.setProperty('--tail',position.tail+'px')
  }
}
