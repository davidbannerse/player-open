import {getAssetFromKV} from '@cloudflare/kv-asset-handler';

addEventListener('fetch', (event) => {
  event.respondWith(handleEvent(event));
});

const servedExtensions = ['js', 'map', 'css', 'ico', 'svg', 'png', 'jpg', 'gif', 'txt', 'json'];

async function handleEvent(event) {
  let options = {
    cacheControl: {
      bypassCache: DEBUG,
      browserTTL: CACHE_TTL,
      edgeTTL: CACHE_TTL,
    }
  };

  let response;

  try {
    const url = new URL(event.request.url);
    const {pathname} = url;
    const extension = pathname.split('.').pop().toLowerCase();

    if (pathname === '/manifest.json' && event.request.method === 'GET') {
      response = await responseSiteManifest(event, url);
    } else if (servedExtensions.indexOf(extension) !== -1) {
      const content = await getAssetFromKV(event, options);
      response = new Response(content.body, content);
    } else {
      response = await responseIndex(event);
    }
  } catch (e) {
    let message = 'Unexpected error';
    if (DEBUG) {
      message = e.message || e.toString();
    }

    response = new Response(message, {status: 500});
  }

  return response;
}

async function responseSiteManifest(event, url) {
  const manifestData = {
      "name": "Bannerse Player",
      "short_name": "Bannerse Player",
      "description": "Interactive streaming player application",
      "version": "2.0.0",
      "start_url": "/",
      "display": "standalone",
      "background_color": "#323131",
      "theme_color": "#29007c",
      "orientation": "portrait",
      "scope": "/",
      "icons": [
        {
          "src": "favicon.png",
          "sizes": "any",
          "type": "image/png",
          "purpose": "any maskable"
        },
        {
          "src": "favicon.ico",
          "sizes": "16x16 32x32 48x48",
          "type": "image/x-icon"
        }
      ],
      "categories": [
        "entertainment",
        "multimedia"
      ],
      "lang": "en-US",
      "dir": "ltr"
    }
  ;

  // Get start_url from query parameter
  const startUrl = url.searchParams.get('start_url');

  // Modify the manifest with the provided start_url
  if (startUrl) {
    manifestData.start_url = `/${startUrl}`;
  }

  return new Response(JSON.stringify(manifestData), {
    headers: {'Content-Type': 'application/json'},
  });
}

async function responseIndex(event) {
  const fileResponse = await getAssetFromKV(event, {
    mapRequestToAsset: (req) => new Request(`${new URL(req.url).origin}/index.html`, req),
  });

  return new Response(fileResponse.body, {
    ...fileResponse,
    status: 200,
  });
}
