const chapters=[
['På veien','Bilen bare lytter','Vi kjører gjennom dalen. Langt over oss sender en satellitt ut klokkeslett og banedata. På taket fanger en liten antenne opp signalet. Hvordan kan bilen vite hvor vi er?'],
['På papiret','Tid blir avstand','La oss stoppe her og tenke oss en helt flat verden med perfekte klokker. Lyset går omtrent 300 kilometer på ett millisekund. Gang reisetiden med lysfarten, så har du radiusen i den blå sirkelen.'],
['På papiret','To mulige steder','Hele den blå sirkelen var mulig. Nå må vi også ligge på den røde. Se hvor de krysser hverandre. Begge punktene ligger like langt fra den blå satellitten.'],
['På papiret','Bare ett passer','Den grønne sirkelen går utenom det øverste krysset. Tre avstander har funnet oss. Dette kalles trilaterasjon. Vi trenger ikke å måle en eneste vinkel.'],
['På papiret','Et ekstra vitne','Den fjerde sirkelen treffer samme sted. Med riktige klokker kan vi bruke den til å sjekke de andre. Men hva skjer når avstandene er litt feil?'],
['Målefeil','En liten trekant','Nå forskyver vi tre mål med vilje. Kryssene rundt bilen glir fra hverandre. Feiltrekanten viser uenigheten. Mottakeren leter etter et punkt som passer målingene best mulig.'],
['I rommet','Sirkelen får dybde','Løft blyanten fra arket. Vi kan nå være over eller under det også. Alle punktene i riktig avstand fra én satellitt ligger på overflaten av en kule.'],
['I rommet','En ring i rommet','Der de to kuleflatene møtes, får vi en hel sirkel. Følg den mørke ringen mens vi snur på tegningen. Hvert sted langs den passer begge målene.'],
['I rommet','To treff igjen','Den grønne kuleflaten skjærer gjennom ringen to steder. Det ene kan ligge langt ute i rommet. Vi vet at bilen er på jorda, så da kan vi stryke det.'],
['I rommet','Fire ukjente','Hittil har vi lånt en perfekt klokke. I bilen går den litt feil. Fire uavhengige signaler lar oss finne både plasseringen i tre retninger og den felles klokkefeilen.'],
['Klokka','Et mikrosekund','Går klokka vår ett mikrosekund for fort, ser alle avstandene omtrent 300 meter for lange ut. Se hvordan én felles justering samler målene igjen. Her har vi overdrevet feilen.'],
['Banen','Hvem følger med?','Omtrent 20 200 km over oss faller satellitten i bane rundt jorda. Stasjoner med kjent posisjon lytter til signalene og følger med på både banen og atomklokkene.'],
['Banen','En ny prognose','Kontrollsenteret beregner banen på nytt og sender opp banedata, kalt efemerider, og klokkekorreksjoner. Satellitten sender dem videre. Bilen regner så ut hvor satellitten var da signalet dro.'],
['Fart','Fra sted til sted','Vi kjører videre. På fem sekunder flytter vi oss 100 meter langs en rett vei. Det gir 20 meter i sekundet. Men små feil i hvert punkt kan gi store utslag over korte tidsrom.'],
['Doppler','Hør på bølgene','På vei mot satellitten møter vi flere bølgetopper per sekund. Frekvensen stiger. På vei bort synker den. Endringen forteller hvor fort avstanden endrer seg langs siktlinjen.'],
['Doppler','Farten langs veien','Hver satellitt ser bare en del av farten vår. Vi trekker fra satellittenes egen bevegelse. Fire frekvensmål gir oss tre fartskomponenter og driften i bilens klokke.'],
['Mellom hus','En omvei i glass','Nå glir vi inn bak huset. Direkteveien stenges, men et ekko fra glassveggen slipper fram. Den ekstra reisetiden tolkes som lengre avstand. Se hvor den bleke bilen havner.'],
['Signalstøy','Når signalet drukner','GPS-signalet er svakt når det når oss. Kraftig radiostøy kan skjule det. Når noen gjør dette med vilje, kalles det jamming. Uten nok signaler mister vi GPS-posisjonen.'],
['Åpen himmel','Der er vi igjen','Ute av støyen får vi kontakt igjen. Neste gang kartprikken følger bilen din, tenk på alt som møtes akkurat der. Noen få radiosignaler, en håndfull klokker og litt geometri.']
]
const $=s=>document.querySelector(s), canvas=$('canvas'), g=canvas.getContext('2d')
const ink='#19364c',blue='#2368c7',red='#d94b32',green='#138572',gold='#da9117',paper='#faf8ef',colors=[blue,red,green,gold]
const tau=2*Math.PI,cos=Math.cos,sin=Math.sin,dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
function ease(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function local(x,y,angle,draw,scale=1){g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);draw();g.restore()}
function fade(a,draw){if(a<=0)return;g.save();g.globalAlpha*=a;draw();g.restore()}
function paint(c,w,f){if(f){g.fillStyle=f;g.fill()}if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}}
function line(ps,c=ink,w=2,f){
 g.beginPath();ps.forEach(([x,y],i)=>{
 if(!i)return g.moveTo(x,y)
 let [a,b]=ps[i-1],k=Math.min(1,dist(ps[i],ps[i-1])/90)
 g.quadraticCurveTo((x+a)/2+k*1.6*sin(y),(b+y)/2+k*2*cos(x),x,y)
 });paint(c,w,f)
}
function oval(x,y,r,h=r,c=ink,w=2,f){g.beginPath();g.ellipse(x,y,r,h,0,0,tau);paint(c,w,f)}
function dot(p,c=ink,r=8){oval(...p,r,r,paper,3,c)}
function note(s,x,y,c=ink,size=25,angle=0){
 local(x,y,angle,()=>{g.font='italic '+size+'px "Segoe Print",Georgia,serif';g.fillStyle=c;g.textAlign='center';g.fillText(s,0,0)})
}
function arrow(a,b,c=ink,w=2){line([a,b],c,w);local(...b,Math.atan2(b[1]-a[1],b[0]-a[0]),()=>line([[-11,-5],[0,0],[-11,5]],c,w))}
function sat(x,y,c=blue,tilt=-.36,s=1){
 local(x,y,tilt,()=>{
 line([[-64,0],[64,0]],ink,7)
 for(let d of [-1,1])local(0,0,d<0?Math.PI:0,()=>{
 line([[31,-19],[94,-19],[94,19],[31,19],[31,-19]],ink,3,'#315686')
 for(let i=34;i<94;i+=12)line([[i,-17],[i,17]],'#accbe4',1.5)
 line([[32,0],[93,0]],paper,1)
 })
 line([[-22,-24],[15,-24],[24,-15],[24,21],[-22,21],[-22,-24]],ink,3,'#ffc654')
 line([[-21,-13],[23,-13],[23,16],[-21,16],[-21,-13]],ink,2,paper)
 oval(0,0,9,9,ink,2,c)
 line([[0,20],[0,38]],ink,5)
 g.beginPath();g.arc(0,29,24,0,Math.PI);paint(ink,3,'#e2edf0')
 oval(0,29,24,5,ink,2,paper)
 line([[0,46],[0,61]],ink,3);dot([0,61],ink,5)
 },s)
}
function car(x,y,s=1){
 local(x,y,0,()=>{
 oval(0,1,86,6,ink,0,'#24365126')
 line([[-72,-15],[-70,-41],[-51,-48],[-35,-70],[15,-70],[42,-45],[69,-39],[76,-29],[75,-12],[-72,-12]],ink,3,'#ed5737')
 line([[-43,-46],[-31,-64],[12,-64],[33,-45],[-43,-46]],ink,2.5,'#deeff2')
 line([[-9,-64],[-9,-45]],ink,4);line([[-9,-44],[-9,-15]],ink,1.6)
 line([[-65,-39],[-17,-39]],'#ffb193',3);line([[0,-38],[9,-38]],ink,3)
 line([[-75,-17],[77,-17]],ink,4)
 oval(69,-31,6,5,ink,1,'#ffdf77')
 for(let t of [-46,48]){oval(t,-14,15,15,ink,2,ink);oval(t,-14,8,8,paper,2,'#8da2ab')}
 line([[-16,-71],[-24,-86]],ink,2);oval(-16,-72,7,3,ink,2,ink)
 },s)
}
function mountain(){
 for(let [x,y,s] of [[230,321,.81],[660,305,.85],[434,251,1],[820,370,.63]])local(x,y,0,()=>{
 line([[-227,210],[-70,68],[-51,63],[0,0],[47,50],[61,49],[219,210]],'#637e91',2.3,'#dbe6e7')
 line([[-75,74],[-51,63],[0,0],[47,50],[61,49],[89,79],[36,63],[31,79],[3,45],[-23,73],[-23,51],[-75,74]],'#637e91',1.6,paper)
 for(let i=0;i<19;i++)line([[i*6+32,85+i*5],[i*5,137+i*5]],'#8fa7b9',1.4)
 },s)
 for(let i=0;i<2;i++){
 let ps=Array.from({length:101},(_,j)=>[j*10,440+i*42+29*sin(j*.08+i*3)+3*sin(j*.39)])
 line([...ps,[1000,580],[0,580]],'#54837b',2,i?'#c6dbbb':'#a1c7bb')
 }
 for(let [x,y,h] of [[77,522,142],[135,515,92],[191,511,61],[787,522,80],[856,521,146],[925,524,108],[728,514,48]]) {
 line([[x,y],[x,y-h]],ink,4)
 for(let j=0;j<3;j++){let b=y-h+j*h*.22,r=h*(.13+j*.04)
 line([[x-r,b+h*.42],[x,b],[x+r,b+h*.42],[x,b+h*.37],[x-r,b+h*.42]],ink,2,j===0?'#75a990':'#438879')}
 }
 line([[0,522],[1000,522],[1000,580],[0,580]],ink,2,'#e4dfd2')
 for(let x=12;x<1000;x+=95)line([[x,559],[x+52,559]],paper,5)
 for(let x=18;x<990;x+=19)line([[x,593+sin(x)*6],[x+5,586]],'#618c70',1.5)
}
function valley(u,last){
 mountain()
 let x=last?320+300*u:300+220*(1-(1-Math.min(1,u*1.7))**2)
 let a=[293,145],b=[x-16,469],t=Math.min(1,u*1.65)
 oval(791,182,53,53,gold,2,'#ffda77')
 for(let j=0;j<14;j++)local(791,182,j*tau/14,()=>line([[64,0],[75,0]],gold,2.5))
 for(let [i,j] of [[107,226],[134,204],[672,278],[632,260]])line([[i-11,j-6],[i,j],[i+10,j-6]],ink,2.5)
 car(x,541)
 line([a,b],blue,3)
 dot(a.map((v,i)=>v+(b[i]-v)*t),blue,7)
 sat(277,108,blue,-.42,1.15)
 note('GPS-satellitt',501,82,ink,26,-.06);arrow([430,86],[391,95])
 local((a[0]+b[0])/2+80,211,0,()=>{note('radiosignal',21,0,blue,23,-.06);arrow([-40,1],[-72,16],blue)})
 if(last)note('Vi er her!',x,399,red,28,-.05)
}

const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),mul=(a,k)=>a.map(x=>x*k)
function intersect(a,b,r,s){
 let d=dist(a,b),v=mul(add(b,a,-1),1/d),x=(r*r-s*s+d*d)/(2*d)
 return [add(a,v,x),Math.sqrt(Math.max(0,r*r-x*x)),v]
}
function flat(n,u){
 const p=[500,449],centers=[[350,280],[650,280],[500,246],[455,355]]
 const error=n===5?ease(u*2):0, num=Math.min(4,n),entry=ease(u*4)
 let radii=centers.map((a,i)=>dist(a,p)+error*[26,23,-26,0][i])
 for(let i=0;i<num;i++){
 let a=centers[i],r=radii[i],c=colors[i],t=n===5&&i===3?1-ease(u*6):i===n-1?entry:1
 fade(t,()=>{
 g.beginPath();g.arc(...a,r,-1.57,tau*t-1.57);paint(c,3.6,c+'10')
 line([a,n===5?add(a,add(p,a,-1),r/dist(a,p)):p],c,2.6)
 sat(a[0],a[1]-35*(1-t),c,i===1?.37:-.35,.54)
 })
 }
 if(n===1){note('r = c × Δt',692,360,blue,32,-.06);note('lys­fart × reisetid',702,401,ink,23);car(500,489,.55)}
 if(n>=2)fade(n===2?entry:1,()=>{
 const hit=(i,j)=>{
 let [m,h,[x,y]]=intersect(centers[i],centers[j],radii[i],radii[j])
 return [add(m,[-y,x],h),add(m,[y,-x],h)].sort((a,b)=>dist(a,p)-dist(b,p))
 }
 let [q,other]=hit(0,1)
 if(n<=3){
 dot(other);note(n===2?'Også mulig':'For nær den grønne',785,29,ink,22)
 if(n===3)fade(entry,()=>{for(let d of [-1,1])line([[486,111+d*14],[514,111-d*14]],red,4)})
 }
 if(n===5){
 let triangle=[q,hit(1,2)[0],hit(0,2)[0]]
 line([...triangle,q],red,3,'#ffac5477');triangle.forEach(a=>dot(a,red,6))
 note('Feiltrekant',800,522,red,26);arrow([705,511],[558,456],red)
 }else{dot(q,ink,10);note(n===2?'Mulig posisjon':'Her er bilen',500,561,ink,25);arrow([500,532],[500,469])}
 })
}
const centers3=[[-150,-70,0],[150,-70,0],[0,156,0],[-155,115,36]]
function space(n,u){
 let angle=.58+.42*sin((n+u)*1.52),tilt=.5
 function project([x,y,z]){
 let depth=z*cos(angle)-x*sin(angle)
 return [500+.72*(x*cos(angle)+z*sin(angle)),321+.72*(y*cos(tilt)-depth*sin(tilt))]
 }
 let p=[0,0,-130],q=[0,0,130],error=n===5?33*sin(Math.PI*ease(u*1.35)):0
 let radii=centers3.map(a=>dist(a,p)+error),num=Math.min(n,4)
 const opacity=i=>i===n-1?ease(4*u):1
 for(let i=0;i<num;i++)fade(opacity(i),()=>{
 let [x,y]=project(centers3[i]),r=.72*radii[i],c=colors[i]
 let fill=g.createRadialGradient(x-r*.32,y-r*.42,0,x,y,r)
 for(let [s,b] of [[0,'09'],[.42,'31'],[.82,'57'],[.97,'71'],[1,'00']])fill.addColorStop(s,c+b)
 oval(x,y,r,r,c,0,fill)
 })
 for(let i=1;i<num;i++)for(let j=0;j<i;j++)fade(opacity(i)*(num===2?1:.73),()=>{
 let [m,r,[x,y,z]]=intersect(centers3[i],centers3[j],radii[i],radii[j])
 let h=Math.hypot(x,y),v=[-y/h,x/h,0],w=[-z*x/h,-z*y/h,h]
 let ring=Array.from({length:161},(_,k)=>project(add(add(m,v,r*cos(tau*k/160)),w,r*sin(tau*k/160))))
 let color=[[],['#8639a6'],['#006f9d','#946237'],['#72603b','#df531e','#657718']][i][j]
 line(ring,paper,5);line(ring,color,3.5)
 })
 for(let i=0;i<num;i++)fade(opacity(i),()=>{
 let a=project(centers3[i])
 if(n>=3)fade(n===3?ease(u*4):1,()=>line([a,project(add(centers3[i],add(p,centers3[i],-1),radii[i]/dist(p,centers3[i])))],colors[i],2.5))
 sat(...a,colors[i],i%2?.32:-.36,.45)
 })
 if(n===1)note('Én avstand i alle retninger',500,588,blue)
 if(n===2)note('Felles sirkel',500,601,'#8639a6')
 if(n>=3&&error<1)fade(n===3?ease(4*u):1,()=>{
 let [x,y]=project(p);dot([x,y],ink,10);arrow([x-137,y+94],[x-12,y+12]);note('Bilen',x-164,y+122)
 if(n===3){
 let [a,b]=project(q);dot([a,b])
 fade(ease((u-.4)*4),()=>{for(let d of [-1,1])line([[a-13,b+13*d],[a+13,b-13*d]],red,4)
 note('Ute i rommet',a+152,b-49,red,22);arrow([a+75,b-44],[a+20,b-12],red)})
 }
 })
 if(n===5)note('c × 1 µs ≈ 300 m',500,615,blue,27)
}
function orbit(n,u){
 let t=(n-11+u),a=-2.55+t*1.02
 let offset=n===12?45*(1-ease(u*2)):45*ease((u-.55)*3)
 let track=r=>[500+r*cos(a),386+r*sin(a)]
 g.beginPath();g.arc(500,386,291,-3.54,.40);paint(blue,2)
 oval(500,386,153,153,ink,3,'#bddfeb')
 for(let w of [52,105])oval(500,386,w,153,'#75acc3',1.4)
 for(let y of [-75,0,75])oval(500,386+y,Math.sqrt(153**2-y*y),19,'#75acc3',1.5)
 line([[375,303],[415,279],[455,302],[445,330],[482,355],[449,378],[430,455],[395,397],[408,352],[369,347],[375,303]],green,2,'#92c7a5')
 line([[547,282],[600,315],[636,356],[562,381],[559,439],[527,413],[502,348],[547,282]],green,2,'#92c7a5')
 let s=track(291+offset)
 for(let b of [-1.98,-1.21]){
 let p=[500+155*cos(b),386+155*sin(b)]
 if(Math.abs(a-b)<1.02){line([s,p],n===11?blue:green,2.5);dot(add(s,add(p,s,-1),n===11?u:1-u),green,6)}
 local(...p,b+Math.PI/2,()=>{line([[0,0],[0,-24]],ink,4);g.beginPath();g.arc(0,-29,19,0,Math.PI);paint(ink,3,paper);line([[0,-10],[0,-34]],ink,2)})
 }
 if(offset>1){dot(track(291),red);line([track(291),s],red,3)}
 sat(...s,blue,a+Math.PI/2,.74)
 note(n===11?'20 200 km':'Nye banedata',n===11?758:212,210,blue)
 note(n===11?'Måling fra bakken':'Oppdatert bane',500,607)
}
function speed(n,u){
 let x=n===13?246+500*Math.min(1,u*3):n===14?170+660*u:830
 line([[50,490],[947,490]],ink,3)
 for(let j=60;j<950;j+=66)line([[j,506],[j+30,506]],ink,2)
 if(n===13){
 fade(.3,()=>car(246,488,.78))
 line([[246,372],[246,322],[x,322],[x,372]],blue,3)
 note(Math.round((x-246)/5)+' m',500,300,blue,32)
 note((Math.min(5,u*15)).toFixed(1).replace('.',',')+' s',500,233)
 fade(ease((u-.34)*5),()=>note('100 m / 5 s = 20 m/s = 72 km/t',500,137,ink,33))
 }else if(n===14){
 let a=[500,99],b=[x-13,430],d=dist(a,b)
 local(...a,Math.atan2(331,b[0]-500),()=>{
 line([[0,0],[d,0]],blue,1.5)
 line(Array.from({length:321},(_,j)=>[d*j/320,15*sin(tau*(d*j/320/44-u*12))]),blue,3)
 })
 sat(...a,blue,0,.72)
 // Sample the wave at the moving antenna. The changing path length shifts its phase.
 const phase=t=>tau*(Math.hypot(157+660*t-500,331)/44-t*12)
 const cx=u<.5?790:210
 note('Mottatt signal',cx,206,ink,22)
 line(Array.from({length:201},(_,j)=>[cx-128+j*1.28,262+21*sin(phase(u+(j-200)/600))]),blue,3)
 note(x-13<500?'Mot · høyere f':'Bort · lavere f',cx,333,blue,23)
 note('Δf ≈ −f₀ × (Δr / Δt) / c',500,578,ink,29)
 }else{
 let b=[817,431]
 ;[[130,209],[345,94],[662,100],[888,205]].forEach((a,i)=>fade(ease(u*6-i*.6),()=>{
 let v=mul(add(a,b,-1),1/dist(a,b)),q=add(b,v,150*v[0])
 line([a,b],colors[i],2);sat(...a,colors[i],-.25,.55)
 line([[967,431],q],colors[i],1.5);arrow(b,q,colors[i],4)
 }))
 arrow(b,[967,431],ink,4);note('v',948,406);note('v langs siktlinjen = v × cos θ',500,583)
 }
 car(x,488,.78)
}

function city(n,u){
 const jam=n===17,x=jam?672:162+510*ease(u*1.32),a=[125,83],b=[x,482]
 line([[41,535],[966,535]],ink,3)
 function tower(x,y,w){
 line([[x,530],[x,y],[x+w,y],[x+w,530]],ink,3,'#c6dfea')
 for(let j=x+7;j<x+w;j+=22)line([[j,526],[j,y]],'#6596af',1.5)
 for(let j=y+24;j<526;j+=38)line([[x,j],[x+w,j]],ink,1.3)
 }
 tower(353,238,109);tower(886,124,92)
 const blocked=x>353,noise=jam?ease(u*2):0
 fade(1-noise,()=>{
 if(!blocked)line([a,b],blue,3)
 else{
 let h=83+399*228/(x-125),q=[886,83+399*761/(1772-x-125)]
 line([a,[353,h]],'#798590',2)
 line([[344,h-10],[362,h+10]],red,4);line([[344,h+10],[362,h-10]],red,4)
 line([a,q,b],gold,4);dot(q,gold)
 note('Ekko',786,q[1]-48,'#a66600')
 let k=ease((x-353)/250)
 fade(.48*k,()=>car(x+15+143*k,534,.72))
 if(k>.7){arrow([x+25,565],[x+142*k,565],red);note('Falsk posisjon',x+92,606,red,22)}
 }
 })
 sat(...a,blue,-.45,.79)
 car(x+15,534,.72)
 if(jam){
 for(let i=0;i<8;i++)fade(noise*.52,()=>line(Array.from({length:121},(_,j)=>[483+j*3.2,192+i*26+23*sin(j*32.45+i+u*79)+11*cos(j*15+u*15)]),red,2))
 fade(noise,()=>note('Ingen GPS-posisjon',669,116,red))
 }
}
const slider=$('input'),picker=$('select'),duration=16,total=chapters.length*duration
let time=0,running=true,previous=-1,stamp=performance.now()
function icon(id,path){$('#'+id).innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'}
icon('back','M5 5h3v14H5z M19 5L9 12l10 7z')
icon('next','M16 5h3v14h-3z M5 5l10 7-10 7z')
icon('full','M3 3h7v2H5v5H3z M21 3h-7v2h5v5h2z M3 21h7v-2H5v-5H3z M21 21h-7v-2h5v-5h2z')
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
slider.max=total
$('time:last-of-type').textContent=clock(total)
chapters.forEach(([,title],i)=>picker.add(new Option((i+1)+' · '+title,i)))
function draw(){
 const n=Math.min(chapters.length-1,Math.floor(time/duration)),u=time/duration-n
 if(n!==previous){
 previous=n;picker.value=n
 $('small').textContent=String(n+1).padStart(2,'0')+' / '+chapters.length+'   ·   '+chapters[n][0]
 $('h2').textContent=chapters[n][1];$('p').textContent=chapters[n][2]
 }
 let alpha=running?(n?ease(u*14):1)*(n===18?1:ease((1-u)*14)):1
 $('article').style.opacity=alpha
 $('article').style.transform='translateX('+(1-alpha)*24+'px)'
 $('time').textContent=clock(time);slider.value=time
 let width=canvas.width,height=canvas.height,k=Math.min(width/1000,height/640)
 g.resetTransform();g.clearRect(0,0,width,height);g.setTransform(k,0,0,k,width/2-500*k,height/2-320*k)
 g.lineCap=g.lineJoin='round'
 let starts=[1,6,11,13,14,15,16,18]
 fade(running?(starts.includes(n)?ease(u*12):1)*(starts.includes(n+1)?ease((1-u)*12):1):1,()=>{
 if(n===0||n===18)valley(u,n===18)
 else if(n<=5)local(60,64,0,()=>flat(n,u),.88)
 else if(n<=10)space(n-5,u)
 else if(n<=12)local(60,70,0,()=>orbit(n,u),.88)
 else if(n<=15)speed(n,u)
 else city(n,u)
 })
}
function seek(t){time=Math.max(0,Math.min(total,t));if(time===total)play(false);draw()}
function play(on){
 running=on
 if(on&&time===total)seek(0)
 icon('play',on?'M5 4h5v16H5z M14 4h5v16h-5z':'M6 3l15 9-15 9z')
 $('#play').ariaLabel=on?'Pause':'Spill av';draw()
}
function frame(now){
 if(running&&!document.hidden)seek(time+(now-stamp)/1000)
 stamp=now;requestAnimationFrame(frame)
}
function jump(n){seek(Math.max(0,Math.min(n,18))*duration+1.35)}
$('#back').onclick=()=>jump(previous-1)
$('#next').onclick=()=>jump(previous+1)
$('#play').onclick=()=>play(!running)
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#full').hidden=!document.fullscreenEnabled
slider.oninput=()=>seek(+slider.value)
picker.onchange=()=>jump(+picker.value)
document.onkeydown=e=>{
 if(e.target.matches('select,button,input'))return
 if(e.code==='Space'){e.preventDefault();play(!running)}
 if(e.key==='ArrowRight')seek(time+5)
 if(e.key==='ArrowLeft')seek(time-5)
}
document.onvisibilitychange=()=>stamp=performance.now()
new ResizeObserver(()=>{
 canvas.width=canvas.clientWidth*devicePixelRatio;canvas.height=canvas.clientHeight*devicePixelRatio;draw()
}).observe(canvas)
play(true);requestAnimationFrame(frame)
