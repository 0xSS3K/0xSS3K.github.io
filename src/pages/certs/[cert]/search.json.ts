import type { APIRoute } from 'astro';
import { getCerts, getCert } from '../../../lib/certs';
import { buildSearchIndex } from '../../../lib/search-index';

// One static search index per notes section: /certs/<cert>/search.json.
export async function getStaticPaths() {
  return (await getCerts()).map((cert) => ({ params: { cert: cert.slug } }));
}

export const GET: APIRoute = async ({ params }) => {
  const cert = (await getCert(params.cert!))!;
  return new Response(JSON.stringify(buildSearchIndex(cert)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
