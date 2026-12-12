import { Injectable } from '@nestjs/common';

export type UpstreamService = 'catalog' | 'orders';

export interface UpstreamReply {
  status: number;
  body: unknown;
}

/** Query parameters for an upstream call; entries whose value is undefined are left out. */
export type UpstreamQuery = Readonly<Record<string, string | undefined>>;

/** Builds the upstream path: each segment encoded, joined with / after a leading /, then the query (if any entry is left). */
export function buildUpstreamPath(path: readonly string[], query?: UpstreamQuery): string {
  const pathname = '/' + path.map((segment) => encodeURIComponent(segment)).join('/');
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.append(key, value);
  }
  const search = params.toString();
  return search ? `${pathname}?${search}` : pathname;
}

/** Forwards a request to one of the services behind the gateway. Tests replace it with a fake. */
export abstract class UpstreamClient {
  abstract forward(service: UpstreamService, method: string, path: string, body?: unknown): Promise<UpstreamReply>;

  /** Builds the upstream path from segments and a query object, then forwards the request. */
  send(
    service: UpstreamService,
    method: string,
    path: readonly string[],
    options?: { query?: UpstreamQuery; body?: unknown },
  ): Promise<UpstreamReply> {
    return this.forward(service, method, buildUpstreamPath(path, options?.query), options?.body);
  }
}

const DEFAULT_URLS: Record<UpstreamService, string> = {
  catalog: 'http://localhost:3001',
  orders: 'http://localhost:3002',
};

/** Service addresses come from CATALOG_URL and ORDERS_URL. A service that does not answer gives 502. */
@Injectable()
export class HttpUpstreamClient extends UpstreamClient {
  private readonly urls: Record<UpstreamService, string> = {
    catalog: (process.env.CATALOG_URL ?? DEFAULT_URLS.catalog).replace(/\/+$/, ''),
    orders: (process.env.ORDERS_URL ?? DEFAULT_URLS.orders).replace(/\/+$/, ''),
  };

  async forward(service: UpstreamService, method: string, path: string, body?: unknown): Promise<UpstreamReply> {
    let res: Response;
    try {
      res = await fetch(`${this.urls[service]}${path}`, {
        method,
        headers: body === undefined ? undefined : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      return { status: 502, body: { message: `${service} service is unreachable` } };
    }
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  }
}
