// Redirects old datatech.com.ar (ASP) addresses that carry a ?Cod= query string,
// which public/_redirects cannot match. Everything else is served from public/.
// Old product pages go to the Soluciones section; old news items go to the home page.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.toLowerCase();
    let to = null;
    if (path === '/producto_detalle.asp') to = '/#soluciones';
    else if (path === '/novedades_detalle.asp') to = '/';
    if (to) return Response.redirect(new URL(to, url.origin).toString(), 301);
    return env.ASSETS.fetch(request);
  },
};
