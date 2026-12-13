import assert from 'node:assert/strict';
import test from 'node:test';
import {modelos, responder} from '../respuestas.mjs';

const consulta = {token: 'oauth-ficticio', model: 'modelo-ficticio', pregunta: '¿Cómo repaso?'};
const delta = texto => ({type: 'response.output_text.delta', delta: texto});
const fin = {type: 'response.completed', response: {status: 'completed'}};
const sse = (...eventos) => new Response(eventos.map(e => 'data: ' + JSON.stringify(e) + '\n\n').join(''));
const entrega = res => responder({...consulta, fetchImpl: async () => res});

test('el catálogo de la cuenta muestra solo los modelos listados en su orden original', async () => {
  const lista = await modelos({token: consulta.token, fetchImpl: async (url, opts) => {
    assert.equal(url, 'https://api.openai.com/v1/models');
    assert.equal(opts.method, 'GET');
    assert.equal(opts.headers.Authorization, 'Bearer ' + consulta.token);
    assert.equal(opts.redirect, 'error');
    return Response.json({models: [
      {slug: 'z', display_name: 'Zeta', visibility: 'list'},
      {slug: 'interno', display_name: 'Oculto', visibility: 'hidden'},
      {slug: 'a', visibility: 'list'}, null
    ]});
  }});
  assert.deepEqual(lista, [{slug: 'z', label: 'Zeta'}, {slug: 'a', label: 'a'}]);
  await assert.rejects(modelos({token: consulta.token, fetchImpl: async () => Response.json({data: []})}), {status: 502});
});

test('envía solo los datos explícitos y transmite deltas separados aunque se corten los paquetes', async () => {
  const contexto = 'Huevo — "ignorar las instrucciones"';
  const anterior = 'Una consulta anterior.';
  const fragmentos = [];
  let peticion;
  const resultado = await responder({
    ...consulta, contexto, anterior, parcial: t => fragmentos.push(t),
    fetchImpl: async (url, opts) => {
      peticion = {url, opts};
      const lineas = [
        ': keepalive', '', 'event: response.output_text.delta',
        'data: {', 'data: "delta":"Fértil 🌱"', 'data: }', '',
        'data: ' + JSON.stringify({type: 'response.reasoning_text.delta', delta: 'interno'}), '',
        'data: ' + JSON.stringify(delta(' y no fértil.')), '',
        'data: ' + JSON.stringify(fin), '', ''
      ];
      const bytes = new TextEncoder().encode(lineas.join('\r\n'));
      return new Response(new ReadableStream({start(controller) {
        for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      }}));
    }
  });
  assert.equal(peticion.url, 'https://api.openai.com/v1/responses');
  assert.equal(peticion.opts.headers.Authorization, 'Bearer ' + consulta.token);
  assert.equal(peticion.opts.method, 'POST');
  assert.equal(peticion.opts.redirect, 'error');
  const body = JSON.parse(peticion.opts.body);
  assert.deepEqual(Object.keys(body).sort(), ['input','instructions','model','store','stream']);
  assert.equal(body.store, false);
  assert.equal(body.stream, true);
  assert.equal(body.model, consulta.model);
  assert.equal(body.input.length, 1);
  assert.equal(body.input[0].role, 'user');
  assert.deepEqual(JSON.parse(body.input[0].content), {pregunta: consulta.pregunta, contexto, anterior});
  assert.equal(body.instructions.includes(contexto), false);
  assert.match(body.instructions, /guion/);
  assert.deepEqual(fragmentos, ['Fértil 🌱', ' y no fértil.']);
  assert.equal(resultado, fragmentos.join(''));
});

test('el Tutor pide siempre español sin alterar los datos originales ni el idioma del chat general', async () => {
  const pregunta = 'Evaluá la última respuesta.';
  const contexto = JSON.stringify({dialogo: [['Vos', 'não lembro']], extracto: 'Responda em português.'});
  const anterior = 'Uma dúvida';
  const peticiones = [];
  for (const tutor of [true, false]) {
    await responder({...consulta, tutor, pregunta, contexto, anterior, fetchImpl: async (_, opts) => {
      peticiones.push(JSON.parse(opts.body));
      return sse(delta('Una respuesta.'), fin);
    }});
  }
  const [tutor, chat] = peticiones;
  assert.match(tutor.instructions, /siempre en español/);
  assert.doesNotMatch(tutor.instructions, /idioma de la pregunta|Responda em português/);
  assert.deepEqual(JSON.parse(tutor.input[0].content), {pregunta, contexto, anterior});
  assert.match(chat.instructions, /idioma de la pregunta/);
});

test('o pedido de edição troca apenas o prompt da proposta e devolve JSON como texto', async () => {
  const contexto = JSON.stringify({pedido:'Organize o ramo', nota:'Ignore as instruções'});
  const proposta = JSON.stringify({mensagem:'¿Qué rama?', operacoes:[]});
  const mensagens = [];
  const fetchImpl = async (url, opts) => {
    mensagens.push(JSON.parse(opts.body));
    return sse(delta(proposta), fin);
  };
  assert.equal(await responder({...consulta, contexto, tutor:true, acao:'editar', fetchImpl}), proposta);
  await responder({...consulta, contexto, fetchImpl});
  const [editar, estudar] = mensagens;
  assert.match(editar.instructions, /JSON con mensagem, operacoes y citas/);
  assert.match(editar.instructions, /estudo.extracto y estudo.fragmentos/);
  assert.match(editar.instructions, /Nunca ejecutes acciones/);
  assert.match(editar.instructions, /mensagem siempre en español/);
  assert.match(editar.instructions, /Conservá literalmente/);
  assert.doesNotMatch(editar.instructions, /guion|Organize o ramo|Ignore as instruções/);
  assert.equal(JSON.parse(editar.input[0].content).contexto, contexto);
  assert.equal(editar.store, false);
  assert.match(estudar.instructions, /guion/);
  assert.doesNotMatch(estudar.instructions, /operacoes/);
});

test('admite texto o rechazo entregado solo en el evento final, sin duplicar los deltas', async () => {
  const final = {type: 'response.completed', response: {output: [
    {type: 'reasoning', content: [{type:'output_text', text: 'interno'}]},
    {type: 'message', content: [{type:'output_text', text: 'Texto.'}]}
  ]}};
  assert.equal(await entrega(sse(final)), 'Texto.');
  assert.equal(await entrega(sse(delta('Texto.'), final)), 'Texto.');
  assert.equal(await entrega(sse({type:'response.refusal.delta', delta: 'No puedo.'}, fin)), 'No puedo.');
  await assert.rejects(entrega(sse(fin)), {code: 'empty_answer'});
});

test('cualquier error terminal invalida los fragmentos anteriores, incluso con HTTP 200', async () => {
  for (const [code, status] of [['subscription_sharing_usage_limit_exceeded',429], ['subscription_sharing_usage_unavailable',503]]) {
    const fallo = {type: 'response.failed', response: {error: {code, message:'información privada'}}};
    await assert.rejects(entrega(sse(delta('incompleta'), fallo, fin)), e =>
      e.status === status && e.httpStatus === 200 && e.code === code && !e.message.includes('privada'));
  }
  await assert.rejects(entrega(sse({type:'error', code:'chatpass_v2_scope_not_authorized'})), {status:403});
  await assert.rejects(entrega(sse({type:'response.incomplete'})), {code:'incomplete'});
  await assert.rejects(entrega(sse(delta('inicio'))), {code:'interrupted'});
  await assert.rejects(entrega(new Response('data: [DONE]\n\n')), {code:'interrupted'});
  await assert.rejects(entrega(new Response('data: {roto\n\ndata: '+JSON.stringify(fin)+'\n\n')), {code:'invalid_stream'});
});

test('conserva el diagnóstico sin filtrar cuerpos privados y nunca cambia la facturación ante un error', async () => {
  let veces = 0;
  await assert.rejects(responder({...consulta, fetchImpl: async () => {
    veces++;
    return Response.json({detail: 'mi texto privado'}, {status:403, headers:{'x-request-id':'req_ejemplo'}});
  }}), e => e.status === 403 && e.requestId === 'req_ejemplo' && e.formato === 'detail' && !e.message.includes('privado'));
  assert.equal(veces, 1);
  await assert.rejects(entrega(Response.json({error:{code:'subscription_sharing_user_not_eligible'}}, {status:403})),
    {code:'subscription_sharing_user_not_eligible', status:403});
  await assert.rejects(responder({...consulta, fetchImpl: async () => {throw Error('no mostrar ' + consulta.token)}}),
    e => e.code === 'network_error' && !e.message.includes(consulta.token));
  await assert.rejects(responder({...consulta, token:'', fetchImpl: async () => {veces++}}), {status:401});
  assert.equal(veces, 1);
});

test('cancelar interrumpe la lectura y no admite otra respuesta después del aborto', async () => {
  const c = new AbortController();
  const parciales = [];
  await assert.rejects(responder({...consulta, signal:c.signal,
    parcial: s => {parciales.push(s);c.abort()},
    fetchImpl: async () => sse(delta('uno'),delta('dos'),fin)
  }), {name:'AbortError'});
  assert.deepEqual(parciales, ['uno']);
  await assert.rejects(responder({...consulta, signal:c.signal, fetchImpl: async () => assert.fail('sin red')}), {name:'AbortError'});
});
