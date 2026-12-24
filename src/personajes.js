/* Retratos de los responsables a partir de formas vectoriales propias. */
function retratoOficio(tipo,furia=false,i=0){
  const noel=tipo==='regalos',casco=tipo==='obras',nasa=tipo==='luna',familia=tipo==='cena';
  const jefa=tipo==='planilla'||familia||nasa&&!furia;
  const gafas=(tipo==='equipos'||tipo==='logistica'&&!furia||familia&&i%3===1);
  const piel=noel?'#ffd7ad':['#ffd3a1','#dea173','#f6b68d','#ae694d','#fac69e','#df9061'][i%6];
  const pelo=noel?'#fff7e9':furia&&!familia&&!jefa?'#53516c':['#38273e','#65372a','#272437','#432438','#60393b','#322649'][i%6];
  const traje=({luna:'#d7edff',logistica:'#49649a',equipos:'#58489d',obras:'#ff912a',planilla:'#409ca6',cena:['#e15451','#719159','#765dae'][i%3],regalos:'#e52e45'})[tipo];
  const boca=furia?'<path d="M36 60Q49 48 64 60L66 70Q50 64 34 70Z" fill="#781636"/><path d="M37 60Q50 51 63 60L62 63Q50 59 38 63Z" fill="white"/><path d="M42 66Q49 61 57 66" fill="#ed7180"/>':
    '<path d="M38 57Q50 63 62 57Q59 70 50 69Q41 69 38 57Z" fill="#8c3c3a"/><path d="M39 58Q50 62 61 58L59 61Q50 64 41 61Z" fill="#fff"/>';
  const cejas=furia?'M26 35 42 41M58 41 74 35':'M27 37Q33 32 40 36M60 36Q67 32 73 37';
  const base=`<path d="M8 100Q10 75 50 75Q90 75 92 100Z" fill="${traje}"/>
    <path d="M40 69V80L50 89 60 80V69" fill="${piel}"/>
    <path d="M27 79L40 76 50 89 60 76 73 79 64 98 50 89 36 98Z" fill="#fffcf5"/>
    ${casco?'<path d="M23 82 31 100M77 82 69 100" stroke="#fff388" stroke-width="7"/>':''}
    ${jefa||noel?'':'<path d="M46 88H54L57 100H43Z" fill="#b63155"/>'}
    <circle cx="18" cy="51" r="7" fill="${piel}"/><circle cx="82" cy="51" r="7" fill="${piel}"/>
    <rect x="20" y="14" width="60" height="63" rx="26" fill="${piel}"/>
    ${furia?'<path d="M21 34H79V48Q50 37 21 48Z" fill="#e66045" opacity=".45"/>':''}
    <g fill="#ef805f" opacity=".57"><ellipse cx="30" cy="55" rx="7" ry="3.6"/><ellipse cx="70" cy="55" rx="7" ry="3.6"/></g>
    ${[35,65].map(x=>`<ellipse cx="${x}" cy="46" rx="${furia?7:4.3}" ry="5.3" fill="#fff6eb"/><ellipse cx="${x}" cy="46" rx="3.5" ry="4.7" fill="#2e2135"/><circle cx="${x+1}" cy="44" r="1.2" fill="white"/>`).join('')}
    ${gafas?'<g stroke="#343152" stroke-width="2.5" fill="none"><rect x="23" y="39" width="22" height="14" rx="6"/><rect x="55" y="39" width="22" height="14" rx="6"/><path d="M45 43H55M16 42H23M77 42H84"/></g>':''}
    <path d="${cejas}" stroke="${noel?'#fff':pelo}" stroke-width="${noel?5:3.6}" stroke-linecap="round" fill="none"/>
    <ellipse cx="50" cy="52" rx="${noel?6:3.5}" ry="${noel?4.7:2.5}" fill="#de7858"/>`;
  const gorro=`<path d="M16 32Q20 -10 64 6Q84 10 92 32L75 22 74 34Z" fill="#d72740"/>
    <path d="M30 18Q41 4 57 10" fill="none" stroke="#ff6264" stroke-width="5" stroke-linecap="round"/>
    <circle cx="90" cy="32" r="8" fill="#fff"/>
    <path d="M15 33Q45 24 78 33" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
    <path d="M18 45Q24 63 40 56H60Q76 63 82 45Q89 64 81 73Q79 86 66 87Q55 100 46 93Q34 97 28 83Q10 81 17 62Z" fill="#fff7e9"/>
    <path d="M22 67Q28 79 41 80Q50 92 68 79Q56 98 39 88Q21 83 22 67" fill="#e2e0df"/>`;
  const gorraObra='<path d="M17 29Q20 4 50 4T83 29" fill="#ffc331"/><path d="M45 5V24M55 5V24" stroke="#ff9b18" stroke-width="5"/><path d="M12 31Q50 27 88 31" stroke="#ffe273" stroke-width="8" stroke-linecap="round"/>';
  const peloFrente=`<path d="M18 48Q10 19 25 16Q50 -2 70 12Q90 16 81 48L75 33 68 22Q59 32 32 29L25 34Z" fill="${pelo}"/>
      <path d="M29 20Q43 12 58 14" stroke="white" stroke-width="3.5" opacity=".17" stroke-linecap="round" fill="none"/>`;
  const micro=nasa?'<path d="M15 44C10 -4 90 -4 85 44M88 49Q88 72 64 69" stroke="#2c3958" stroke-width="5" fill="none"/><rect x="9" y="36" width="12" height="23" rx="6" fill="#51609a"/><rect x="79" y="36" width="12" height="23" rx="6" fill="#51609a"/><rect x="57" y="66" width="12" height="7" rx="3.5" fill="#303250"/>':'';
  const enfado=furia?'<g stroke="#ed4254" stroke-width="4" stroke-linecap="round" fill="none"><path d="M3 19 12 24M14 8 20 16M86 4Q88 13 81 13M96 14Q89 14 89 6M82 18Q88 18 87 25M92 25Q92 18 98 18"/></g>':'';
  return dibujo('100 100',`${jefa?`<rect x="13" y="11" width="74" height="76" rx="26" fill="${pelo}"/><circle cx="62" cy="15" r="13" fill="${pelo}"/>`:''}
    ${base}${noel?gorro:peloFrente}${casco?gorraObra:''}${boca}${micro}${enfado}`,'retratoDoc'+(furia?' reclama':''));
}
