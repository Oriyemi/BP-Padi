
import { auth } from '../../../../lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';

const handlers = toNextJsHandler(auth);

const allowedOrigins = [
  'http://localhost:8081',
  'http://127.0.0.1:8081',
];

function addCorsHeaders(
  response: Response,
  origin: string | null,
): Response {
  const headers = new Headers(response.headers);

  if (origin && allowedOrigins.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Credentials', 'true');
    headers.set(
      'Access-Control-Allow-Methods',
      'GET, POST, OPTIONS',
    );
    headers.set(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization',
    );
    headers.set('Access-Control-Max-Age', '86400');
    headers.append('Vary', 'Origin');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function GET(request: Request) {
  const response = await handlers.GET(request);

  return addCorsHeaders(
    response,
    request.headers.get('origin'),
  );
}

export async function POST(request: Request) {
  const response = await handlers.POST(request);

  return addCorsHeaders(
    response,
    request.headers.get('origin'),
  );
}

export async function OPTIONS(request: Request) {
  const origin = request.headers.get('origin');

  if (!origin || !allowedOrigins.includes(origin)) {
    return new Response(null, { status: 403 });
  }

  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers':
        request.headers.get('access-control-request-headers') ||
        'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    },
  });
}
