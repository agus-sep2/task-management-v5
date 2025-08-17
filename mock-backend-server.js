const http = require('http');
const url = require('url');

const port = 8080;
const host = '0.0.0.0';

// Mock database
const users = [];
const tasks = [];
let userIdCounter = 1;
let taskIdCounter = 1;

// Helper function to send JSON response
function sendJSON(res, statusCode, data, req) {
  const origin = req.headers.origin;
  const allowedOrigins = [
    'https://5173-isanw5jgifaog0zeolcdv-6532622b.e2b.dev',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
  ];
  
  let corsOrigin = '*';
  if (origin && allowedOrigins.includes(origin)) {
    corsOrigin = origin;
  }
  
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400'
  });
  res.end(JSON.stringify(data));
}

// Helper function to get request body
function getRequestBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        resolve({});
      }
    });
  });
}

// Helper function to generate JWT token (mock)
function generateToken(user) {
  return `mock-token-${user.id}-${Date.now()}`;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  console.log(`${method} ${pathname}`);

  // Handle preflight CORS requests
  if (method === 'OPTIONS') {
    const origin = req.headers.origin;
    const allowedOrigins = [
      'https://5173-isanw5jgifaog0zeolcdv-6532622b.e2b.dev',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:3000',
    ];
    
    let corsOrigin = '*';
    if (origin && allowedOrigins.includes(origin)) {
      corsOrigin = origin;
    }
    
    res.writeHead(200, {
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Max-Age': '86400'
    });
    res.end();
    return;
  }

  // Health check
  if (pathname === '/health') {
    sendJSON(res, 200, { status: 'ok', message: 'Mock server is running' }, req);
    return;
  }

  // Register endpoint
  if (pathname === '/api/v1/auth/register' && method === 'POST') {
    const body = await getRequestBody(req);
    const { name, email, password } = body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      sendJSON(res, 409, { error: 'Email already exists' }, req);
      return;
    }

    // Create new user
    const user = {
      id: userIdCounter++,
      name,
      email,
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    users.push(user);

    const token = generateToken(user);
    sendJSON(res, 201, {
      access_token: token,
      user: user
    }, req);
    return;
  }

  // Login endpoint
  if (pathname === '/api/v1/auth/login' && method === 'POST') {
    const body = await getRequestBody(req);
    const { email, password } = body;

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      sendJSON(res, 401, { error: 'Invalid credentials' }, req);
      return;
    }

    const token = generateToken(user);
    sendJSON(res, 200, {
      access_token: token,
      user: user
    }, req);
    return;
  }

  // Get user profile endpoint
  if (pathname === '/api/v1/auth/me' && method === 'GET') {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
      sendJSON(res, 401, { error: 'Unauthorized' }, req);
      return;
    }

    // Mock user data
    const user = {
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    sendJSON(res, 200, user, req);
    return;
  }

  // Get tasks endpoint
  if (pathname === '/api/v1/tasks' && method === 'GET') {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
      sendJSON(res, 401, { error: 'Unauthorized' }, req);
      return;
    }

    sendJSON(res, 200, {
      tasks: tasks,
      total: tasks.length,
      page: 1,
      limit: 10
    }, req);
    return;
  }

  // Create task endpoint
  if (pathname === '/api/v1/tasks' && method === 'POST') {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
      sendJSON(res, 401, { error: 'Unauthorized' }, req);
      return;
    }

    const body = await getRequestBody(req);
    const { title, description, status } = body;

    const task = {
      id: taskIdCounter++,
      user_id: 1, // Mock user id
      title,
      description: description || '',
      status: status || 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    tasks.push(task);
    sendJSON(res, 201, task, req);
    return;
  }

  // OAuth Google redirect
  if (pathname === '/api/v1/auth/oauth/google' && method === 'GET') {
    // Mock OAuth redirect - just return error for now
    sendJSON(res, 400, { error: 'redirect_uri_mismatch', message: 'OAuth not properly configured in mock server' }, req);
    return;
  }

  // 404 for unknown endpoints
  sendJSON(res, 404, { error: 'Not Found' }, req);
});

server.listen(port, host, () => {
  console.log(`Mock backend server running on http://${host}:${port}`);
  console.log('Available endpoints:');
  console.log('- POST /api/v1/auth/register');
  console.log('- POST /api/v1/auth/login');
  console.log('- GET /api/v1/auth/me');
  console.log('- GET /api/v1/tasks');
  console.log('- POST /api/v1/tasks');
  console.log('- GET /health');
});