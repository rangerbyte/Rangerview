/* Rangerviewer · service worker para usar la aplicación sin conexión.
   Va en el servidor junto al HTML de la aplicación (misma carpeta).

   · La página: primero la red (así siempre llega la última versión) y, si no hay
     cobertura, la copia guardada.
   · Librerías y fuentes (jsDelivr, cdnjs, Google Fonts): primero la copia guardada, que
     no cambian; si aún no está, se descarga y se guarda.
   · Todo lo demás (mosaicos de mapas, WMS, SIGPAC, rutas…) pasa sin tocarlo: los mapas
     sin conexión ya los guarda la propia aplicación en su base de datos. */
/* La versión de la app (la misma que RV_VERSION en el HTML). Al cambiarla, la caché
   tiene otro nombre: el worker nuevo borra la vieja al activarse y la tablet descarga
   la versión nueva entera. */
const VERSION='2.3.2';
const CACHE='rangerviewer-'+VERSION;
/* Lo recibido por «Compartir» (ver más abajo) espera aquí a que la página lo recoja */
const COMPARTIDO='rangerviewer-compartido';
const LIBS=/^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install',()=>self.skipWaiting());
/* Sólo se borran las versiones viejas de esta app: las cachés «inv-…» son los mapas del
   inventario, y en el mismo servidor puede haber cachés de otras aplicaciones. */
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(ks=>Promise.all(ks.filter(k=>k.startsWith('rangerviewer-') && k!==CACHE && k!==COMPARTIDO).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

/* La página le pasa sus propias direcciones (ella misma, scripts y hojas de estilo) en
   cuanto el worker está listo: así queda todo guardado desde la primera apertura. */
self.addEventListener('message',e=>{
  const urls=(e.data&&e.data.cachear)||[];
  /* La dirección de la página de la app, para volver a ella tras recibir algo compartido
     (el archivo no tiene por qué llamarse index.html en el servidor) */
  if(e.data && e.data.paginaApp)
    e.waitUntil(caches.open(COMPARTIDO).then(c=>c.put('meta/pagina',new Response(e.data.paginaApp))));
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(urls.map(u=>
    fetch(u,{cache:'no-cache'}).then(r=>{ if(r.ok||r.type==='opaque') return c.put(u,r); }).catch(()=>{})
  ))));
});

/* «Compartir» de Android (share_target de manifest.webmanifest): el sistema manda los
   archivos en un POST a ./?compartir=1. Se guardan en la caché COMPARTIDO y se abre la
   página con ?compartido=1, que los recoge y los importa como si se hubieran pegado. */
async function recibirCompartido(req){
  const c=await caches.open(COMPARTIDO);
  try{
    const fd=await req.formData();
    const archivos=fd.getAll('archivos').filter(f=>f && typeof f==='object' && 'name' in f);
    const lista=[];
    for(let i=0;i<archivos.length;i++){
      const f=archivos[i], clave='archivo/'+Date.now()+'_'+i;
      await c.put(clave,new Response(f,{headers:{'Content-Type':f.type||'application/octet-stream'}}));
      lista.push({clave:clave,nombre:f.name||('compartido_'+(i+1)),tipo:f.type||''});
    }
    const texto=[fd.get('enlace'),fd.get('texto')].filter(Boolean).join('\n');
    await c.put('meta/recibido',new Response(JSON.stringify({archivos:lista,texto:texto})));
  }catch(err){
    await c.put('meta/recibido',new Response(JSON.stringify({archivos:[],texto:'',error:String(err)})));
  }
  const pag=await c.match('meta/pagina');
  let destino=pag?await pag.text():new URL('./',req.url).href;
  destino+=(destino.indexOf('?')<0?'?':'&')+'compartido=1';
  return Response.redirect(destino,303);
}

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method==='POST' && new URL(req.url).searchParams.has('compartir')){
    e.respondWith(recibirCompartido(req));
    return;
  }
  if(req.method!=='GET') return;

  if(req.mode==='navigate'){
    e.respondWith(
      fetch(req).then(r=>{
        const copia=r.clone();
        caches.open(CACHE).then(c=>c.put(req.url.split('#')[0],copia));
        return r;
      }).catch(()=>caches.match(req.url.split('#')[0],{ignoreSearch:true})
        .then(r=>r||caches.match(req,{ignoreSearch:true})))
    );
    return;
  }

  if(LIBS.test(req.url)){
    e.respondWith(
      caches.match(req).then(r=>r||fetch(req).then(resp=>{
        const copia=resp.clone();
        caches.open(CACHE).then(c=>c.put(req,copia));
        return resp;
      }))
    );
  }
});
