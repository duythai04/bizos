export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE";

export type HttpQueryValue =
  | string
  | number
  | boolean
  | null
  | undefined;

export type HttpQueryParams = Record<
  string,
  HttpQueryValue | readonly HttpQueryValue[]
>;

export interface HttpRequestOptions {
  params?: HttpQueryParams;
  signal?: AbortSignal;
  accessToken?: string;
}

export interface HttpRequestConfig<TBody = unknown>
  extends HttpRequestOptions {
  method: HttpMethod;
  url: string;
  data?: TBody;
}