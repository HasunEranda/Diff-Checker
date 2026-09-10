import { SamplePreset } from '../types';

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'code-refactor',
    title: 'TypeScript Function Refactor',
    category: 'Code',
    description: 'Refactoring an authentication handler to use modern async/await and robust validation.',
    original: `function authenticateUser(req, callback) {
  // Legacy authentication handler
  var token = req.headers['authorization'];
  if (!token) {
    return callback(new Error("Missing authorization header"));
  }
  
  jwt.verify(token, "secret_key_123", function(err, decoded) {
    if (err) {
      console.log("Token verification failed: " + err.message);
      return callback(err);
    }
    
    database.findUser(decoded.userId, function(dbErr, user) {
      if (dbErr || !user) {
        return callback(new Error("User not found in system"));
      }
      return callback(null, user);
    });
  });
}`,
    modified: `export async function authenticateUser(req: Request): Promise<AuthUser> {
  // Modern secure authentication handler with async/await
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AuthenticationError("Invalid or missing Bearer authorization header");
  }

  const token = authHeader.replace('Bearer ', '').trim();
  const decoded = await verifyJwtToken(token, process.env.JWT_SECRET!);

  const user = await database.users.findUnique({
    where: { id: decoded.userId, isActive: true },
    select: { id: true, email: true, role: true, permissions: true }
  });

  if (!user) {
    throw new NotFoundError("Authenticated user record not found or inactive");
  }

  return user;
}`
  },
  {
    id: 'prose-edit',
    title: 'Editorial Article Review',
    category: 'Prose',
    description: 'Comparing a draft paragraph with an editor’s revised publication copy.',
    original: `The team worked really hard over the past two quarters to launch our brand new product. We had a lot of bugs in the beginning, but we managed to fix almost all of them. The speed of the app is pretty fast now and users seem to like the new user interface.

In conclusion, we think this release is going to be good for company sales and make our customers very happy in the future.`,
    modified: `Over the past two quarters, the engineering team executed an ambitious roadmap to unveil our flagship platform. While early alpha iterations revealed critical latency and state synchronization bottlenecks, rigorous end-to-end testing resolved these challenges ahead of schedule. Benchmarks demonstrate a 4.2x reduction in Time-to-Interactive, garnering strong positive reception from beta customers.

Consequently, this milestone positions our organization for scalable enterprise adoption and sustained quarterly growth.`
  },
  {
    id: 'json-config',
    title: 'Environment & Server Config',
    category: 'JSON',
    description: 'Detecting configuration changes between staging and production.',
    original: `{
  "appName": "PaymentGateway",
  "version": "1.2.0-beta.1",
  "environment": "staging",
  "port": 8080,
  "database": {
    "host": "staging-db.internal",
    "port": 5432,
    "maxConnections": 10,
    "ssl": false
  },
  "features": {
    "applePay": false,
    "cryptoPayments": false,
    "rateLimiting": true,
    "debugLogging": true
  },
  "allowedOrigins": [
    "http://localhost:3000",
    "https://staging.example.com"
  ]
}`,
    modified: `{
  "appName": "PaymentGateway",
  "version": "1.2.0",
  "environment": "production",
  "port": 3000,
  "database": {
    "host": "prod-db-primary.cloud.internal",
    "port": 5432,
    "maxConnections": 50,
    "ssl": true
  },
  "features": {
    "applePay": true,
    "cryptoPayments": false,
    "rateLimiting": true,
    "debugLogging": false
  },
  "allowedOrigins": [
    "https://app.example.com",
    "https://checkout.example.com"
  ]
}`
  },
  {
    id: 'markdown-notes',
    title: 'Markdown Release Notes',
    category: 'Markdown',
    description: 'Comparing changelog updates between versions.',
    original: `# Release v2.4.0
- Added initial support for exporting CSV files.
- Fixed bug where profile avatar was not loading on Safari.
- Known issue: Dark mode does not remember user preference.
- Deprecated: Legacy XML endpoints will be disabled next month.`,
    modified: `# Release v2.5.0
- Added high-performance CSV and XLSX data export with streaming support.
- Resolved profile avatar caching regression across WebKit browsers.
- Fixed: Dark mode preference now persists reliably across sessions.
- Added comprehensive audit log viewer for workspace administrators.
- Removed deprecated legacy XML endpoints (migrated fully to REST/JSON v2).`
  },
  {
    id: 'json-reordered-keys',
    title: 'JSON Key-Order Reorder Test',
    category: 'JSON',
    description: 'Identical JSON data with reordered keys. Toggle "Sort JSON" to eliminate false differences.',
    original: `{
  "userId": 1042,
  "role": "admin",
  "status": "active",
  "meta": {
    "ip": "192.168.1.1",
    "lastLogin": "2026-09-01T10:00:00Z",
    "device": "MacBook Pro"
  },
  "tags": ["core", "security"]
}`,
    modified: `{
  "status": "active",
  "userId": 1042,
  "tags": ["core", "security"],
  "meta": {
    "device": "MacBook Pro",
    "ip": "192.168.1.1",
    "lastLogin": "2026-09-01T10:00:00Z"
  },
  "role": "admin"
}`
  },
  {
    id: 'scale-stress-test',
    title: 'Scale Stress Test (3,000+ Lines)',
    category: 'Scale',
    description: '3,000+ lines of cluster telemetry data for testing virtualized DOM windowing and background Web Worker diffing.',
    original: (() => {
      const lines: string[] = [
        '// Large Scale Stress Test Configuration & Telemetry Log',
        '// Demonstrating 60 FPS Virtualized Windowing & Web Worker Diffing',
        'export const serverClusterConfig = ['
      ];
      for (let i = 1; i <= 3000; i++) {
        if (i % 70 === 0) {
          lines.push(`  { id: ${i}, node: "cluster-node-${i}", status: "provisioning", cpuUsage: 0.${(i % 50) + 10}, memoryMB: 4096, zone: "us-east-1a" },`);
        } else if (i % 45 === 0) {
          lines.push(`  { id: ${i}, node: "cluster-node-${i}", status: "legacy-active", retryCount: 3, latencyMs: 124 },`);
        } else {
          lines.push(`  { id: ${i}, node: "cluster-node-${i}", status: "healthy", port: 8080, activeConnections: ${(i * 3) % 500} },`);
        }
      }
      lines.push('];');
      return lines.join('\n');
    })(),
    modified: (() => {
      const lines: string[] = [
        '// Large Scale Stress Test Configuration & Telemetry Log',
        '// Demonstrating 60 FPS Virtualized Windowing & Web Worker Diffing',
        'export const serverClusterConfig = ['
      ];
      for (let i = 1; i <= 3000; i++) {
        if (i % 70 === 0) {
          lines.push(`  { id: ${i}, node: "cluster-node-${i}", status: "ready-online", cpuUsage: 0.${(i % 50) + 25}, memoryMB: 8192, zone: "us-east-1a" },`);
        } else if (i % 45 === 0) {
          // line removed
        } else if (i % 120 === 0) {
          lines.push(`  { id: ${i}, node: "cluster-node-${i}", status: "healthy", port: 8080, activeConnections: ${(i * 3) % 500} },`);
          lines.push(`  { id: "hotfix-${i}", node: "cluster-node-${i}-replica", status: "promoted", trafficPercent: 100 },`);
        } else {
          lines.push(`  { id: ${i}, node: "cluster-node-${i}", status: "healthy", port: 8080, activeConnections: ${(i * 3) % 500} },`);
        }
      }
      lines.push('];');
      return lines.join('\n');
    })()
  }
];
