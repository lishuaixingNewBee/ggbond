import { caps, path, dot, rect, wash, glint, brushWord } from './ink.js'

const cream='#ffefc2', butter='#ffcd70', ink='#241d38'

// Usagi and Hachiware in a hand-lettered two-color print on the ferry.
function ferryFriends(c) {
  const line='#332841', gold='#efc36d', pale='#fff1cc', sky='#6d9cbb', blush='#e59180'
  // Tall rabbit ears and a round yellow body.
  path(c,line,'M43 192Q22 163 42 125L56 113Q43 42 61 18Q83 0 93 39L106 91L110 87Q104 17 126 11Q150 6 149 46L145 104Q180 117 183 153Q189 182 165 200Q173 218 155 222L136 212Q104 222 76 212Q63 231 49 220Q42 216 45 204Z')
  path(c,gold,'M50 190Q29 166 50 130L66 118Q52 39 68 22Q78 12 86 40L101 103L119 100Q110 29 127 19Q142 15 141 48L136 111Q170 122 175 151Q181 176 154 197Q166 214 154 214L137 203Q107 215 74 204Q60 222 53 214L57 199Z')
  path(c,blush,'M70 36Q77 24 83 49L92 98L76 104ZM126 32Q133 23 133 44L131 96L121 95Z')
  path(c,pale,'M57 175Q76 204 115 202Q144 199 162 180Q137 187 114 179Q90 187 57 175Z')
  dot(c,line,84,148,5.8,7.5)
  dot(c,line,136,145,5.8,7.5)
  path(c,line,'M101 157Q105 166 111 160Q116 168 124 156M150 180Q161 172 169 158',3.4)
  dot(c,blush,67,162,12,5)
  dot(c,blush,151,158,12,5)
  // A white cat with the blue split cap and triangular ears.
  path(c,line,'M163 173Q161 140 189 124L186 79Q187 64 201 75L224 101Q249 98 272 106L300 82Q316 72 317 89L316 127Q342 146 338 172Q336 195 316 204Q327 222 313 226Q301 228 292 215Q258 227 229 214Q220 229 206 224Q193 221 201 205Q173 201 163 173Z')
  path(c,pale,'M171 170Q170 144 198 129L194 82L223 110Q251 104 274 115L309 87L307 132Q333 151 330 171Q326 194 306 200Q319 218 312 218Q305 222 294 206Q256 221 227 206Q213 222 207 217Q202 214 212 201Q179 196 171 170Z')
  path(c,sky,'M194 82L223 110Q250 104 274 115L309 87L307 132Q323 143 325 154Q301 142 288 148Q275 137 263 117Q241 141 224 147Q206 141 184 153Q186 138 198 129Z')
  path(c,blush,'M201 98L213 114L200 121ZM294 116L304 101L303 122Z')
  dot(c,line,225,162,5.5,6.8)
  dot(c,line,286,160,5.5,6.8)
  dot(c,blush,207,175,11,4)
  dot(c,blush,300,174,11,4)
  path(c,line,'M246 172Q249 178 255 172Q260 178 265 172M215 203Q234 196 238 187M295 201Q278 196 276 187',3)
}

// The paper ferry and the river are the background for the rooftop print.
export function ferry(c) {
  const night='#37345d', dusk='#755681', water='#407695', salmon='#ed816b'
  rect(c,wash(c,0,0,0,300,night,'#575184',dusk),0,0,800,300)
  dot(c,wash(c,0,0,0,240,butter,salmon,'#c6556c'),183,148,131)
  path(c,dusk,'M1 54L90 59L-3 62M-2 69L145 70L-2 74M223 111L382 84L410 91')
  path(c,'#efa39a','M85 68L182 67L98 70M252 99L295 89L296 92M210 47L246 39L266 40')
  for(const [x,y,r] of [[31,33,6],[127,30,3],[59,104,11],[279,35,8],[330,65,6],[365,25,4],[312,134,15],[762,217,8]]) {
    glint(c,cream,x,y,r)
  }
  path(c,night,'M0 217L800 193V300H0')
  path(c,water,'M0 225L81 231L41 234L237 251L0 250M57 272L799 215V281L375 264')
  path(c,night,'M333 244L800 206V303L309 274L645 269L425 259L721 230')
  path(c,salmon,'M0 237L101 240L36 241L94 245L1 243M218 268L172 281L131 276M264 272L192 281L226 276M43 266L74 267L51 270')
  path(c,cream,'M18 167L213 209L362 154L279 236L128 260')
  path(c,salmon,'M149 195L213 209L276 185L209 224M128 260L212 222L189 246M256 234L296 198L271 229')
  path(c,'#6e6988','M19 168L185 206L93 206M179 250L210 225L279 236M220 217L363 154L237 196')
  path(c,water,'M34 258L272 236L399 246L189 254L227 257M285 214L366 204L287 218')
  path(c,cream,'M290 230L435 215L303 231M95 235L45 226L83 235')
  c.save()
  c.translate(20,13)
  c.scale(.93,.93)
  ferryFriends(c)
  c.restore()
  // Typeset on an ascending line with two passes of ink in poor register.
  c.save()
  c.transform(1,-.063,0,1,352,54)
  for(const [dx,dy,col] of [[8,7,ink],[3,2,salmon],[0,0,cream]]) {
    caps(c,'Get rich',dx+25,dy,384,92,col,16,10)
    caps(c,'overnight',dx+25,dy+96,391,89,col,17,9)
  }
  caps(c,'Wishes from Li Pangxing',27,211,378,26,butter,13,10)
  c.restore()
}

export function goldfin(c) {
  const sea='#214958', tide='#408886', mint='#99cfaf', vermilion='#bd4539', ochre='#df8140'
  rect(c,wash(c,0,0,112,299,sea,'#265467',tide),0,0,800,300)
  // Concentric ripples pass behind vermilion fins.
  for(let i=0;i<6;i++) {
    c.strokeStyle=i===1?mint:tide
    c.lineWidth=i===1?4:2
    c.beginPath()
    c.ellipse(236,258,109+50*i,9+8*i,-.05,0,Math.PI*2)
    c.stroke()
  }
  dot(c,'#af4241',243,146,124)
  dot(c,'#e96745',237,137,115)
  path(c,vermilion,'M65 197Q61 249 11 266Q63 274 81 244Q95 274 145 271Q93 246 86 201Z')
  path(c,butter,'M29 260Q72 226 67 196L78 210Q70 248 29 260M83 219Q100 254 124 264Q94 256 83 219')
  path(c,vermilion,'M89 113Q62 69 30 98Q71 29 152 53Q163 7 227 19L216 49Q265 8 303 46L269 57')
  path(c,butter,'M58 74Q87 52 127 63L116 75M115 74L94 47L129 65M151 60L174 32L166 57M181 47L212 28L199 52')
  path(c,wash(c,50,55,55,136,cream,butter,ochre),'M65 215Q32 94 128 54Q239 2 339 90L374 89L350 108L374 110Q332 183 236 162Q126 145 79 219')
  // Scale rows taper into solid bands of reflected sky at the back.
  for(let j=0;j<4;j++) for(let i=0;i<7-j;i++) {
    const x=80+i*19+j*12,y=152+j*12-i*17+i*i*1.63-j*7
    c.save()
    c.translate(x,y)
    c.rotate(-.9+i*.14)
    path(c,j%2?ochre:'#bd673c','M-4-9Q-18 0-5 11Q5 14 11 5Q-4 14-4-9')
    c.restore()
  }
  path(c,cream,'M84 164Q96 87 203 65Q100 72 84 164M74 202Q108 151 179 150Q108 148 74 202')
  path(c,ochre,'M232 53Q186 139 284 154Q212 132 232 53M248 62Q215 135 292 148Q234 130 248 62')
  path(c,sea,'M239 58Q189 132 290 155Q214 131 239 58')
  path(c,cream,'M239 47Q312 50 332 89Q308 63 239 47M268 69Q292 69 300 77L291 79M344 85L371 89L345 93')
  dot(c,sea,293,95,19)
  dot(c,cream,295,94,14)
  dot(c,ink,299,94,9)
  dot(c,butter,295,89,4)
  path(c,vermilion,'M217 122Q168 124 146 204Q219 185 217 122M266 150Q249 207 189 230L208 198L194 209L205 150')
  path(c,butter,'M166 190L208 135L192 164M214 205L255 157L227 197M207 185L234 163L211 194')
  path(c,cream,'M353 117C448 140 329 186 381 200M343 123Q360 156 331 177',3)
  for(const [x,y,r] of [[384,38,6],[36,149,9],[316,194,5],[314,231,8],[231,13,4],[759,61,15]]) {
    glint(c,cream,x,y,r)
  }
  rect(c,mint,414,67,346,2)
  caps(c,'work',414,22,140,39,mint,16,26)
  for(const [dx,dy,col] of [[7,8,sea],[1,1,cream]]) {
    brushWord(c,'摸鱼',411+dx,77+dy,105,col,7)
    caps(c,'Good',403+dx,194+dy,154,61,col,19,11)
  }
  rect(c,vermilion,562,207,200,52)
  caps(c,'FISH MARKET',570,218,182,29,cream,18,6)
}

// Long pink sweep of a skate across the floor, the laces coming undone.
export function skates(c) {
  const punch='#cf355a', cherry='#871d40', teal='#308687', mint='#adf1ce'
  rect(c,wash(c,44,228,20,-228,punch,'#f36264','#ffaf63'),0,0,800,300)
  path(c,cream,'M-4 277L800 110L813 246L4 280')
  path(c,cherry,'M-4 288L803 144V299H-4M268 198L800 7L800 25M170 208L761 4L752 4')
  path(c,ink,'M43 306L800 194L800 304M393 278L800 183L800 191')
  c.save()
  c.transform(1,-.055,0,1,18,32)
  for (const [dx,dy,col] of [[16,12,cherry],[10,7,teal],[0,0,cream]]) {
    caps(c,'ZIG',11+dx,dy,319,101,col,26,14,.27)
    caps(c,'ZAG',-6+dx,114+dy,380,99,col,26,13,.27)
  }
  path(c,cherry,'M-25 222L410 216L402 253L-25 259')
  caps(c,'FRIDAY NIGHT SKATE',10,228,375,20,cream,16,29)
  c.restore()
  c.save()
  c.translate(491,9)
  c.scale(.94,.94)
  c.rotate(-.101)
  // Deck with pressed steel trucks and a ribbed toe stop.
  path(c,ink,'M-29 196L218 223L205 244L156 243L151 260L139 262L138 240L31 229L22 243L8 241L5 225L-39 219')
  path(c,teal,'M-31 213L214 232L206 240L123 229L70 232L30 223L-23 221')
  path(c,cherry,'M-19 220L-27 241L-50 235L-43 213ZM-15 224L-28 252L-54 241L-50 231Z')
  for(const x of [23,172]) {
    const y=246+x*.099
    dot(c,ink,x+12,y-1,31)
    dot(c,punch,x,y,30)
    dot(c,cream,x,y,24)
    dot(c,cherry,x+2,y,18)
    dot(c,ink,x+3,y,11.5)
    dot(c,mint,x+3,y-1,5)
    path(c,cream,`M${x-22} ${y-16}q16 -20 39 -3q-23 -14 -39 3`)
  }
  // Boot upper, ankle roll and stitched suede panels.
  path(c,ink,'M83 69L65 25L97 8L121 43L211 55L224 183L218 231L-31 211Q-60 165 4 153L39 144Z')
  path(c,cream,'M90 73L76 29L94 17L119 52L212 61L216 185L215 213L-30 200Q-46 163 11 159L46 149Z')
  path(c,teal,'M106 76L193 86L209 192L199 210L8 193Q40 153 68 139')
  path(c,mint,'M199 88L213 188Q195 203 117 194L40 183L79 138L103 109Q132 91 199 88')
  path(c,punch,'M169 103L193 104L209 169L179 175Q180 147 169 103M41 183L162 119L110 167L161 151L122 186L11 192')
  path(c,cherry,'M96 56L215 65L207 79L96 66M193 176L218 166L215 214L155 211Q160 184 193 176M-35 192L-1 189L16 161Q-24 160-35 192')
  path(c,cream,'M-24 194L213 215L209 221L-28 204M41 183L145 134L105 174L139 162L119 184L47 187')
  for(let i=0;i<5;i++) {
    const x=48+i*13, y=152-i*16
    dot(c,ink,x+11,y+3,7)
    path(c,cherry,`M${x-8} ${y-10}l18 12`,7)
    path(c,cream,`M${x-9} ${y-11}l18 12`,3)
  }
  path(c,ink,'M121 74Q95 99 77 63C4 64 12 22 47 35Q81 49 79 66Q68 14 99 22C126 37 97 70 81 67C7 61 20 135 -61 61M80 66Q64 160 12 132Q-17 115-42 154',5)
  path(c,cream,'M76 63Q27 62 33 42M77 66Q4 64 18 132 -61 60',2)
  path(c,mint,'M163 58L214 48L208 62L161 66')
  c.restore()
  for(const [x,y,r] of [[338,156,15],[751,162,17],[704,227,7],[404,27,6],[370,73,21],[706,51,24],[687,105,6]]) {
    glint(c,butter,x,y,r)
  }
  path(c,cream,'M13 295L557 281L397 290M0 292L311 282L1 291M708 246L792 236L770 241')
}

export function garden(c) {
  const plum='#462e47', shadow='#291f36', wine='#7e3040', red='#bb443e'
  const amber='#e6a74e', skin='#d89159', pale='#f4bb80'
  rect(c,wash(c,15,0,700,290,shadow,plum,wine),0,0,800,300)
  rect(c,amber,15,17,770,3)
  rect(c,amber,15,280,770,3)
  dot(c,wine,565,150,201,137)
  dot(c,amber,563,147,183,127)
  dot(c,'#b76044',563,147,177,121)
  path(c,red,'M367 249L550 211L454 239L553 197L414 207L548 185L380 144L555 168L421 76L574 152L570 25L593 151L702 55L617 155L741 114L624 174L774 184L632 190L731 240L617 204Z')
  // Robe, black beard and the gold wings on the official's hat.
  path(c,shadow,'M434 286Q441 224 499 191L524 175L609 177L637 195Q706 217 721 286Z')
  path(c,red,'M443 283Q456 226 505 204L529 191L610 190Q679 206 712 283Z')
  path(c,amber,'M450 280Q465 230 509 213L534 201L540 212Q474 245 462 282ZM627 204Q679 224 701 281H689Q668 237 622 217Z')
  path(c,shadow,'M493 91Q490 61 525 54Q534 25 563 22Q602 25 613 49Q645 50 653 77L647 99L621 108L514 106Z')
  path(c,wine,'M501 84Q508 61 534 61Q544 34 569 33Q591 33 605 57Q629 57 642 79L638 92L507 93Z')
  path(c,amber,'M513 83L520 68L527 81Q573 71 628 84L633 70L641 85L635 96Q572 86 511 99Z')
  path(c,amber,'M508 75Q451 46 449 81Q462 108 510 92L513 84ZM637 71Q699 50 692 84Q673 107 636 91Z')
  path(c,wine,'M505 82Q463 61 460 79Q472 94 504 89ZM642 82Q679 66 683 79Q670 94 642 89Z')
  dot(c,amber,571,61,21,19)
  dot(c,cream,571,60,13,12)
  path(c,wine,'M565 57h12v7h-12Z')
  path(c,shadow,'M507 104Q523 92 569 94Q616 91 638 105L642 149Q635 177 608 185Q606 221 574 247Q535 221 531 192Q511 179 505 150Z')
  path(c,pale,'M516 111Q542 95 569 103Q602 95 630 109L632 142Q628 167 611 175Q595 170 573 185Q553 172 531 178Q516 166 514 145Z')
  path(c,skin,'M520 144Q525 123 534 126Q537 151 558 153Q550 160 535 167ZM609 131Q621 131 630 122L632 145Q624 168 613 170L600 154Z')
  path(c,shadow,'M527 125Q540 108 557 121L555 129Q543 121 528 131ZM588 120Q606 106 619 121L619 128Q603 120 590 128Z')
  path(c,shadow,'M530 141Q540 129 551 138M592 138Q602 127 615 137',3.8)
  path(c,skin,'M572 126Q572 142 563 148Q568 156 580 151L584 145L578 143Z')
  path(c,shadow,'M570 152Q549 142 528 161Q515 169 506 163Q519 182 541 176Q556 174 571 164Q595 183 622 168Q637 161 644 152Q625 158 609 150Q590 141 570 152Z')
  path(c,wine,'M559 172Q573 177 588 170Q577 185 565 180Z')
  // The foreshortened index points out of the print above curled fingers.
  path(c,shadow,'M586 259Q592 237 618 215Q619 198 635 198Q644 183 674 185Q707 185 720 207Q732 221 720 237Q710 251 686 252Q674 277 641 282L611 280Z')
  path(c,red,'M591 262Q603 236 624 223L653 251Q639 276 614 274Z')
  path(c,amber,'M608 268Q621 245 641 231L658 245Q642 267 619 278Z')
  path(c,skin,'M626 229Q623 215 632 209Q644 206 651 218Q645 202 657 201Q667 201 672 216Q670 204 682 205Q695 209 690 220Q708 218 711 228Q705 244 680 245Q670 267 645 264L629 250Z')
  path(c,pale,'M638 215Q642 203 656 199Q665 185 685 191Q703 193 713 206Q725 224 708 231Q691 236 677 225Q663 226 653 237Q642 237 638 224Z')
  path(c,skin,'M684 194Q706 196 712 209Q719 223 704 229Q694 232 686 226Q697 221 695 211Q692 202 684 194Z')
  path(c,wine,'M638 243Q648 247 655 241M650 251Q659 254 669 245M658 233Q669 227 678 228',2.4)
  for(const [x,y,r] of [[431,70,11],[729,76,12],[764,227,10],[453,185,9],[680,39,6]]) glint(c,cream,x,y,r)
  for(const [dx,dy,col] of [[6,7,shadow],[0,0,cream]]) {
    caps(c,'You will',43+dx,71+dy,338,71,col,18,12)
    caps(c,'be rich',43+dx,150+dy,338,76,col,19,12)
  }
}
