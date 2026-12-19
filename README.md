# datatech.com.ar

Sitio web de Datatech S.A., software de gestión para instituciones de salud.

Es un sitio estático, sin dependencias: HTML, una hoja de estilos, un script chico y fuentes propias.
La página principal tiene todas las secciones (Funcionalidades, Productos, Soporte técnico, Soluciones,
Clientes, Implementación y Contacto). Aparte están "Trabaje con nosotros" y la página de error 404.

## Estructura

```
src/pages/        una página por archivo: un comentario con los datos de la página (JSON) y después su contenido
  index.html      página principal
  trabaje.html    Trabaje con nosotros
  404.html        página no encontrada
src/partials/     partes comunes: head, encabezado y pie
build.mjs         arma cada página, agrega los datos para buscadores y escribe public/, sitemap.xml, llms.txt
public/           el sitio listo para publicar (lo genera build.mjs, junto con los archivos fijos)
  assets/site.css   estilos
  assets/site.js    menú del celular, pestañas de productos y envío de formularios
  assets/brand/     logos
  assets/fonts/     Outfit y Hanken Grotesk
  _headers          encabezados de seguridad y caché
  _redirects        direcciones viejas (.asp) a la página nueva
worker.js         redirecciones de direcciones viejas con ?Cod= (solo Cloudflare)
tools/            check-page.mjs (revisa una página), indexnow.mjs (avisa a Bing de cambios)
```

## Cambiar un texto

1. Abrir `src/pages/index.html` (o la página que corresponda) y cambiar el texto.
2. Si se cambia el teléfono, la dirección o el enlace al certificado ISO, va en `CONFIG`, al principio de `build.mjs`.
3. Regenerar el sitio y revisarlo:

```
node tools/check-page.mjs src/pages/index.html   # revisa la página
node build.mjs                                   # regenera public/
cd public && python3 -m http.server 4300         # vista previa en http://localhost:4300
```

4. Publicar el contenido de `public/` en el hosting.

## Formularios

Los formularios de contacto y "Trabaje con nosotros" envían los mensajes a info@datatech.com.ar
a través de [Web3Forms](https://web3forms.com). La clave está en `FORM_KEY`, al principio de
`public/assets/site.js`. Los mensajes llegan a la dirección con la que se creó esa clave.

## Para revisar antes de publicar en datatech.com.ar

- El enlace "Ver certificado" apunta al PDF que está en el servidor viejo. Si el dominio pasa al sitio
  nuevo, conviene copiar el PDF a `public/` y actualizar `CONFIG.isoCert` en `build.mjs`.
- `public/_headers` deja fuera de los buscadores solo la copia de prueba (datatech.matiasd.com).
  Con el dominio definitivo, verificar que `https://www.datatech.com.ar/` no devuelva `x-robots-tag: noindex`.
- Después de publicar, se puede avisar a Bing con `node tools/indexnow.mjs`.
