// Somente o Site oficial autoriza um dispositivo. A volta é fixa, sem URL informada pelo cliente.
const destino='http://127.0.0.1:47831/sincronizar/volver';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const validacion=query.get('validacion'),estado=query.get('estado');
const valido=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const api='/api/mapas/vinculo/';
async function abrir(){
 if(window.top!==window.self||location.origin!=='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site'||
    !valido(validacion)||!valido(estado)||query.getAll('validacion').length!==1||query.getAll('estado').length!==1){
  $('conta').textContent='Comece pela edição do computador e escolha “Sincronizar com o site”.';
  return;
 }
 const voltar=$('voltar'),ok=$('aprovar');
 voltar.href=destino+'?cancelar=1';
 voltar.textContent='Cancelar e voltar ao computador';
 try{
  const res=await fetch(api+'estado',{cache:'no-store',redirect:'error'});
  if(res.status===401){
   const retorno='/mapa-vincular.html?'+new URLSearchParams({validacion,estado});
   $('login').href='/signin-with-chatgpt?return_to='+encodeURIComponent(retorno);
   $('login').hidden=false;
   $('conta').textContent='Entre na conta que você já usa para salvar seus mapas no site.';
   return;
  }
  if(!res.ok)throw Error();
  const {email}=await res.json();
  $('conta').textContent=email||'Conta conectada ao Atlas Viral';
  $('detalhes').hidden=ok.hidden=false;
 }catch{
  $('conta').textContent='Não foi possível verificar a conta. Confira sua conexão e recarregue a página.';
  return;
 }
 ok.onclick=async()=>{
  ok.disabled=true;
  $('aviso').textContent='';
  try{
   const res=await fetch(api+'autorizar',{method:'POST',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({validacion})});
   if(!res.ok)throw Error();
   const {codigo}=await res.json();
   if(!valido(codigo))throw Error();
   ok.textContent='Voltando ao Atlas…';
   location.replace(destino+'?'+new URLSearchParams({codigo,estado}));
  }catch{
   ok.disabled=false;
   $('aviso').textContent='Falha ao autorizar. Volte ao computador e tente novamente.';
  }
 };
}
void abrir();
