import { ALL_BRANDS } from './brands';
import { PROXY_CLIENTS } from './clients';
import { PROTOCOLS } from './protocols';
import { NETWORK_LINES } from './networks';

export function buildEntityGraph() {
  return {
    brandCount: ALL_BRANDS.length,
    clientCount: PROXY_CLIENTS.length,
    protocolCount: PROTOCOLS.length,
    networkLineCount: NETWORK_LINES.length,
    brands: ALL_BRANDS.map((b) => ({
      id: `brand:${b.id}`,
      name: b.name,
      url: `/brands/${b.slug}/`,
      status: b.status,
      protocols: b.protocols,
      lineTypes: b.lineTypes,
    })),
    clients: PROXY_CLIENTS.map((c) => ({
      id: `client:${c.id}`,
      name: c.name,
      url: `/clients/${c.slug}/`,
      platforms: c.platforms,
      protocols: c.protocols,
    })),
  };
}
