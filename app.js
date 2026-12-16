const $=s=>document.querySelector(s), fmt=(v,n=4)=>v.toLocaleString('de-DE',{maximumFractionDigits:n})
const tasks=[
 [14,9,'Auflösung','Feiner einstellen oder schneller wiederholen?','Finde bei 1 MHz eine Einstellung für mindestens 2 kHz und höchstens 0,5 Prozentpunkte pro Schritt.',{m:256}],
 [14,10,'Timerkanäle','Zwei Kanäle, ein Timer','Stelle A auf 20 % und B auf 70 %. Kann nur Kanal B mit 1 kHz laufen, während A bei 500 Hz bleibt?',{f:500,a:20,b:70}],
 [14,11,'Heizleistung','Wie viel Leistung bekommt die Heizung?','Ein idealer Schalter legt 12 V oder 0 V an 24 Ω. Vergleiche den Mittelwert der Leistung mit dem Ergebnis aus der mittleren Spannung.',{f:500,g:40}],
 [13,9,'Signalbild','Zwei Perioden zeichnen','Zeichne zuerst 250 Hz bei 75 % Tastgrad. Prüfe anschließend die Impulsdauer und markiere eine ganze Periode.',{f:250,g:75}],
 [13,10,'Tiefpass (TP)','RC-Tiefpass · Wie wird aus PWM eine Gleichspannung?','Vergleiche bei 60 % Tastgrad die Spannung am PWM-Pin mit der Spannung hinter dem RC-Tiefpass.',{f:1000,g:60,r:10}],
 [13,11,'Vergleich','Was verändert den Mittelwert?','Vergleiche A, B und C auf derselben Zeitachse. Probiere danach 0 % und 100 % aus.',{f:500,g:25}],
 [13,12,'Zeitraster','Zehn Schritte für eine Periode','Markiere die ersten 30 % als EIN. Versuche anschließend, genau 35 % einzustellen.',{k:0}],...lessons
]
let id,i,s,art,W,L=10,D,span
const mint='#58e2ca',gold='#ffbc63',gray='#bad0e6'
function start(){
 i=tasks.findIndex(t=>location.hash==='#'+t[0]+'-'+t[1])
 cancelAnimationFrame(animation)
 if(i<0)i=7
 id=tasks[i].slice(0,2).join('-')
 const [sheet,num,,title,lead,defaults]=tasks[i]
 s={...defaults}
 document.querySelectorAll('.tools [data-go]').forEach(btn=>btn.classList.toggle('active',Number(btn.dataset.go)===(num===0?7:i===4?4:sheet===13?8:16)))
 const list=tasks.map((t,j)=>[...t.slice(0,3),j]).filter(t=>t[0]===sheet&&t[1]>0).sort((a,b)=>a[1]-b[1])
 $('nav').innerHTML=list.map(([a,b,c,j])=>'<button data-go="'+j+'" class="'+(i===j?'active':'')+'">'+(b?b+' · ':'')+c+'</button>').join('')
 $('#kicker').textContent=num?'SW '+sheet+'   /   Seite '+Math.ceil(num/2)+'   /   Aufgabe '+num:'SW 13   /   Einstieg in die PWM'
 $('#next').textContent=id==='13-12'?'Weiter zu SW 14 →':id==='14-11'?'Zum Einstieg ↻':'Nächste Aufgabe →'
 $('#prev').disabled=num===0
 phase=0
 paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 $('h1').textContent=title
 $('#lead').textContent=lead
 $('details').open=false

 let html=''
 function range(key,label,min,max,step,unit){
 html+='<label for="'+key+'">'+label+'<output id="out'+key+'" data-unit="'+unit+'"></output></label><input id="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[key]+'">'
 }
 function choices(a){html+='<div class="choices">'+a.map(([name,params])=>"<button data-set='"+JSON.stringify(params)+"'>"+name+"</button>").join('')+'</div>'}
 if(i===0){html+='<label>Schritte pro Periode · M</label>';choices([128,256,512,1024].map(m=>[m,{m}]));html+='<label>Timertakt <output>1 MHz</output></label>Ein Schritt dauert 1 µs. Beide Signale haben 50 % Tastgrad.'}
 if(i===5)choices([['A',{f:500,g:25}],['B',{f:1000,g:25}],['C',{f:500,g:50}]])
 if(i===4)html+='<svg viewBox="0 0 280 112" role="img" aria-label="RC-Tiefpass mit Widerstand zwischen A und B und Kondensator von B nach Masse"><g fill="none" stroke="#284461" stroke-width="2.4"><path d="M16 43H78m60 0H264M194 43V69m-19 0h38m-38 7h38m-19 0v19m-14 0h28m-23 6h18m-13 6h8"/><rect x="78" y="34" width="60" height="18"/></g><circle cx="194" cy="43" r="4" fill="#284461"/><circle cx="16" cy="43" r="6" fill="#008777"/><circle cx="264" cy="43" r="6" fill="#bb6200"/><g font-size="15" font-weight="600"><text x="7" y="21" fill="#007668">A · PWM</text><text x="103" y="21">R</text><text x="274" y="21" text-anchor="end" fill="#a05200">B · Ausgang</text><text x="221" y="78">C</text><text id="ratio" x="7" y="85" fill="#175dc1"></text></g></svg>'
 if('f'in s)range('f',i===1?'Gemeinsame Frequenz':'Frequenz',100,1500,50,' Hz')
 if(i===1){range('a','Kanal A',0,100,1,' %');range('b','Kanal B',0,100,1,' %')}
 if('g'in s&&!['13-5','13-6'].includes(id))range('g','Tastgrad',0,100,1,' %')
 if(i===4){range('r','τ = R · C',0.5,20,0.5,' ms');choices([['35 %',{g:35}],['60 %',{g:60}]])}
 if(i===6){html+='<label>Letzter EIN-Schritt</label><div class="raster">'+Array.from({length:10},(_,k)=>'<button data-k="'+(k+1)+'">'+(k+1)+'</button>').join('')+'</div>';choices([['Alle AUS',{k:0}]])}
 if(i>=7){
 const extra=controls(id,range,choices)
 html+=extra
 if(id==='13-0')html+='<button id="pause">'+(paused?'Zeitlupe starten':'Zeitlupe anhalten')+'</button>'
 }
 $('#inputs').innerHTML=html+'<div class="hint"></div>'
 render()
}
function line(x,y,u,v,c,width=1,dash=''){
 art+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'
}
function label(x,y,t,c=gray,anchor='start'){
 art+='<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+anchor+'">'+t+'</text>'
}
const X=t=>L+D*t/span
function grid(t,n,unit){
 span=t;art=''
 for(let j=0;j<=n;j++){
 let x=X(j*t/n)
 line(x,34,x,238,'#324962')
 label(x,260,fmt(j*t/n,3),gray,j===0?'start':j===n?'end':'middle')
 }
 label(W/2,285,'Zeit in '+unit,gray,'middle')
}
function wave(y,name,T,g,color,h=65,mean=false){
 label(L,y-12,name,color)
 line(L,y,X(span),y,'#496079')
 line(L,y+h,X(span),y+h,'#496079')
 let d=''
 for(let j=0;j*T<span-1e-8;j++){
 let x=X(j*T),end=X(Math.min(span,(j+g)*T)),right=X(Math.min(span,(j+1)*T))
 art+='<rect x="'+x+'" y="'+y+'" width="'+(end-x)+'" height="'+h+'" fill="'+color+'" opacity=".10"/>'
 d+=(j?'L':'M')+x+' '+y+' H'+end+(j+g<=span/T?' V'+(y+h)+' H'+right:'')
 }
 if(g===0||g===1)d='M'+L+' '+(y+h*(1-g))+' H'+X(span)
 art+='<path d="'+d+'" stroke="'+color+'" fill="none" stroke-width="3" stroke-linejoin="round"/>'
 if(mean)line(L,y+h*(1-g),X(span),y+h*(1-g),gold,2,'6 5')
}
function render(){
 W=Math.max(300,$('#plot').clientWidth);D=W-2*L
 document.querySelectorAll('input').forEach(el=>{el.value=s[el.id];const out=$('#out'+el.id);out.textContent=fmt(+el.value)+out.dataset.unit})
 document.querySelectorAll('[data-set]').forEach(el=>el.classList.toggle('active',Object.entries(JSON.parse(el.dataset.set)).every(([k,v])=>s[k]===v)))
 document.querySelectorAll('[data-k]').forEach(el=>el.classList.toggle('active',+el.dataset.k<=s.k))
 const {m,a,b,r,k}=s,f=s.f||1000,T=1000/f,g=i===6?k/10:s.g/100
 const ms=x=>fmt(x)+' ms',pct=x=>fmt(x)+' %',volt=x=>fmt(x)+' V',watts=x=>fmt(x)+' W'
 function show(title,scale,values,hint,answer){
 $('#scope').textContent=title;$('#scale').textContent=scale
 $('#plot').innerHTML='<svg role="img" aria-label="'+title+' – '+hint+'" viewBox="0 0 '+W+' 294" font-size="'+(W<470?12:15)+'">'+art+'</svg>'
 $('#values').innerHTML=values.map(([key,v])=>'<div><span>'+key+'</span><b>'+v+'</b></div>').join('')
 $('.hint').textContent=hint;$('#answer').innerHTML=answer
 }
 if(i>=7)return lessonView(id,show)
 if(i===0){
 grid(1024,W<490?4:8,'µs')
 wave(46,'Auswahl · '+m+' Schritte',m,.5,mint)
 wave(173,'Vergleich · '+(m===1024?256:1024)+' Schritte',m===1024?256:1024,.5,gold)
 const hz=1e6/m,p=100/m
 show('PWM im Vergleich','Fester Ausschnitt',[['Periodendauer',m+' µs'],['PWM-Frequenz',fmt(hz)+' Hz'],['Schrittweite',fmt(p,6)+' Pp.']],(hz>=2000?'✓ Frequenz erreicht. ':'Frequenz zu niedrig. ')+(p<=.5?'✓ Raster fein genug.':'Raster zu grob.'),'T = M · 1 µs = '+m+' µs<br>f = 1 MHz / '+m+' = '+fmt(hz)+' Hz<br>Schrittweite = 100 / '+m+' = '+fmt(p,6)+' Prozentpunkte (Pp.). Bei vierfacher Schrittzahl dauert die Periode viermal so lange. Die Frequenz sinkt auf ein Viertel.')
 }else if(i===1){
 grid(4,8,'ms')
 wave(46,'A · '+f+' Hz · '+pct(a),T,a/100,mint)
 wave(173,'B · '+f+' Hz · '+pct(b),T,b/100,gold)
 show('Ein Timer · zwei Ausgänge','0 – 4 ms',[['Gemeinsames T',ms(T)],['Impuls A',ms(T*a/100)],['Impuls B',ms(T*b/100)]],'Ändere nur einen Tastgrad. Beobachte die fallenden Flanken und den Beginn jeder Periode.','Beide Kanäle beginnen mit derselben Zählperiode T = 1 / f. Die Vergleichswerte bestimmen die Impulsdauer tᵢ = g · T. Für 500 Hz und 1 kHz gleichzeitig braucht man hier getrennte Timer oder eine andere Signalerzeugung.')
 }else if(i===2){
 grid(2*T,4,'ms')
 wave(46,'Spannung · 0 / 12 V',T,g,mint)
 wave(173,'Leistung · 0 / 6 W',T,g,gold)
 line(L,238-65*g,X(span),238-65*g,'white',2,'6 5')
 show('Widerstand · 24 Ω','– – Mittelwert P',[['T',ms(T)],['Impuls / Pause',fmt(g*T)+' / '+fmt(T*(1-g))+' ms'],['Mittelwert U',volt(12*g)],['Mittelwert P',watts(6*g)]],'Mit dem Quadrat der mittleren Spannung erhältst du '+watts(6*g*g)+'. Vergleiche das mit der mittleren Leistung.','T = 1 / f, tᵢ = g · T, tₚ = T − tᵢ. Der Tastgrad g beträgt '+fmt(g)+'.<br>U̅ = g · 12 V = '+volt(g*12)+'<br>Pₘₐₓ = (12 V)² / 24 Ω = 6 W. In der Pause sind es 0 W.<br>P̅ = g · 6 W = '+watts(6*g)+'. Wer zuerst die Spannung mittelt und dann quadriert, rechnet mit g² statt g. Nur bei 0 % und 100 % stimmen beide Ergebnisse überein.')
 }else if(i===4){
 grid(4*T,4,'ms')
 wave(46,'A · PWM-Pin · 0 / 5 V',T,g,mint)
 label(L,161,'B · Nach dem TP · 0 bis 5 V',gold)
 const tau=r/T
 $('#ratio').textContent='τ = '+fmt(tau,3)+' · T'
 const high=5*(1-Math.exp(-g/tau))/(1-Math.exp(-1/tau)),low=high*Math.exp(-(1-g)/tau)
 let path=''
 for(let j=0;j<=800;j++){
 const t=j/200,u=t%1,v=u<g?5-(5-low)*Math.exp(-u/tau):high*Math.exp(-(u-g)/tau)
 path+=(j?'L':'M')+X(t*T)+' '+(238-v*13)
 }
 for(let y of [173,238])line(L,y,X(span),y,'#496079')
 line(L,238-g*65,X(span),238-g*65,'white',2,'5 5')
 art+='<path stroke="'+gold+'" stroke-width="3" fill="none" d="'+path+'"/>'
 show('RC-Tiefpass','T = '+ms(T)+' · eingeschwungen',[['Mittelwert',volt(g*5)],['Minimum RC',volt(low)],['Maximum RC',volt(high)],['Restwelligkeit',fmt((high-low)*1000,1)+' mV']],'Verkleinere τ oder senke die Frequenz. Wie verändert sich die Welligkeit um den gestrichelten Mittelwert?','U̅ = g · 5 V = '+volt(g*5)+'. Bei 60 % schaltet der Pin zwischen 0 V und 5 V. Die 3 V sind der zeitliche Mittelwert. Der Kondensator lädt und entlädt sich. Ein größeres RC glättet stärker und reagiert langsamer. Die Restwelligkeit ist die Differenz zwischen Maximum und Minimum am Punkt B. Das Modell nimmt einen unbelasteten Ausgang an.')
 }else{
 grid(i===5?4:2*T,i===6? (W<480?4:10):(W<480&&i===3?4:8),'ms')
 if(i===6)for(let j=1;j<20;j++)line(X(j/10),36,X(j/10),238,'#51677e')
 wave(46,'0 / 5 V · '+pct(g*100),T,g,mint,192,i===5)
 if(i===3){
 for(const [t,y,name] of [[T,203,'T'],[T*g,84,'tᵢ']]){
 if(t>0&&g>0&&g<1){line(L,y,X(t),y,gold,2);for(let x of [L,X(t)])line(x,y-6,x,y+6,gold,2);if(X(t)-L>24)label(X(t/2),y-9,name,gold,'middle')}
 }}
 show(i===6?'10 Schritte je Periode':'PWM-Signal',i===5?'– – Mittelwert':f+' Hz',[['Periode T',ms(T)],['Impuls tᵢ',ms(g*T)],['Pause tₚ',ms((1-g)*T)],['Mittelwert',volt(5*g)]],i===6?'Ein Schritt dauert 0,1 ms. '+k+' von 10 Schritten sind EIN.':g===0||g===1?'Konstanter Pegel. Ohne Flanken ist die eingestellte Frequenz am Pin nicht ablesbar.':i===5?'Vergleiche die Höhe der gestrichelten Linie bei A, B und C.':'Jede Periode beginnt mit HIGH. Die zweite beginnt bei '+ms(T)+'.',i===6?'T = 10 · 0,1 ms = 1 ms, also f = 1 kHz. Jeder Schritt entspricht 10 Prozentpunkten. 35 % erfordern 3,5 Schritte. Das geht mit ganzen Schritten in diesem Raster nicht.':'T = 1 / '+f+' Hz ≈ '+ms(T)+'<br>tᵢ = '+fmt(g)+' · T ≈ '+ms(g*T)+'<br>tₚ = T − tᵢ ≈ '+ms((1-g)*T)+'<br>U̅ = '+fmt(g)+' · 5 V = '+volt(5*g)+'. Bei gleichem HIGH-Pegel entscheidet allein der Tastgrad über den Mittelwert.')
 }
}
function go(j){scrollTo(0,0);location.hash=tasks[j].slice(0,2).join('-')}
function move(dir){
 const [sheet,num]=tasks[i]
 const j=tasks.findIndex(t=>t[0]===sheet&&t[1]===num+dir)
 go(j>=0?j:dir===-1?6:sheet===13?16:7)
}
$('#next').onclick=()=>move(1)
$('#prev').onclick=()=>move(-1)
$('#reveal').onclick=()=>{
 const hidden=document.body.classList.toggle('predict')
 $('#reveal').textContent=hidden?'Ergebnisse zeigen':'Ergebnisse ausblenden'
 $('details').open=false
 render()
}
$('#reset').onclick=start
$('#share').onclick=()=>$('dialog').showModal()
document.onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const d=btn.dataset
 if(btn.id==='pause'){paused=!paused;btn.textContent=paused?'Zeitlupe starten':'Zeitlupe anhalten';animateLED()}
 if(d.bit){s.bits^=1<<Number(d.bit);render()}
 if(d.go)go(+d.go)
 if(d.set||d.k){
 const change=d.set?JSON.parse(d.set):{k:+d.k}
 if(id==='14-6'&&change.bits)s.plus=0
 Object.assign(s,change);render()
 }
}
$('#inputs').oninput=e=>{const el=e.target
 if(el.matches('input'))s[el.id]=+el.value
 if(el.dataset.correct!==undefined){
 const ok=el.value===el.dataset.correct
 el.nextElementSibling.textContent=el.value===''?'':ok?'✓ Richtig':'Noch einmal prüfen'
 return
 }
 render()}
window.onhashchange=start
window.onresize=render
start()
