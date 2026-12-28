// Pasa cada visita, tal como llega, al Worker que tiene el sitio. No guarda ni cambia nada.
//
// Cuando haya dominio propio, para que los links viejos sigan andando se reemplaza por:
//   const { pathname, search } = new URL(request.url);
//   return Response.redirect("https://poramoralartebb.com" + pathname + search, 301);
const puente = {
  fetch(request, env) {
    return env.SITIO.fetch(request);
  },
};

export default puente;
