
(function(){
  var root=document.documentElement;
  /* site root, from this script's own address (pages live at / and /en/) */
  var BASE=(document.currentScript&&document.currentScript.src||'').replace(/assets\/site\.js(\?.*)?$/,'');
  root.classList.add('js');
  /* lingue: italiano e inglese sono nelle pagine; per le altre i testi degli script arrivano in window.BE_TR */
  var LG=root.lang==='nb'?'no':(root.lang||'it'),TR=window.BE_TR||{};
  var LDIR={'it':'','en':'en/','en-US':'us/','fr':'fr/','de':'de/','es':'es/','no':'no/','sv':'sv/','fi':'fi/','ar':'ar/'};
  function TX(it,en){return LG==='it'?it:(TR[en]||en)}
  function PG(it,en){return BASE+(LDIR[LG]||'')+(LG==='it'?it:en)}
  /* primo arrivo: si apre da sola la lingua del telefono o del computer, se il sito ce l'ha (una volta sola; mai per i motori di ricerca) */
  if((function(){
    try{if(localStorage.getItem('be-lingua'))return}catch(e){return}
    if(/bot|crawl|spider|slurp|lighthouse|preview|facebookexternalhit|embedly|whatsapp|telegram|headless/i.test(navigator.userAgent||''))return;
    var ls=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']).map(function(l){return String(l).toLowerCase()});
    var scelta=null;
    for(var i=0;i<ls.length&&!scelta;i++){var l=ls[i];
      if(l.indexOf('it')===0)scelta='it';else if(l==='en-us')scelta='en-US';else if(l.indexOf('en')===0)scelta='en';
      else{var b=l.split('-')[0];if(b==='nb'||b==='nn')b='no';if(LDIR[b]!==undefined&&b!=='en'&&b!=='it')scelta=b}}
    try{localStorage.setItem('be-lingua','auto:'+(scelta||'-'))}catch(e){}
    if(!scelta||scelta===LG)return;
    var alt=document.querySelector('link[rel="alternate"][hreflang="'+scelta+'"]');
    if(!alt)return;
    /* la provenienza vera (annuncio, ChatGPT, YouTube…) si conserva oltre il cambio di lingua */
    try{var q0=location.search.match(/[?&]utm_source=([^&]+)/),pv=q0?decodeURIComponent(q0[1]):(document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):'diretto');sessionStorage.setItem('be-prov',pv)}catch(e){}
    location.replace(alt.getAttribute('href')+location.search+location.hash);return true;
  })())return;
  /* chi sceglie una lingua dal selettore non viene più spostato */
  document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('.lang a[hreflang]');if(l)try{localStorage.setItem('be-lingua',l.getAttribute('hreflang'))}catch(x){}});
  /* il selettore si chiude toccando fuori */
  document.addEventListener('click',function(e){document.querySelectorAll('.lang details[open]').forEach(function(d){if(!d.contains(e.target))d.removeAttribute('open')})});
  /* contatore delle visite: nessun cookie, nessuna chiave; Brenda (JARVIS su questo dispositivo) non viene contata */
  (function(){
    var CT='https://klxcmojwmjilklfoqzhp.supabase.co/functions/v1/contatore';
    try{if(localStorage.getItem('be-noconto')==='1')return}catch(e){}
    var s;try{s=sessionStorage.getItem('be-s');if(!s){s=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem('be-s',s)}}catch(e){s=Math.random().toString(36).slice(2)+Date.now().toString(36)}
    var r='diretto',q=location.search.match(/[?&]utm_source=([^&]+)/);
    var pv0=null;try{pv0=sessionStorage.getItem('be-prov');if(pv0)sessionStorage.removeItem('be-prov')}catch(e){}
    if(pv0)r=pv0;else if(q)r=decodeURIComponent(q[1]);else if(document.referrer){try{var h=new URL(document.referrer).hostname.replace(/^www\./,'');r=h==='bonomelliestate.com'?'sito':h}catch(e){}}
    function send(b){return fetch(CT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),keepalive:true})}
    send({e:'vista',s:s,p:location.pathname,t:document.title,l:root.lang||'it',r:r}).then(function(x){return x.ok&&x.status===200?x.json():null}).then(function(d){
      if(!d||!d.id)return;var n=0;
      var iv=setInterval(function(){if(document.hidden)return;if(++n>120){clearInterval(iv);return}send({e:'segnale',s:s,id:d.id})},30000);
      document.addEventListener('visibilitychange',function(){if(document.hidden)send({e:'segnale',s:s,id:d.id})});
    }).catch(function(){});
  })();
  /* header turns solid after the opening */
  var hd=document.querySelector('header');var isHome=!!document.getElementById('op-bg');
  function onScroll(){
    var y=window.scrollY||0;
    if(isHome)hd.classList.toggle('solid',y>window.innerHeight*0.6);
    var bg=document.getElementById('op-bg');
    if(bg&&y<window.innerHeight*1.2&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches) bg.style.transform='translate3d(0,'+(y*0.35)+'px,0)';
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  /* reveal */
  var rvs=document.querySelectorAll('.rv,.rv-img');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    rvs.forEach(function(el){io.observe(el)});
  } else rvs.forEach(function(el){el.classList.add('in')});
  /* lightbox */
  var lb=document.getElementById('lb'),lbImg=document.getElementById('lb-img'),lbCap=document.getElementById('lb-cap'),lbTitle=document.getElementById('lb-title'),lbCount=document.getElementById('lb-count');
  var group=[],idx=0;
  function capOf(img){var f=img.closest('figure');var c=f&&f.querySelector('figcaption');if(c){var sp=c.querySelector('[lang="'+root.lang+'"]');return (sp||c).textContent.trim()}return img.alt||''}
  function titleOf(img){var pv=img.closest('.pv-panel');if(pv)return 'Pavilion '+pv.querySelector('.pv-name').textContent.trim();var it=img.closest('.item');if(it){var n=it.querySelector('.name');if(n)return n.textContent.trim()}var sec=img.closest('section');var h=sec&&sec.querySelector('h2');return h?h.textContent.trim():'Bonomelli Estate'}
  function show(i){idx=(i+group.length)%group.length;var im=group[idx];lbImg.src=im.currentSrc||im.src;lbImg.alt=im.alt;lbImg.style.animation='none';void lbImg.offsetWidth;lbImg.style.animation='';lbCap.textContent=capOf(im);lbTitle.textContent=titleOf(im);lbCount.textContent=group.length>1?(idx+1)+' / '+group.length:'';document.getElementById('lb-prev').hidden=document.getElementById('lb-next').hidden=group.length<2}
  function open(img){var scope=img.closest('.pv-panel,.fbody,#serra .plates,.aepanel,[data-gallery]')||img.parentNode;if(img.closest('.aepanel'))scope=img.closest('.aepanel');group=Array.prototype.slice.call(scope.querySelectorAll('figure img'));show(group.indexOf(img));lb.hidden=false;document.body.style.overflow='hidden';document.getElementById('lb-close').focus()}
  function close(){lb.hidden=true;document.body.style.overflow=''}
  document.querySelector('main').addEventListener('click',function(e){var im=e.target.closest('figure img');if(im&&!im.closest('.opening')&&!im.closest('a'))open(im)});
  document.getElementById('lb-close').addEventListener('click',close);
  document.getElementById('lb-prev').addEventListener('click',function(){show(idx-1)});
  document.getElementById('lb-next').addEventListener('click',function(){show(idx+1)});
  lb.addEventListener('click',function(e){if(e.target===lb||e.target.id==='lb-stage')close()});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)});
  var sx=null;var st=document.getElementById('lb-stage');
  st.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  st.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>45)show(idx+(dx<0?1:-1));sx=null});


  document.addEventListener('contextmenu',function(e){if(e.target.closest('img,video'))e.preventDefault()});
  document.addEventListener('dragstart',function(e){if(e.target.closest('img,video'))e.preventDefault()});
  document.querySelectorAll('video').forEach(function(v){v.setAttribute('controlsList','nodownload');v.setAttribute('disablePictureInPicture','')});

  document.querySelectorAll('.snd').forEach(function(b){
    var v=b.parentNode.querySelector('video');
    b.addEventListener('click',function(){
      var on=v.muted;
      document.querySelectorAll('.snd').forEach(function(o){var ov=o.parentNode.querySelector('video');if(o!==b){ov.muted=true;o.setAttribute('aria-pressed','false')}});
      v.muted=!on;b.setAttribute('aria-pressed',on?'true':'false');
      if(on){try{v.currentTime=0;var p=v.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
    });
  });


  /* Misurazione degli annunci (pixel pubblicitario).
     SPENTA: finché ADS_PIXEL è vuoto non compare nessun avviso e non parte nessuna chiamata.
     Regole: si carica solo dopo il sì del visitatore; mai nelle pagine dell'Atelier; mai sul dispositivo di Brenda;
     registra un solo evento, quando il modulo dei contatti è stato inviato con successo; non trasmette il contenuto della richiesta.
     Il pixel non si carica MAI in una pagina che contiene campi da compilare: così il programma dell'inserzionista non ha dati da leggere.
     Per questo, dopo l'invio riuscito, chi ha accettato passa alla pagina «Grazie» (senza campi) ed è lì che parte l'evento. */
  var ADS_PIXEL='C2cD3UKGoQbifkeTJwkLXN';   /* identificativo pubblico del pixel (annunci su ChatGPT) */
  function adsCarica(){ /* codice base ufficiale del pixel, come lo dà la console degli annunci */
    !function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");
    window.oaiq("init",{pixelId:ADS_PIXEL,debug:/[?&]ads-prova=1/.test(location.search)});
    try{var r=document.getElementById('ads-revoca');if(r)r.hidden=false}catch(e){}
  }
  var adsFuori=/(^|\/)(atelier|private-atelier)\.html/.test(location.pathname);
  var adsCampi=!!document.querySelector('form,input,textarea,select');   /* pagina con campi: niente pixel */
  function adsScelta(){try{return localStorage.getItem('be-ads')}catch(e){return null}}
  /* riferimento dell'annuncio (oppref): se chi ha accettato arriva su una pagina senza pixel, lo si porta fino alla pagina «Grazie». Mai salvato senza consenso. */
  var adsRef=(location.search.match(/[?&]oppref=([A-Za-z0-9._~-]{1,200})(?:&|$)/)||[])[1]||'';
  function adsTieniRef(){if(adsRef){try{sessionStorage.setItem('be-oppref',adsRef)}catch(e){}}}
  function adsSi(){return !!ADS_PIXEL&&!adsFuori&&adsScelta()==='1'}
  /* per il server: un codice casuale e i riferimenti dell'annuncio. Solo se il visitatore ha accettato. Mai dati personali. */
  function adsPerServer(dove){if(!(dove==='atelier'?(!!ADS_PIXEL&&adsScelta()==='1'):adsSi()))return null;var id='';try{id=(crypto.randomUUID?crypto.randomUUID():'')}catch(e){}if(!id)id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,12);
    var o={id:id.replace(/[^A-Za-z0-9_-]/g,'').slice(0,64),url:location.origin+location.pathname},rf='',ob='';
    try{rf=sessionStorage.getItem('be-oppref')||''}catch(e){}
    try{ob=(document.cookie.match(/(?:^|;\s*)__obref=([^;]+)/)||[])[1]||''}catch(e){}
    if(/^[A-Za-z0-9._~-]{1,200}$/.test(rf))o.oppref=rf;if(/^[A-Za-z0-9._~-]{1,100}$/.test(ob))o.obref=ob;return o}
  /* Private Atelier: qui il pixel non entra mai. Dopo l'invio avvisa solo il nostro server, e solo se il visitatore ha accettato altrove. */
  window.beAdsAtelier=function(){return adsPerServer('atelier')};
  /* dopo un invio riuscito: chi ha accettato va alla pagina «Grazie»; gli altri restano dove sono */
  function adsLead(giaInviato){if(!adsSi())return false;try{if(giaInviato)sessionStorage.removeItem('be-lead');else sessionStorage.setItem('be-lead','1')}catch(e){return false}var rf='';try{rf=sessionStorage.getItem('be-oppref')||'';sessionStorage.removeItem('be-oppref')}catch(e){}location.href=PG('grazie.html','thank-you.html')+(/^[A-Za-z0-9._~-]{1,200}$/.test(rf)?'?oppref='+rf:'');return true}
  (function(){
    if(!ADS_PIXEL||adsFuori)return;
    try{if(localStorage.getItem('be-noconto')==='1')return}catch(e){return}
    if(adsScelta()==='1'){adsTieniRef();if(!adsCampi){adsCarica();try{if(sessionStorage.getItem('be-lead')==='1'){sessionStorage.removeItem('be-lead');window.oaiq('measure','lead_created',{type:'customer_action'})}}catch(e){}}return}
    if(adsScelta()==='0')return;
    var b=document.createElement('div');
    b.className='ads-avviso';b.setAttribute('role','dialog');b.setAttribute('aria-label',TX('Misurazione degli annunci','Advertising measurement'));
    b.innerHTML='<p>'+TX('Vorremmo misurare se la nostra pubblicità funziona, con uno strumento di OpenAI. Senza il vostro consenso non si attiva nulla.','We would like to measure whether our advertising works, using a tool provided by OpenAI. Nothing is activated without your consent.')+' '+
      '<a href="'+PG('privacy.html','privacy.html')+'">'+TX('Dettagli','Details')+'</a></p><div><button type="button" data-ads="0">'+TX('Rifiuto','Decline')+'</button><button type="button" data-ads="1">'+TX('Accetto','Accept')+'</button></div>';
    b.addEventListener('click',function(e){var v=e.target&&e.target.getAttribute&&e.target.getAttribute('data-ads');if(v===null||v===undefined)return;
      try{localStorage.setItem('be-ads',v)}catch(x){}b.remove();if(v==='1'){adsTieniRef();if(!adsCampi)adsCarica()}});
    document.body.appendChild(b);
  })();
  (function(){var r=document.querySelectorAll('[data-ads-cambia]');for(var i=0;i<r.length;i++)r[i].addEventListener('click',function(){try{localStorage.removeItem('be-ads');sessionStorage.removeItem('be-lead');sessionStorage.removeItem('be-oppref')}catch(e){}
      /* revoca: si cancella anche il riferimento che il pixel ha salvato nel browser (cookie __obref) */
      try{var h=location.hostname.replace(/^www\./,''),sc='__obref=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';document.cookie=sc;document.cookie=sc+'; domain='+h;document.cookie=sc+'; domain=.'+h}catch(e){}
      location.reload()})})();
  /* enquiry form -> funzione sul server (nessuna chiave nel sito) */
  var MODULO='https://klxcmojwmjilklfoqzhp.supabase.co/functions/v1/modulo-contatti';
  /* mobile menu */
  var mb=document.getElementById('menu-btn');
  if(mb){mb.addEventListener('click',function(){var o=root.classList.toggle('nav-open');mb.setAttribute('aria-expanded',o?'true':'false');document.body.style.overflow=o?'hidden':''});
    document.querySelectorAll('#nav a').forEach(function(a){a.addEventListener('click',function(){root.classList.remove('nav-open');document.body.style.overflow=''})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('nav-open')){root.classList.remove('nav-open');mb.setAttribute('aria-expanded','false');document.body.style.overflow=''}});}
  var form=document.getElementById('enq'),st=document.getElementById('f-status'),btn=document.getElementById('f-send');
  if(form){
  function T(it,en){return TX(it,en)}
  form.addEventListener('submit',function(e){
    e.preventDefault();st.className='f-msg';st.textContent='';
    var v=function(id){return document.getElementById(id).value.trim()};
    var bad=[];
    [['f-nome',v('f-nome').length>=2],['f-email',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('f-email'))],['f-tipo',!!v('f-tipo')],['f-privacy',document.getElementById('f-privacy').checked]].forEach(function(c){document.getElementById(c[0]).setAttribute('aria-invalid',c[1]?'false':'true');if(!c[1])bad.push(c[0])});
    if(bad.length){st.classList.add('err');st.textContent=T('Completate i campi segnati: nome, email valida, tipo di richiesta e consenso privacy.','Please complete the marked fields: name, a valid email, request type and privacy consent.');document.getElementById(bad[0]).focus();return}
    if(v('f-web')){st.classList.add('ok');st.textContent=T('Grazie.','Thank you.');return}
    var data={nome:v('f-nome'),email:v('f-email'),telefono:v('f-tel')||null,paese:v('f-paese')||null,tipo:v('f-tipo'),profilo:v('f-profilo')||null,progetto:v('f-progetto')||null,canale_preferito:v('f-canale')||null,fonte:v('f-fonte')||null,messaggio:v('f-msg')||null,lingua:LG,consenso_privacy:true};
    btn.disabled=true;st.textContent=T('Invio in corso…','Sending…');
    var ap=adsPerServer();if(ap)data.ads=ap;
    fetch(MODULO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    .then(function(r){if(!r.ok)throw new Error(r.status);form.reset();if(adsLead(r.status===200))return;st.classList.add('ok');st.textContent=T('Grazie. La vostra richiesta è arrivata allo studio: vi risponderemo personalmente.','Thank you. Your enquiry has reached the studio: we will reply to you personally.')})
    .catch(function(){st.classList.add('err');st.textContent=T('Non è stato possibile inviare la richiesta. Scrivete a studio@bonomelliestate.it o su WhatsApp al +39 375 145 8440.','Your enquiry could not be sent. Please write to studio@bonomelliestate.it or on WhatsApp at +39 375 145 8440.')})
    .finally(function(){btn.disabled=false});
  });
  var PJ={bonomelli:'Pavilion Bonomelli',caelo:'Pavilion Caelo',magnolia:'Pavilion Magnolia',rome:'Pavilion Rome',dhier:'Pavilion D\u2019Hier',forestier:'Pavilion Forestier',airfrais:'Pavilion Air Frais',serra:'Serra dei Sogni',convivio:'CONVIVIO'};
  var hm=(location.hash||'').match(/^#(dossier|consulenza|collaborazione)(?:-([a-z]+))?$/);
  if(hm){document.getElementById('f-tipo').value=hm[1];if(hm[2]&&PJ[hm[2]]){document.getElementById('f-progetto').value=PJ[hm[2]];var fm=document.getElementById('f-more');if(fm)fm.open=true}setTimeout(function(){form.scrollIntoView({block:'start'})},50)}
  }
  /* recensioni: solo quelle approvate da Brenda in JARVIS (funzione "recensioni", nessuna chiave) */
  var rf=document.getElementById('rec-form');
  if(rf){
    var RC='https://klxcmojwmjilklfoqzhp.supabase.co/functions/v1/recensioni',rl=document.getElementById('rec-list');
    var R=TX;
    var esc=function(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
    fetch(RC).then(function(x){return x.json()}).then(function(a){
      if(!a.length){rl.innerHTML='<p class="vnote">'+R('Ancora nessuna recensione pubblicata. Potete essere i primi a lasciarne una.','No reviews published yet. You can be the first to leave one.')+'</p>';return}
      var media=a.reduce(function(s,x){return s+x.voto},0)/a.length;
      rl.innerHTML='<p class="eyebrow">'+'★'.repeat(Math.round(media))+'☆'.repeat(5-Math.round(media))+' · '+media.toFixed(1).replace('.',/^en/.test(LG)?'.':',')+'/5 · '+a.length+' '+R(a.length===1?'recensione':'recensioni',a.length===1?'review':'reviews')+'</p>'+a.map(function(x){
        var d=new Date(x.creato_at).toLocaleDateString(LG==='en'?'en-GB':(LG==='it'?'it-IT':LG),{month:'long',year:'numeric'});
        return '<blockquote class="rev"><p>'+'★'.repeat(x.voto)+'☆'.repeat(5-x.voto)+'</p><p>'+esc(x.testo)+'</p><footer>— '+esc(x.nome)+(x.citta?', '+esc(x.citta):'')+(x.pezzo?' · '+esc(x.pezzo):'')+' · '+d+'</footer></blockquote>'}).join('');
    }).catch(function(){rl.innerHTML='<p class="vnote">'+R('Non riesco a caricare le recensioni adesso.','Reviews cannot be loaded right now.')+'</p>'});
    rf.addEventListener('submit',function(e){
      e.preventDefault();var st=document.getElementById('r-status'),b=document.getElementById('r-send');st.className='f-msg';
      var g=function(id){return document.getElementById(id).value.trim()};
      if(g('r-nome').length<2||g('r-testo').length<10||!document.getElementById('r-consenso').checked){st.classList.add('err');st.textContent=R('Scrivete nome, una recensione di almeno 10 caratteri e date il consenso.','Please add your name, a review of at least 10 characters and your consent.');return}
      b.disabled=true;st.textContent=R('Invio…','Sending…');
      fetch(RC,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nome:g('r-nome'),citta:g('r-citta'),voto:+g('r-voto'),pezzo:g('r-pezzo'),testo:g('r-testo'),web:g('r-web'),consenso:true,lingua:LG})})
      .then(function(x){if(!x.ok)throw new Error(x.status);rf.reset();st.classList.add('ok');st.textContent=R('Grazie! La vostra recensione è arrivata: comparirà dopo la lettura di Brenda.','Thank you! Your review has arrived: it will appear once Brenda has read it.')})
      .catch(function(){st.classList.add('err');st.textContent=R('Non è stato possibile inviarla. Riprovate tra poco (i link nel testo non sono ammessi).','It could not be sent. Please try again shortly (links are not allowed in the text).')})
      .finally(function(){b.disabled=false});
    });
  }
  var pvt=document.querySelectorAll('[data-pv][role="tab"]');
  pvt.forEach(function(t){t.addEventListener('click',function(){
    pvt.forEach(function(x){x.setAttribute('aria-selected',x===t?'true':'false')});
    document.querySelectorAll('.pv-panel').forEach(function(p){p.hidden=p.dataset.pv!==t.dataset.pv;if(!p.hidden)p.querySelectorAll('.rv-img').forEach(function(f){f.classList.add('in')})});
  })});
  var aet=document.querySelectorAll('[data-ae][role="tab"]');
  aet.forEach(function(t){t.addEventListener('click',function(){
    aet.forEach(function(x){x.setAttribute('aria-selected',x===t?'true':'false')});
    document.querySelectorAll('.aepanel').forEach(function(p){p.hidden=p.dataset.ae!==t.dataset.ae});
  })});


  /* COROLLA: tre versioni, stesse due viste */
  var ct=document.querySelectorAll('[data-c][role="tab"]');
  var cnote={base:['La seduta poggia su un anello di pietra, come un fiore sul suo vaso.','The seat rests on a stone ring, like a flower on its vase.'],guscio:['La pietra avvolge la seduta come un calice; i petali dello schienale sono arrotondati.','Stone wraps the seat like a chalice; the back petals are rounded.'],affilato:['Lo stesso guscio di pietra, con i petali dello schienale più slanciati e appuntiti.','The same stone shell, with slimmer, pointed back petals.']};
  ct.forEach(function(t){t.addEventListener('click',function(){
    ct.forEach(function(x){x.setAttribute('aria-selected',x===t?'true':'false')});
    var v=t.dataset.c;document.getElementById('c1').src=BASE+'img/corolla-'+v+'-1.webp';document.getElementById('c2').src=BASE+'img/corolla-'+v+'-2.webp';
    document.getElementById('c-note').textContent=TX(cnote[v][0],cnote[v][1]);
  })});
  /* pavimento su misura: si sceglie la pietra, cambia solo l'immagine del listello (stessa stanza, stessa vista) */
  (function(){var im=document.getElementById('lp-img'),box=document.getElementById('lapisilva');if(!im||!box)return;
    var st={posa:'sparsi',pietra:'travertino',legno:'rovere'};
    function sel(a,v){box.querySelectorAll('button[data-'+a+']').forEach(function(x){x.setAttribute('aria-selected',x.getAttribute('data-'+a)===v?'true':'false')})}
    function mostra(){var u=BASE+'img/lapisilva-'+st.posa+'-'+(st.legno!=='rovere'?st.legno:st.pietra)+'.webp';
      im.style.transition='opacity .25s';im.style.opacity='.35';var n=new Image();n.onload=function(){im.src=u;im.style.opacity='1'};n.src=u}
    ['posa','pietra','legno'].forEach(function(a){box.querySelectorAll('button[data-'+a+']').forEach(function(b){b.addEventListener('click',function(){
      st[a]=b.getAttribute('data-'+a);
      if(a==='pietra'&&st.pietra!=='travertino')st.legno='rovere';
      if(a==='legno'&&st.legno!=='rovere')st.pietra='travertino';
      sel('posa',st.posa);sel('pietra',st.pietra);sel('legno',st.legno);mostra()})})})})();
  var tabs=document.querySelectorAll('#serra .variants button');
  var p=[document.getElementById('p1'),document.getElementById('p2'),document.getElementById('p3')];
  var parts=['galleria','alto','dettaglio'];
  tabs.forEach(function(t){t.addEventListener('click',function(){
    tabs.forEach(function(x){x.setAttribute('aria-selected',x===t?'true':'false')});
    p.forEach(function(img,i){img.src=BASE+'img/'+t.dataset.v+'-'+parts[i]+'.webp'});
  })});
})();
