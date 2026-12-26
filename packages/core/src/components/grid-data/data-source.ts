import type { GridDataQuery, GridDataResult, GridDataSource } from './types.js';

export interface RestDataSourceConfig<T> {
  url: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  fetchImpl?: typeof fetch;
  /** Optional custom request builder (overrides default query-string serialization). */
  buildRequest?: (query: GridDataQuery) => { url: string; init: RequestInit };
  /** Maps the parsed JSON payload into a `GridDataResult<T>`. */
  transformResponse?: (payload: unknown, query: GridDataQuery) => GridDataResult<T>;
}

/**
 * Creates a `GridDataSource` backed by a REST API endpoint.
 * Default query serialization sends `offset`, `limit`, `page`, `pageSize`,
 * `search`, `sort` (JSON), and `filters` (JSON).
 */
export function createRestDataSource<T>(config: RestDataSourceConfig<T>): GridDataSource<T> {
  const fetchFn = config.fetchImpl ?? globalThis.fetch;

  return async (query, signal) => {
    let url = config.url;
    let init: RequestInit;

    if (config.buildRequest) {
      const built = config.buildRequest(query);
      url = built.url;
      init = { ...built.init, signal };
    } else if ((config.method ?? 'GET') === 'POST') {
      init = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...config.headers },
        body: JSON.stringify(query),
        signal,
      };
    } else {
      const params = new URLSearchParams();
      params.set('page', String(query.page));
      params.set('pageSize', String(query.pageSize));
      params.set('offset', String(query.offset));
      params.set('limit', String(query.limit));
      if (query.search) params.set('search', query.search);
      if (query.sort.length > 0) params.set('sort', JSON.stringify(query.sort));
      if (query.filters.length > 0) params.set('filters', JSON.stringify(query.filters));
      const sep = url.includes('?') ? '&' : '?';
      url = `${url}${sep}${params.toString()}`;
      init = { method: 'GET', headers: config.headers, signal };
    }

    const res = await fetchFn(url, init);
    if (!res.ok) {
      throw new Error(`REST request failed with status ${res.status}`);
    }
    const payload: unknown = await res.json();

    if (config.transformResponse) {
      return config.transformResponse(payload, query);
    }

    if (Array.isArray(payload)) {
      return { rows: payload as T[], hasMore: payload.length >= query.limit };
    }
    const obj = payload as {
      rows?: T[];
      items?: T[];
      data?: T[];
      total?: number;
      totalCount?: number;
      hasMore?: boolean;
    };
    const rows = obj.rows ?? obj.items ?? obj.data ?? [];
    const totalCount = obj.totalCount ?? obj.total;
    const hasMore =
      obj.hasMore ??
      (totalCount !== undefined ? query.offset + rows.length < totalCount : rows.length >= query.limit);
    return { rows, totalCount, hasMore };
  };
}

export interface GraphQLDataSourceConfig<T> {
  endpoint: string;
  query: string;
  headers?: Record<string, string>;
  fetchImpl?: typeof fetch;
  /** Maps `GridDataQuery` into GraphQL `variables`. */
  buildVariables?: (query: GridDataQuery) => Record<string, unknown>;
  /** Extracts `GridDataResult<T>` from the GraphQL `data` object. */
  extractResult: (data: Record<string, unknown>, query: GridDataQuery) => GridDataResult<T>;
}

/**
 * Creates a `GridDataSource` backed by a GraphQL endpoint.
 */
export function createGraphQLDataSource<T>(config: GraphQLDataSourceConfig<T>): GridDataSource<T> {
  const fetchFn = config.fetchImpl ?? globalThis.fetch;

  return async (query, signal) => {
    const variables = config.buildVariables
      ? config.buildVariables(query)
      : {
          offset: query.offset,
          limit: query.limit,
          page: query.page,
          pageSize: query.pageSize,
          search: query.search || undefined,
          sort: query.sort,
          filters: query.filters,
        };

    const res = await fetchFn(config.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...config.headers },
      body: JSON.stringify({ query: config.query, variables }),
      signal,
    });

    if (!res.ok) {
      throw new Error(`GraphQL request failed with status ${res.status}`);
    }

    const json = (await res.json()) as {
      data?: Record<string, unknown>;
      errors?: ReadonlyArray<{ message: string }>;
    };

    if (json.errors?.length) {
      throw new Error(json.errors.map((e) => e.message).join('; '));
    }

    return config.extractResult(json.data ?? {}, query);
  };
}
