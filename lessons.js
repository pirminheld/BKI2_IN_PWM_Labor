const lessons=[
[13,0,'Einstieg','Wie dimmt man eine LED mit nur zwei Pegeln?','Verändere die Einschaltzeit. Vergleiche den Helligkeitseindruck mit der LED in Zeitlupe.',{g:25}],
[13,1,'Zeitraster','Alle 2 ms ein Ereignis','Timer0 zählt mit 8 Bit bei 8 MHz CPU-Takt. Wähle den Vorteiler und prüfe, ob das Zeitraster passt.',{n:64}],
[13,2,'Reload & CTC','Wer beginnt die nächste Zählrunde?','Ordne die vier Karten zu. Vergleiche die Zählerstände bei Normalbetrieb mit Nachladen und bei CTC.',{mode:0}],
[13,3,'Register','Timer0 für 2 ms einstellen','Konfiguriere CTC mit N = 64. Aktiviere den Vergleichsinterrupt und die globale Freigabe. Die ISR soll den Pin umschalten.',{bits:0,ocr:249,local:0,global:0}],
[13,4,'Timerquiz','Was passiert bei einem Vergleich?','Beurteile die Aussagen. Verändere OCR0 und die globale Interruptfreigabe. Der Timer läuft mit 125 kHz.',{ocr:250,global:1}],
[13,5,'Impulse','Eine Periode ablesen','Vergleiche die drei Signale bei 250 Hz. Markiere für Signal B eine Periode mit dem Zeitfenster.',{g:50,cursor:0}],
[13,6,'LED','Welche LED wirkt am hellsten?','Ordne A, B und C nach steigender Helligkeit. Alle LEDs haben denselben Einschaltstrom.',{g:25}],
[13,7,'Messbild','Vom Signal zu den Zeiten','Setze die beiden Messlinien auf die Flanken. Miss erst den HIGH-Abschnitt und dann eine ganze Periode.',{x:0,y:1}],
[13,8,'Rechnen','Fehlende Größen bestimmen','Wähle eine Tabellenzeile. Berechne die fehlenden Werte und prüfe sie am Signal.',{row:0}],
[14,1,'Software','Die CPU schaltet die LED','Stelle 60 % bei T = 2 ms ein. Wie lange muss die CPU nach HIGH und nach LOW warten?',{g:25}],
[14,2,'CPU-Last','Was kostet zusätzliche Rechenzeit?','Nach der LOW-Wartezeit kommt eine weitere Aufgabe hinzu. Stelle 0,5 ms Zusatzarbeit ein und vergleiche die Flanken.',{work:0}],
[14,3,'Verfahren','Wer schaltet den Ausgang?','Vergleiche Warteschleife, Timer-ISR und Hardware-PWM. Ordne dann die vier Aussagen zu.',{method:2,h:3}],
[14,4,'Interrupts','Dimmen trotz anderer CPU-Aufgaben','Die CPU liest Taster und verarbeitet Messwerte. Sperre die Interrupts vor dem Start und vergleiche die Ausgänge.',{global:1}],
[14,5,'Bitraster','Wie groß ist ein einziger Schritt?','Vergleiche 3, 4, 8 und 10 Bit. Beide Spuren unterscheiden sich um genau einen HIGH-Schritt.',{bits:3}],
[14,6,'Rundung','Wie nah kommst du an 30 %?','Vergleiche die zwei benachbarten HIGH-Schrittzahlen bei 16 und 256 Schritten.',{bits:4,plus:0}],
[14,7,'Zwei Kanäle','Zwei Tastgrade in einer Periode','Zeichne A mit 25 % und B mit 75 % bei T = 4 ms. Verändere dann einen Kanal und beobachte den anderen.',{a:25,b:75}],
[14,8,'RGB','Drei Farben unabhängig dimmen','Verteile Rot, Grün und Blau auf die freien Ausgänge des ATmega32A. Jeder Kanal kann nur einen Tastgrad liefern.',{red:100,green:40,blue:0}]
]
const quizzes={
 '13-2':[['Normal','CTC'],['TCNT0 nach Überlauf auf 6 setzen',0],['Hardware beginnt nach dem Vergleich bei 0',1],['OCIE0 freigeben',1],['TOIE0 freigeben',0]],
 '13-4':[['Richtig','Falsch'],['OCR0 = 250 ergibt 250 Takte.',1],['I = 0 stoppt den Timer.',1],['2 ms Abstand ergeben 500 Ereignisse pro Sekunde.',0]],
 '13-6':[['A → B → C','C → B → A','B → A → C'],['Von dunkel nach hell',0]],
 '14-3':[['W','I','H'],['Hauptprogramm wartet.',0],['ISR schreibt auf den Port.',1],['Timer schaltet ohne ISR.',2],['ISR-Verzögerung verschiebt Flanken.',1]],
 '14-4':[['Warteschleife','Timer-ISR','Hardware'],['Welches Verfahren hält die CPU frei und läuft bei I = 0 weiter?',2]]
}
function controls(id,range,choices){
 let out=''
 const button=(name,attr)=>'<button '+attr+'>'+name+'</button>'
 const samples=()=>choices([['A · 25 %',{g:25}],['B · 50 %',{g:50}],['C · 75 %',{g:75}]])
 if(id==='13-0')choices([0,25,50,75,100].map(g=>[g+' %',{g}]))
 if(id==='13-1')choices([1,8,64,256,1024].map(n=>['÷ '+n,{n}]))
 if(id==='13-2')choices([['Normal + Reload',{mode:0}],['CTC',{mode:1}]])
 if(id==='13-3'){
 out='<b>TCCR0 · Bit 7 bis 0</b><div class="bits">'+['FOC0','WGM00','COM01','COM00','WGM01','CS02','CS01','CS00'].map((name,j)=>button(name+' <b>0</b>','data-bit="'+(7-j)+'"')).join('')+'</div>'
 choices([['OCIE0 = 0',{local:0}],['OCIE0 = 1',{local:1}]])
 }
 if(['13-3','13-4'].includes(id))range('ocr','OCR0',0,255,1,'')
 if('global'in s)choices([['I = 0',{global:0}],['I = 1',{global:1}]])
 if(['13-5','13-6'].includes(id))samples()
 if(id==='13-5')range('cursor','Fensterbeginn',0,4,.5,' ms')
 if(id==='13-7'){range('x','Messlinie A',0,12,1,' ms');range('y','Messlinie B',0,12,1,' ms')}
 if(id==='13-8')choices(['500 Hz · 25 %','10 ms · 3 ms EIN','1 kHz · 80 %'].map((n,row)=>[n,{row}]))
 if(id==='14-1')choices([['Beispiel · 25 %',{g:25}],['Auftrag · 60 %',{g:60}]])
 if(id==='14-2')range('work','Zusatzarbeit',0,2,.1,' ms')
 if(id==='14-3'){choices(['W · Warten','I · ISR','H · Hardware'].map((n,method)=>[n,{method}]));range('h','HIGH-Schritte',0,8,1,'')}
 if(id==='14-5'||id==='14-6')choices((id==='14-5'?[3,4,8,10]:[4,8]).map(bits=>[bits+' Bit',{bits}]))
 if(id==='14-6')choices([['Abrunden',{plus:0}],['Aufrunden',{plus:1}]])
 if(id==='14-7'){range('a','OC1A',0,100,1,' %');range('b','OC1B',0,100,1,' %')}
 if(id==='14-8'){
 out='<div id="ports">'+['Rot','Grün','Blau'].map((name,j)=>'<label>'+name+'<select aria-label="Kanal '+name+'"><option value="">Ausgang wählen</option><option>OC0</option><option>OC1A</option><option>OC1B</option><option>OC2</option></select></label>').join('')+'</div>'
 ;['red','green','blue'].forEach((key,j)=>range(key,['Rot','Grün','Blau'][j],0,100,1,' %'))
 }
 const q=quizzes[id]
 if(q)out+='<div class="quiz">'+q.slice(1).map(([name,correct])=>'<label>'+name+'<select data-correct="'+correct+'"><option value="">?</option>'+q[0].map((n,j)=>'<option value="'+j+'">'+n+'</option>').join('')+'</select><small></small></label>').join('')+'</div>'
 return out
}
function lessonView(id,show){
 const {g,ocr,bits,global,h}=s
 const pc=v=>fmt(v)+' %',ms=v=>fmt(v)+' ms',hz=v=>fmt(v)+' Hz'
 function pair(t,top,bottom){
 grid(t, W<480?4:8,'ms')
 wave(46,...top,mint);wave(173,...bottom,gold)
 }
 function lamp(x,y,color,strength,name){
 art+='<circle cx="'+x+'" cy="'+y+'" r="36" fill="'+color+'" opacity="'+strength*.17+'"/><circle cx="'+x+'" cy="'+y+'" r="26" fill="#263951" stroke="#688097"/><circle cx="'+x+'" cy="'+y+'" r="25" fill="'+color+'" opacity="'+strength+'"/>'
 label(x,y+55,name,gray,'middle')
 }
 if(id==='13-0'||id==='13-6'){
 grid(8,8,'ms')
 wave(165,'PWM · 0 / 5 V',4,g/100,mint,73)
 if(id==='13-0'){
 lamp(W*.25,60,gold,Math.sqrt(g/100),'Eindruck')
 art+='<g id="slow">'
 lamp(W*.75,60,gold,g?1:0,'Zeitlupe')
 art+='</g><line id="scan" y1="140" y2="240" stroke="white" stroke-width="2"/>'
 }else [25,50,75].forEach((v,j)=>lamp(W*(j+.5)/3,60,gold,Math.sqrt(v/100),'ABC'[j]+' · '+v+' %'))
 show('LED im Vergleich','250 Hz · Modell',[['EIN',ms(g*.04)],['AUS',ms(4-g*.04)],['Mittelwert',fmt(g*.05)+' V']],id==='13-0'?'Ziehe den Regler bis 0 % und 100 %. Was geschieht dazwischen?':'Wähle A, B oder C, um das zugehörige Signal zu sehen.','Bei gleicher Stromstärke während der EIN-Zeit steigt der mittlere Lichtstrom mit dem Tastgrad. Der Helligkeitseindruck ist schematisch. Frequenz und HIGH-Pegel bleiben bei A, B und C gleich. A leuchtet am schwächsten, C am stärksten.')
 if(id==='13-0')animateLED()
 return
 }
 if(id==='13-1'||id==='13-2'){
 const tick=(s.n||64)/8,k=2000/tick,ok=Number.isInteger(k)&&k<=256
 art=''
 ;['Normal + Reload','CTC'].forEach((name,j)=>{
 const y=45+j*132
 if(id==='13-2'&&j===s.mode)art+='<rect x="0" y="'+(y-33)+'" width="'+W+'" height="130" rx="10" fill="#213b57"/>'
 label(L,y-12,name,j?gold:mint)

 for(let a=0;a<2;a++){
 const x=L+D*a/2
 line(x,y+75,x+D/2,y,j?gold:mint,3)
 line(x+D/2,y,x+D/2,y+75,gray,1,'4 4')
 if(ok&&!document.body.classList.contains("predict")){label(x+3,y+93,String(j?0:256-k));label(x+D/2-3,y+19,String(j?k-1:255),gray,'end')}
 }
 })
 show('Zählerstand','2 Zählzyklen',[['Timertakt Tₜ',fmt(tick)+' µs'],['Schritte k',fmt(k)],['Start S',ok?256-k:'–'],['OCR0',ok?k-1:'–']],!ok?'2 ms sind so nicht exakt in einem 8-Bit-Zyklus erreichbar. Die Rampen zeigen nur das Prinzip.':s.mode===1?'CTC beginnt nach OCR0 automatisch wieder bei 0.':'Nach dem Überlauf lädt die ISR den Startwert nach. ISR-Laufzeit hier vernachlässigt.','Tₜ = N / 8 MHz. k = 2 ms / Tₜ muss ganzzahlig zwischen 1 und 256 liegen. S = 256 − k, OCR0 = k − 1. Bei N = 64 sind das 250 Takte zu je 8 µs. CTC benötigt keinen Reload in der ISR.')
 return
 }
 if(id==='13-3'||id==='13-4'){
 document.querySelectorAll('[data-bit]').forEach(el=>{const on=(bits>>el.dataset.bit)&1;el.classList.toggle('active',!!on);el.querySelector('b').textContent=on})
 const valid=id==='13-4'||bits===11,active=valid&&global&&(s.local??1),period=(ocr+1)*.008
 grid(4*period,4,'ms')
 if(valid){
 for(let j=0;j<4;j++){line(X(j*period),112,X((j+1)*period),46,mint,3);line(X((j+1)*period),46,X((j+1)*period),112,mint)}
 label(L,30,'Timer0 · 0 bis '+ocr,mint)
 wave(173,active?'ISR schaltet den Pin':'Pin bleibt LOW',period*2,active?.5:0,gold)
 }else label(W/2,125,'CTC und Vorteiler 64 einstellen',gold,'middle')
 show('CTC · Timer0',id==='13-3'?'0x'+bits.toString(16).padStart(2,'0').toUpperCase():'N = 64',[['Takte',ocr+1],['Ereignisabstand',valid?ms(period):'–'],['Pinfrequenz',active?hz(500/period):'–']],!valid?'Prüfe WGM01 und CS02:00. Die Darstellung gilt nur für die Zielkonfiguration.':!active?'Der Timer zählt weiter. Die ISR wird nicht ausgeführt.':ocr===249?'Ziel erreicht. Zwei Umschaltungen ergeben eine Periode.':'Vergleiche die Zahl der Takte mit OCR0.','TCCR0 = 00001011₂ = 0x0B. OCIE0 in TIMSK und I in SREG freigeben. Von 0 bis OCR0 sind es OCR0 + 1 Takte. Bei OCR0 = 249 entstehen 500 Ereignisse pro Sekunde und 250 Hz am Pin. Kein Nachladen nötig. Der Pin startet im Modell nach einer ersten Umschaltung.')
 return
 }
 if(['13-5','13-7','13-8','14-1'].includes(id)){
 const [T,t]=id==='13-7'?[6,2]:id==='13-8'?[[2,.5],[10,3],[1,.8]][s.row]:id==='14-1'?[2,g*.02]:[4,g*.04]
 grid(2*T,id==='13-7'?12:id==='13-8'? (W<480?4:10):8,'ms')
 wave(52,'HIGH',T,t/T,mint,168)
 if(id==='13-7'||id==='13-5'){
 const a=s.x??s.cursor,b=s.y??a+4
 for(const x of [a,b])line(X(x),36,X(x),236,gold,3)
 line(X(a),143,X(b),143,gold,2)
 }
 show(id==='14-1'?'HIGH → warten → LOW → warten':'Zwei Perioden',id==='13-7'?'Δt = '+ms(Math.abs(s.y-s.x)):'PWM',[['T',ms(T)],['EIN',ms(t)],['AUS',ms(T-t)],['Frequenz',hz(1000/T)],['Tastgrad',pc(t/T*100)]],id==='13-5'?'Die gelben Linien liegen eine Periode auseinander. Beginne an einer steigenden Flanke.':id==='14-1'?'Ein längerer HIGH-Abschnitt verkürzt bei gleicher Periode die LOW-Zeit.':'Miss zwischen zwei aufeinanderfolgenden steigenden Flanken.','T = '+ms(T)+'. Die Pause dauert T − tᵢ = '+ms(T-t)+'.<br>f = 1 / T ≈ '+hz(1000/T)+'. Der Tastgrad beträgt tᵢ / T ≈ '+pc(t/T*100)+'.')
 return
 }
 if(id==='14-2'){
 const T=2+s.work
 pair(5,['Ohne Zusatzarbeit',2,.25],['Mit Zusatzarbeit',T,.5/T])
 for(let x=2;x<5;x+=T)line(X(x),230,X(Math.min(5,x+s.work)),230,'#fa8293',6)
 show('CPU-Wartezeiten','Rosa = Arbeit',[['Periode',ms(T)],['Frequenz',hz(1000/T)],['Tastgrad',pc(50/T)]],'Die zusätzliche Arbeit beginnt nach der LOW-Wartezeit. Der Pin bleibt dabei LOW.','T = 0,5 ms + 1,5 ms + '+ms(s.work)+'. Die Impulsdauer bleibt 0,5 ms. Daher gilt g = 0,5 ms / T und f = 1 / T.')
 }else if(id==='14-3'){
 grid(8,8,'Schritten')
 for(let j=0;j<8;j++){label(X(j+.5),79,String(j),j<h?mint:gray,'middle')}
 label(L,30,'Schrittnummer',gray)
 wave(147,['W · CPU im Hauptprogramm','I · CPU in der ISR','H · Timer-Ausgangseinheit'][s.method],8,h/8,gold,87)
 show('Acht Schritte','Idealer Ablauf',[['HIGH',h+' / 8'],['Tastgrad',pc(h*12.5)]],['Die CPU wartet zwischen den Flanken.','Der Timer meldet ein Ereignis. Eine verspätete ISR kann die Flanke verschieben.','Die Hardware vergleicht und schaltet den Ausgang selbst.'][s.method],'W und I sind Software-PWM. Bei H erzeugt die Timer-Hardware die Flanken selbst. Im Idealfall können alle drei Verfahren dasselbe Signal liefern.')
 }else if(id==='14-4'){
 pair(4,['Timer-ISR · Start LOW',2,global?.375:0],['Hardware-PWM',2,.375])
 show('Interruptfreigabe','Timertakt aktiv',[['I',global],['ISR',global?'aktiv':'gesperrt'],['Hardware','aktiv']],'Die Freigabe wird vor dem ersten Schaltvorgang gesetzt. Der Timer ist bereits konfiguriert.','Hardware-PWM läuft bei weiterlaufendem Timertakt auch mit I = 0. Die CPU kann parallel Taster lesen und Messwerte berechnen. Bei der ISR-Lösung bleibt der Pin während der Sperre auf seinem letzten Pegel.')
 }else if(id==='14-5'||id==='14-6'){
 const M=2**bits,base=id==='14-5'?M*3/8:Math.floor(.3*M),step=100/M
 grid(M,4,'Schritten')
 if(M<=16)for(let j=1;j<M;j++)line(X(j),34,X(j),238,'#57718b')
 wave(46,base+' HIGH'+(document.body.classList.contains('predict')?'':' · '+pc(base*step)),M,base/M,mint)
 wave(173,(base+1)+' HIGH'+(document.body.classList.contains('predict')?'':' · '+pc((base+1)*step)),M,(base+1)/M,gold)
 if(id==='14-6')line(X(.3*M),30,X(.3*M),239,'white',2,'4 4')
 const val=(base+(s.plus||0))*step
 show('Tastgradraster',id==='14-5'?'Δh = 1':'Weiß = 30 %',[['Schritte M',M],['Schrittweite',fmt(step,7)+' Pp.'],id==='14-6'?['Abstand zu 30 %',fmt(Math.abs(val-30),6)+' Pp.']:['Auflösung',bits+' Bit']],id==='14-5'?'Ein zusätzlicher Schritt verändert den Tastgrad bei feinem Raster nur wenig.':'Auswahl '+pc(val)+'. Vergleiche den Abstand zum Ziel in Prozentpunkten.','M = 2ⁿ. Ein Schritt entspricht 100 / M Prozentpunkten. '+(id==='14-6'?'0,30 · M = '+fmt(.3*M)+'. Der nächste ganzzahlige Wert ist '+Math.round(.3*M)+'. ':'')+'h ist die Anzahl der HIGH-Schritte im Modell und kein Registerwert.')
 }else if(id==='14-7'){
 pair(4,['A · OC1A',4,s.a/100],['B · OC1B',4,s.b/100])
 show('Timer1','T = 4 ms',[['Frequenz','250 Hz'],['Impuls A',ms(s.a*.04)],['Impuls B',ms(s.b*.04)]],'Beide Kanäle beginnen gemeinsam. Jeder Vergleich bestimmt eine eigene fallende Flanke.','f = 1 / 4 ms = 250 Hz. Für jeden Kanal gilt tᵢ = g · 4 ms. Bei 25 % und 75 % sind das 1 ms und 3 ms.')
 }else if(id==='14-8'){
 const ports=Array.from(document.querySelectorAll('#ports select'),el=>el.value)
 const used=new Set(ports.filter(Boolean)),conflict=used.size<ports.filter(Boolean).length
 const rgb=[s.red,s.green,s.blue]
 art=''
 lamp(W/2,43,'rgb('+rgb.map(v=>Math.round(2.55*v)).join(',')+')',1,'Zielfarbe')
 rgb.forEach((v,j)=>{
 const y=145+j*58
 label(L,y-10,['Rot','Grün','Blau'][j]+' · '+(ports[j]||'offen')+' · '+pc(v))
 line(L,y,W-L,y,'#40516a',10);line(L,y,L+D*v/100,y,['#ff7381','#62dfa2','#70afff'][j],10)
 })
 show('RGB-Mischung','Sollwerte',[['Belegte Kanäle',used.size+' / 3'],['Zuordnung',conflict?'Konflikt':used.size===3?'Passend':'Offen']],conflict?'Ein Ausgang ist mehrfach belegt. Wähle je Farbe einen eigenen Kanal.':'Timer0 bietet OC0, Timer1 bietet OC1A und OC1B, Timer2 bietet OC2.','Drei unabhängige Tastgrade benötigen drei Kanäle. Timer1 allein hat nur zwei. Beispielsweise lassen sich OC1A, OC1B und OC2 verwenden. Stelle beide Timer auf dieselbe PWM-Frequenz ein. Gleiche Frequenz garantiert keine synchronen Flanken. Die Farbmischung ist schematisch.')
 }
}
let animation,paused=false,phase=0
function animateLED(){
 cancelAnimationFrame(animation)
 let last=performance.now()
 function draw(now){
 if(!paused)phase=(phase+(now-last)/6000)%1
 last=now
 const x=X(phase*8),scan=$('#scan')
 if(!scan)return
 scan.setAttribute('x1',x);scan.setAttribute('x2',x)
 const on=(phase*2)%1<s.g/100
 $('#slow circle:nth-child(3)').setAttribute('opacity',on?1:0)
 $('#slow circle:first-child').setAttribute('opacity',on?.2:0)
 if(!paused)animation=requestAnimationFrame(draw)
 }
 draw(last)
}

