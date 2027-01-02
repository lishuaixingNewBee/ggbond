import { caps, path, dot, rect, wash } from './ink.js'

const milk='#ffebbd', wheat='#eebe71', lampblack='#342839', rust='#b24535'

// A smug hound on an old warehouse sign. The offset cream and red
// blocks read as separate passes from a painted stencil.
export function tug(c) {
  const slate='#354753', ochre='#d48b50', shadow='#ab563e', teal='#528482'
  rect(c,wash(c,0,20,0,465,slate,'#43555a','#283a47'),11,21,419,443)
  rect(c,wheat,20,30,401,5)
  rect(c,wheat,20,449,401,5)
  dot(c,shadow,223,174,150,140)
  dot(c,wheat,215,170,142,134)
  path(c,milk,'M41 170l82-20-59-28 79 14-24-65 55 53 35-80 19 80 59-61-23 70 91-19-73 42 86 21-87 17 64 52-85-31-38 76-31-71-84 39 50-63Z')
  path(c,lampblack,'M93 192Q70 143 95 69Q105 43 130 62L181 112Q227 96 275 116L326 69Q343 52 350 76Q370 119 343 163Q368 200 342 243Q307 297 220 301Q136 302 96 253Q77 228 93 192Z')
  path(c,ochre,'M103 190Q80 137 105 76Q112 61 128 72L179 123Q232 103 277 127L329 78Q338 69 343 82Q358 127 331 164Q355 196 331 241Q300 287 221 290Q141 293 105 248Q86 226 103 190Z')
  path(c,shadow,'M109 86Q117 74 139 102L165 129L124 157Q109 137 109 86ZM285 131L330 89Q342 108 320 154ZM296 147Q336 167 339 202Q326 264 271 278L256 247Z')
  path(c,milk,'M114 217Q136 201 162 210Q201 187 232 205Q269 185 308 206Q333 216 323 241Q283 282 214 284Q146 285 114 248Q106 236 114 217Z')
  path(c,lampblack,'M117 170Q156 145 193 164L191 174Q153 165 120 183ZM239 150Q279 128 310 147L309 157Q277 143 240 163Z')
  path(c,lampblack,'M124 186Q155 170 190 179Q168 208 143 200ZM240 174Q266 153 303 160Q289 193 263 190Z')
  path(c,milk,'M138 187Q159 177 183 181Q169 195 152 195ZM253 173Q272 159 296 163Q283 180 269 182Z')
  for(const [x,y] of [[167,187],[281,169]])dot(c,lampblack,x,y,7,7)
  path(c,lampblack,'M186 210Q202 200 232 202Q246 203 246 215Q242 225 216 234Q200 230 186 218Z')
  path(c,shadow,'M156 239Q193 261 224 252Q257 248 279 230Q274 255 239 264Q191 277 156 239Z')
  path(c,lampblack,'M154 236Q180 259 224 252Q260 248 280 228M216 224Q219 239 225 251M274 226Q286 226 292 234',5)
  rect(c,teal,29,316,382,8)
  for(const [dx,dy,col] of [[4,5,rust],[0,0,milk]])
    caps(c,'You see what',37+dx,342+dy,362,72,col,20,12)
}

export function scale(c) {
  const blue='#284259'
  rect(c,milk,9,14,423,459)
  rect(c,rust,14,18,412,449)
  rect(c,milk,20,24,400,437)
  rect(c,blue,25,29,390,70)
  caps(c,'Are you single?',36,43,366,43,milk,17,12)
  // Deep dropped keyline and a narrow sunlit third pass.
  for(const [dx,dy,col] of [[9,8,blue],[2,1,wheat],[0,0,rust]]) {
    caps(c,'30',38+dx,113+dy,353,262,col,24,7)
  }
  rect(c,blue,25,398,390,51)
  caps(c,"I'm single too",49,407,340,31,milk,16,26)
}

// A winged piano on a moving dolly, surrounded by brass type.
export function piano(c) {
  const velvet='#582b40', red='#c95542'
  for(const [x,y,w] of [[32,16,375],[67,27,307],[32,458,375],[67,448,307]]) rect(c,wheat,x,y,w,4)
  caps(c,'SAFE HANDS',69,43,305,36,milk,14,23)
  for(const direction of [-1,1]) {
    c.save()
    c.translate(217,75)
    c.scale(direction,1)
    path(c,milk,'M48 64L196 11Q194 40 147 55L184 49Q172 83 127 86L148 89Q141 123 45 128')
    path(c,red,'M64 83L163 44L91 78L150 66L100 94L120 93L96 107L74 105')
    c.restore()
  }
  path(c,lampblack,'M98 124L286 92L332 115L335 180L344 185V206H333V238H323L319 208H108L104 238H94V206H85V185L98 178')
  path(c,wheat,'M98 126L286 99L312 115L101 131M107 164L322 150V157L107 171M91 185L339 177V200H91Z')
  for(let i=0;i<22;i++) {
    const x=94+i*11
    rect(c,milk,x,186-i/3,9.5,13+i/3)
    if (![2,6].includes(i%7)) rect(c,lampblack,x+7,184-i/3,6,8+i/5)
  }
  for (const x of [96,329]) dot(c,velvet,x,235,10)
  for(const [dx,dy,col] of [[6,7,red],[0,0,milk]]) {
    c.save()
    c.translate(18+dx,249+dy)
    // Slab serifs are inlaid separately from the uprights.
    path(c,col,'M1 0H48Q84 0 84 30Q84 60 48 60H36V89H47V98H1V89H10V9H1ZM36 10V50H42Q56 50 56 30Q56 10 42 10')
    path(c,col,'M90 0H132V9H123V89H132V98H90V89H99V9H90Z')
    path(c,col,'M136 98V89H144L165 0H193L216 89H221V98H181V89H189L185 69H161L157 89H165V98ZM164 57H182L173 19Z')
    path(c,col,'M222 0H258L287 65V9H278V0H308V9H300V98H277L243 24V89H252V98H222V89H230V9H222Z')
    path(c,col,'M312 49Q312-2 355-2Q398-2 398 49Q398 100 355 100Q312 100 312 49M341 49Q341 90 355 90Q369 90 369 49Q369 8 355 8Q341 8 341 49')
    c.restore()
  }
  rect(c,velvet,14,364,411,71)
  caps(c,'MOVERS',21,372,394,57,milk,22,34)
}

const napLetters={
  大:'M6 23L54 20M33 6Q31 39 7 55M33 29Q43 47 56 54',
  睡:'M4 12L22 10L21 53L4 54ZM5 26L20 25M5 39L21 38M51 6Q41 10 29 11M27 19L58 17M25 31L59 29M31 22L32 41M51 21L50 42M28 43L56 41M42 11L41 54M25 54L60 52',
  理:'M3 13L25 11M4 29L23 27M14 12L13 48M3 51L25 42M30 8L58 6L57 35L30 37ZM31 22L57 20M45 8L44 55M30 46L57 44M25 56L61 54',
  论:'M7 8L17 17M3 28L19 25L17 52L25 45M43 7Q35 24 25 29M43 8Q50 21 61 28M35 32L34 50Q35 58 54 54L59 46M35 43L54 33',
  启:'M26 5L34 12M15 18L52 15L50 30L16 32M15 17Q16 41 5 56M24 40L56 38L54 55L24 57Z',
  动:'M4 12L29 10M2 25L31 23M16 26L7 47L27 43M23 34L31 48M33 21L60 19L56 52Q55 59 46 54M46 6Q47 39 28 56'
}

export function corgiNap(c) {
  const sea='#31505a', ochre='#da985e', pale='#f0d7a9', warm='#ba6952'
  rect(c,wash(c,0,60,20,470,'#415963',sea,'#283c48'),12,69,417,386)
  rect(c,pale,22,83,398,4)
  rect(c,pale,22,441,398,5)
  dot(c,'#d9a772',221,161,121,112)
  dot(c,'#eac48a',220,157,113,104)
  path(c,'#29404a','M52 239Q181 209 356 232L388 268Q234 302 48 268Z')
  path(c,warm,'M62 244Q185 215 348 238L373 263Q231 288 54 260Z')
  path(c,pale,'M69 246Q199 224 345 244M70 257Q233 279 353 254',2.5)

  // A curled body, tucked white paws and tall triangular corgi ears.
  path(c,lampblack,'M116 182Q151 117 244 127Q316 130 338 177Q357 213 323 237Q292 254 213 244L147 253Q103 248 90 227Q76 211 94 196L89 148Q89 106 111 121L146 152Q165 104 184 113Q195 118 186 161Q191 179 178 194Z')
  path(c,ochre,'M152 175Q184 130 245 134Q307 136 331 180Q350 213 319 230Q290 247 206 238L156 241Z')
  path(c,warm,'M221 145Q283 131 320 166Q345 192 332 212Q309 189 277 193Q271 166 221 145Z')
  path(c,pale,'M157 171Q175 167 185 179Q194 198 211 216Q225 226 244 226Q259 239 228 241L155 244Z')
  path(c,pale,'M286 221Q317 213 325 226Q324 241 297 243L276 241Q263 234 286 221Z')
  path(c,lampblack,'M315 209Q342 205 353 219Q360 236 339 243Q349 232 337 228Q321 231 315 221Z')
  path(c,ochre,'M319 213Q342 211 348 221Q353 232 343 237Q349 223 330 225Z')
  path(c,ochre,'M98 193Q93 173 97 141Q97 119 110 130L147 163Q162 131 178 119Q187 117 180 158Q191 181 170 208Q143 236 112 234Q88 227 91 213Z')
  path(c,warm,'M103 142Q107 133 132 163L106 175Z M156 163Q162 142 176 128L173 169Z')
  path(c,pale,'M147 166Q153 180 145 189Q133 179 121 192Q116 202 99 201Q84 213 99 225Q120 243 151 233Q170 222 176 205Q168 184 147 166Z')
  path(c,lampblack,'M116 198Q125 205 136 197 M151 193Q159 197 166 190',3)
  dot(c,lampblack,93,211,8,5,-.32)
  path(c,lampblack,'M100 220Q108 226 119 221 M150 232Q166 221 192 228Q201 233 194 240L156 242',2.7)
  path(c,pale,'M155 234Q174 225 190 231Q200 235 191 238L157 240Z')
  path(c,pale,'M277 100h17l-17 13h18m12-35h22l-22 17h23m9-45h27l-27 20h28',3.6)

  // A two-color registration offset gives the slogan the old painted edge.
  for(const [dx,dy,ink] of [[3,4,lampblack],[0,0,pale]]) {
    for(const [phrase,x,y,scale] of [['大睡理论',74,294,1.12],['启动',146,383,.98]]) {
      c.save()
      c.translate(x+dx,y+dy)
      c.scale(scale,scale)
      c.lineCap=c.lineJoin='round'
      for(const ch of phrase) {
        path(c,phrase==='启动'&&dx===0?'#f4bf73':ink,napLetters[ch],7)
        c.translate(65,0)
      }
      c.restore()
    }
  }
  path(c,'#e6a96c','M63 412h55M308 412h64',3)
}

function petal(c,jade,gold) {
  path(c,jade,'M1-99Q5-107 37-136L34-94L72-122Q51-51 14-73L4-55V0H-4V-55L-14-73Q-51-51-72-122L-34-94L-37-136')
  path(c,milk,'M-21-98L-14-85L-49-103Q-38-79-7-81M21-98L14-85L49-103Q38-79 7-81')
  path(c,gold,'M0-74L19-108L0-136L-19-108Z')
  dot(c,jade,0,-63,7)
  dot(c,gold,0,-108,7)
}

export function tile(c) {
  const glaze='#346669'
  c.save()
  c.translate(220,157)
  c.rotate(Math.PI/4)
  rect(c,milk,-107,-107,214,214)
  rect(c,glaze,-102,-102,204,204)
  rect(c,milk,-95,-95,190,190)
  c.rotate(-Math.PI/4)
  c.scale(.89,.89)
  for(let i=0;i<4;i++) {
    petal(c,glaze,rust)
    c.rotate(Math.PI/2)
  }
  dot(c,rust,0,0,29)
  dot(c,wheat,0,0,22)
  dot(c,glaze,0,0,11)
  c.restore()
  for(const [dx,dy,col] of [[6,5,glaze],[0,0,milk]]) caps(c,'TILE',49+dx,307+dy,337,95,col,24,23)
  caps(c,'FIRED HERE',49,431,342,26,wheat,18,37)
}

export function silks(c) {
  const violet='#4e324d', berry='#b05157'
  dot(c,violet,220,151,133)
  dot(c,berry,220,151,122)
  dot(c,wheat,220,151,118)
  for(let d of [-1,1]) {
    c.save()
    c.translate(220,149)
    c.scale(d,1)
    path(c,violet,'M0-7C82-104 200-96 214-51Q163 26 96 22Q158 85 69 112Q41 100 0 19')
    path(c,milk,'M12-4Q122-102 187-60Q155-16 86 11L18 17Q114 43 79 88Q46 78 12 4')
    path(c,berry,'M13-4Q103-76 156-61Q126-19 14 8Q116 14 145-10Q89 27 15 13M23 18Q85 44 76 73Q36 54 23 18')
    path(c,wheat,'M69-14Q125-37 124-54Q77-40 69-14M66 59Q41 40 35 23Q66 43 66 59')
    dot(c,violet,109,-43,19,13,-.49)
    dot(c,milk,107,-44,8)
    dot(c,violet,61,54,11)
    dot(c,wheat,59,51,5)
    path(c,violet,'M6 0Q5-76 62-87Q17-62 11-15')
    dot(c,violet,54,-83,6)
    c.restore()
  }
  dot(c,berry,220,143,14,62)
  dot(c,violet,220,151,9,56)
  dot(c,milk,220,99,6,7)
  caps(c,'FINE',133,296,175,33,wheat,12,30)
  for(const x of [31,323]) {
    rect(c,milk,x,305,83,3)
    rect(c,milk,x,316,83,3)
  }
  for(const [dx,dy,col] of [[5,7,violet],[0,0,milk]]) caps(c,'SILKS',18+dx,341+dy,401,95,col,18,17,.07)
  rect(c,wheat,21,458,401,6)
}
