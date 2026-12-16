// Resistances in kΩ, capacitance in µF, times in ms. Ideal PWM source.
const loads=[.1,.15,.22,.33,.47,.68,1,1.5,2.2,3.3,4.7,6.8,10,15,22,33,47,68,100]
function rcModel(R,C,RL,T,g){
 const gain=RL===Infinity?1:RL/(R+RL)
 const tau=R*gain*C, target=5*gain, mean=target*g
 const max=target*Math.expm1(-g*T/tau)/Math.expm1(-T/tau)
 const min=max*Math.exp(-(1-g)*T/tau)
 const pp=max-min
 return {tau,mean,min,max,pp,relative:mean?100*pp/mean:null,
  at(t){return t<g*T?target-(target-min)*Math.exp(-t/tau):max*Math.exp(-(t-g*T)/tau)}}
}
const circuit=`<svg viewBox="0 0 280 112" role="img" aria-label="R in Reihe, C und zuschaltbarer Lastwiderstand parallel zwischen Ausgang B und Masse">
<g fill="none" stroke="#284461" stroke-width="2.3">
<path d="M12 32H62m50 0H266M142 32V62m-15 0h30m-30 7h30m-15 0v25H12m130 0h84m-84 0v7m-12 0h24m-20 5h16m-12 5h8"/>
<rect x="62" y="24" width="50" height="16"/>
<g id="branch" stroke="#195cc2"><path d="M226 32V39M226 53V58M226 86V94"/><line id="switch" x1="226" y1="53" x2="226" y2="39"/><rect x="219" y="58" width="14" height="28"/></g></g>
<circle cx="142" cy="32" r="3.5"/><circle cx="226" cy="32" r="3.5"/><circle cx="12" cy="32" r="5" fill="#008777"/><circle cx="266" cy="32" r="5" fill="#bb6200"/>
<g font-size="15" font-weight="600"><text x="5" y="16" fill="#007668">A · PWM</text><text x="82" y="16">R</text><text x="274" y="16" text-anchor="end" fill="#a05200">B · Ausgang</text><text x="164" y="71">C</text><text x="241" y="79" fill="#195cc2">Rₗ</text><text x="8" y="86">0 V</text></g></svg>`
function filterView(T,g,show){
 const RL=loads[s.load],open=rcModel(s.r,s.c,Infinity,T,g),loaded=rcModel(s.r,s.c,RL,T,g)
 const blue='#88c7ff',res=RL<1?fmt(RL*1000)+' Ω':fmt(RL)+' kΩ'
 $('#outload').textContent=res
 $('#load').setAttribute('aria-valuetext',res)
 $('#load').disabled=!s.connected
 $('#switch').setAttribute('x2',s.connected?226:211)
 $('#branch').style.opacity=s.connected?1:.5
 grid(4*T,4,'ms')
 wave(42,'A · PWM-Pin · 0 / 5 V',T,g,mint,46)
 label(L,120,'B · Ausgang · 0 bis 5 V',gray)
 for(let v=0;v<=5;v++)line(L,238-v*22,X(span),238-v*22,'#38506b')
 function trace(model,color){
  let d=''
  // Include exact switching instants even for very short pulses.
  for(let j=0;j<4;j++)for(const [a,b] of [[0,g*T],[g*T,T]]){
   for(let p=0;p<=100;p++){
    const t=a+(b-a)*p/100
    d+=(d?'L':'M')+X(j*T+t).toFixed(2)+' '+(238-22*model.at(t)).toFixed(3)
   }
  }
  const y=238-22*model.mean
  line(L,y,X(span),y,color,1.5,'5 5')
  art+='<path d="'+d+'" stroke="'+color+'" stroke-width="2.6" fill="none"/>'
 }
 trace(open,blue)
 if(s.connected)trace(loaded,gold)
 show('RC-Tiefpass','T = '+fmt(T)+' ms · eingeschwungen',[],
 'Verkleinere den Lastwiderstand. Wie ändern sich Mittelwert und Welligkeit im Verhältnis zum Mittelwert?',
 '<b>Ohne Last</b> gilt τ = R · C. Der Mittelwert am Pin und am Ausgang beträgt g · 5 V = '+fmt(open.mean)+' V.<br>'+
 '<b>Mit Last</b> bilden R und R<sub>L</sub> einen Spannungsteiler. Bei R<sub>L</sub> = '+res+' gilt im eingeschwungenen Zustand<br>'+
 'U̅<sub>B</sub> = g · 5 V · R<sub>L</sub> / (R + R<sub>L</sub>) = '+fmt(loaded.mean,5)+' V<br>'+
 'τ = (R ∥ R<sub>L</sub>) · C = '+fmt(loaded.tau,5)+' ms.<br>'+
 'Der Kondensator entlädt sich in der LOW-Phase über beide Widerstände. Eine stärkere Belastung senkt den Mittelwert und verkürzt die Zeitkonstante. Die absolute Welligkeit ΔU = U<sub>max</sub> − U<sub>min</sub> kann dabei sinken. Die relative Welligkeit ΔU / U̅<sub>B</sub> steigt für 0 % &lt; g &lt; 100 %. Bei 0 V Mittelwert ist sie nicht definiert.<br>Modell mit idealem PWM-Ausgang und rein ohmscher Last.')
 $('#plot').insertAdjacentHTML('beforeend','<div class="legend"><span>━ Ohne Last</span>'+(s.connected?'<span>━ Mit Last</span>':'')+'<span>┄ Mittelwert</span></div>')
 const rows=[['Zeitkonstante',m=>fmt(m.tau,4)+' ms'],['Mittelwert',m=>fmt(m.mean,5)+' V'],['Minimum',m=>fmt(m.min,5)+' V'],['Maximum',m=>fmt(m.max,5)+' V'],['ΔU Spitze–Spitze',m=>fmt(m.pp*1000,3)+' mV'],['ΔU / Mittelwert',m=>m.relative===null?'–':fmt(m.relative,3)+' %']]
 $('#values').innerHTML='<table><thead><tr><th>Messpunkt B</th><th>Ohne Last</th><th>'+(s.connected?'Mit Last':'Last aus')+'</th></tr></thead><tbody>'+rows.map(([name,value])=>'<tr><th>'+name+'</th><td>'+value(open)+'</td><td>'+(s.connected?value(loaded):'–')+'</td></tr>').join('')+'</tbody></table>'
}
