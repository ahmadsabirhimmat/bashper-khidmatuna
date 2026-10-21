require('dotenv').config();
// Express is the web server. It receives HTTP requests and sends JSON responses.
const express = require('express');
// cors decides which websites (admin and provider) are allowed to call this API from a browser.
const cors = require('cors');
// helmet adds safe default HTTP headers so the API is harder to misuse.
const helmet = require('helmet');
// morgan writes one log line for every request (method, path, status, time).
const morgan = require('morgan');

// connectDb opens the MongoDB connection used by every model.
const connectDb = require('./config/db');
// User is the accounts collection (admin, provider, and mobile users).
const User = require('./models/User');
// ensureAdminUser creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if one does not exist yet.
const ensureAdminUser = require('./utils/ensureAdminUser');
// ensureSiteContact inserts the default support-contact page when Mongo has none.
const { ensureSiteContact } = require('./controllers/siteContactController');
// These three insert the default privacy policy, terms of use, and Benawa University text.
const { ensurePolicy, ensureTerms, ensureBenawa } = require('./controllers/policyController');
// ensureCriticalContacts makes sure the 119 and 102 hotlines exist in Mongo.
const { ensureCriticalContacts } = require('./utils/criticalContactsStore');
// authRoutes handles register, login, OTP, password reset, Google sign-in, and account deletion.
const authRoutes = require('./routes/authRoutes');
// providerRoutes handles creating, listing, editing, deleting, and approving emergency contacts.
const providerRoutes = require('./routes/providerRoutes');
// directoryRoutes is the list the mobile app and the About page read.
const directoryRoutes = require('./routes/directoryRoutes');
// siteRoutes serves and updates the support contact block (phone, email, address).
const siteRoutes = require('./routes/siteRoutes');
// policyRoutes serves and updates privacy, terms, and the Benawa text.
const policyRoutes = require('./routes/policyRoutes');
// criticalContactRoutes lets an admin add, edit, and delete hotlines.
const criticalContactRoutes = require('./routes/criticalContactRoutes');
// usersRoutes lets an admin list and delete mobile-app users.
const usersRoutes = require('./routes/usersRoutes');
// callRoutes records a "Call" tap from the phone and lets an admin read or clear that log.
const callRoutes = require('./routes/callRoutes');
// csrfProtection blocks unsafe writes that do not send a valid CSRF token. getCsrfToken issues a new token.
const { csrfProtection, getCsrfToken } = require('./middleware/csrf');
// apiLimiter caps all traffic. csrfTokenLimiter caps token requests. writeLimiter caps create/update/delete calls.
const { apiLimiter, csrfTokenLimiter, writeLimiter } = require('./middleware/rateLimit');
// notFound answers unknown URLs with 404. errorHandler turns thrown errors into a JSON message.
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
// serveProviderImage sends a contact photo stored in Mongo (or, if missing, the file on disk).
const { serveProviderImage } = require('./controllers/mediaController');
// getMailConfig reads mail settings. getMailTransport picks Brevo, Resend, Gmail, or none. isOtpDevMode is true when codes are only printed in the log.
const { getMailConfig, getMailTransport, isOtpDevMode } = require('./utils/emailService');

// app is the Express application. Every route and middleware below is attached to it.
const app = express();
// PORT is the TCP port the API listens on. .env usually sets 4000. If it is missing, 3000 is used.
const PORT = process.env.PORT || 3000;

// Turn off ETags so Express does not answer with 304 Not Modified for JSON.
app.disable('etag');
// Stop browsers from caching API JSON. Image URLs under /uploads/ are left alone so photos can be cached.
app.use((req, res, next) => {
	// req.path is the URL path of this request, for example /api/auth/login or /uploads/photo.jpg.
	if (req.path.startsWith('/uploads/')) {
		return next();
	}
	// no-store tells the browser to ask the server again every time instead of reusing an old response.
	res.set('Cache-Control', 'no-store');
	next();
});

// Browser origins allowed when CLIENT_URL is not set. 5175/4175 are the admin app. 5176/4176 are the provider app.
const DEFAULT_ALLOWED_ORIGINS = [
	'http://localhost:5175',
	'http://localhost:4175',
	'http://localhost:5176',
	'http://localhost:4176',
];

// parseOrigins turns a comma-separated CLIENT_URL string into a clean list of origins.
const parseOrigins = (value) =>
	value
		.split(',')
		.map((origin) => origin.trim())
		.filter(Boolean);

// withLocalhostAliases adds the matching 127.0.0.1 URL for each localhost URL, and the other way around.
const withLocalhostAliases = (origins) => {
	// expanded is the set of origins we will actually allow, including the aliases.
	const expanded = new Set(origins);
	origins.forEach((origin) => {
		try {
			// url breaks one origin into protocol, hostname, and port so we can swap localhost and 127.0.0.1.
			const url = new URL(origin);
			if (url.hostname === 'localhost') {
				expanded.add(`${url.protocol}//127.0.0.1${url.port ? `:${url.port}` : ''}`);
			}
			if (url.hostname === '127.0.0.1') {
				expanded.add(`${url.protocol}//localhost${url.port ? `:${url.port}` : ''}`);
			}
		} catch (error) {
			// A bad origin string is skipped so one typo does not stop the server from starting.
			console.warn('Invalid CORS origin skipped:', origin, error.message);
		}
	});
	return Array.from(expanded);
};

// allowedOrigins is the final browser allowlist used by CORS and logged at startup in production.
const allowedOrigins = withLocalhostAliases(
	process.env.CLIENT_URL ? parseOrigins(process.env.CLIENT_URL) : DEFAULT_ALLOWED_ORIGINS
);

// isDev is true for local runs. It is false only when NODE_ENV is production (Render).
const isDev = process.env.NODE_ENV !== 'production';

// Production-only checks. Local development skips this whole block.
if (!isDev) {
	// trust proxy lets Express read the real client IP from Render's proxy, which rate limits need.
	app.set('trust proxy', 1);

	// Refuse to boot if the JWT signing secret is missing or still the sample placeholder.
	if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'change-me-in-production') {
		console.error('JWT_SECRET must be a strong unique value in production.');
		process.exit(1);
	}

	// Warn, but keep running, if OTP codes will be printed in logs instead of emailed.
	if (String(process.env.OTP_DEV_MODE || '').toLowerCase() === 'true') {
		console.warn(
			'OTP_DEV_MODE is true in production. OTP emails will print to logs instead of sending. Set OTP_DEV_MODE=false before going live.'
		);
	}

	// Warn if no browser sites were listed. Those sites will be blocked by CORS.
	if (!process.env.CLIENT_URL) {
		console.warn(
			'CLIENT_URL is empty. Set it to your live admin and provider origins, comma-separated, or browsers will be blocked by CORS.'
		);
	}
}

// resolveCorsOrigin decides, in production, whether the calling website may use this API.
// origin is the site making the request. callback tells the cors package to allow or reject it.
const resolveCorsOrigin = (origin, callback) => {
	// Requests with no Origin (mobile app, curl, server-to-server) are allowed.
	if (!origin) {
		return callback(null, true);
	}

	// A site that is already on the allowlist is allowed.
	if (allowedOrigins.includes(origin)) {
		return callback(null, true);
	}

	// In development, any localhost or 127.0.0.1 port is accepted and remembered for later requests.
	if (isDev) {
		try {
			const { protocol, hostname, port } = new URL(origin);
			if (['localhost', '127.0.0.1'].includes(hostname)) {
				// normalized stores the origin as localhost so both hostnames share one allowlist entry.
				const normalized = `${protocol}//localhost${port ? `:${port}` : ''}`;
				if (!allowedOrigins.includes(normalized)) {
					allowedOrigins.push(normalized);
				}
				return callback(null, true);
			}
		} catch (error) {
			console.warn('Unable to parse origin for CORS check:', origin, error.message);
		}
	}

	// message is the rejection reason logged and returned to the cors package.
	const message = `Origin ${origin} not allowed by CORS`;
	console.warn(message);
	return callback(new Error(message));
};

// Security headers. cross-origin lets the admin and provider sites display photos from this API.
// Content Security Policy is off because this server returns JSON, not HTML pages.
app.use(
	helmet({
		crossOriginResourcePolicy: { policy: 'cross-origin' },
		contentSecurityPolicy: false,
	})
);
// In development every origin is allowed. In production resolveCorsOrigin checks the allowlist.
// credentials lets browsers send cookies. allowedHeaders lists the headers the provider and admin apps send.
app.use(
	cors({
		origin: isDev ? true : resolveCorsOrigin,
		credentials: true,
		allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'Accept'],
	})
);
// Parse JSON bodies up to 10 MB (large enough for normal API payloads, not for photo uploads).
app.use(express.json({ limit: '10mb' }));
// Parse form fields sent as application/x-www-form-urlencoded.
app.use(express.urlencoded({ extended: true }));
// Count every request toward the general 15-minute limit.
app.use(apiLimiter);
// Require a CSRF token on writes. GET, HEAD, OPTIONS, /health, and /api/csrf-token are skipped inside this middleware.
app.use(csrfProtection);
// Count create, update, and delete requests toward a separate, tighter limit.
app.use(writeLimiter);
// Serve one contact photo by filename from MongoDB before the static folder is checked.
app.get('/uploads/:filename', serveProviderImage);
// Fallback: serve an older photo that still exists as a file in the uploads folder.
app.use('/uploads', express.static(require('path').join(__dirname, 'uploads')));
// Short colorful logs while developing. Standard combined logs in production.
app.use(morgan(isDev ? 'dev' : 'combined'));

// Health check for uptime monitors. It reports whether mail can send, without revealing secrets.
app.get('/health', (req, res) => {
	// transport is dev, brevo, resend, smtp, or none.
	const transport = getMailTransport();
	res.json({
		status: 'ok',
		service: 'emergency-contacts',
		mailConfigured: transport !== 'none',
		mailTransport: transport,
		otpDevMode: isOtpDevMode(),
	});
});

// The provider and admin apps call this before a write to get the CSRF token they must send back.
app.get('/api/csrf-token', csrfTokenLimiter, getCsrfToken);

// Mount each feature under its URL prefix. The route file owns the paths under that prefix.
app.use('/api/auth', authRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/directory', directoryRoutes);
app.use('/api/site', siteRoutes);
app.use('/api/policy', policyRoutes);
app.use('/api/critical-contacts', criticalContactRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/calls', callRoutes);

// The GET / route serves as an API directory: when someone visits the root URL of the server ("/")
// in their browser, it responds with a JSON object that lists the main API groups and their routes.
// This offers a human-readable summary of available endpoints for quick reference and discovery.
app.get('/', (req, res) => {
	res.json({
		name: 'Bashper Khidmatuna API',
		version: '1.1.0',
		endpoints: {
			csrf: '/api/csrf-token',
			auth: '/api/auth',
			directory: '/api/directory',
			providers: '/api/providers',
			site: '/api/site',
			policy: '/api/policy',
			criticalContacts: '/api/critical-contacts',
			users: '/api/users',
			calls: '/api/calls',
		},
	});
});

// Any path that did not match a route above becomes a 404 JSON response.
app.use(notFound);
// Any error passed to next(error) becomes a JSON error response.
app.use(errorHandler);

// startServer connects the database, seeds required records, then begins listening for HTTP requests.
const startServer = async () => {
	try {
		await connectDb();
		// Drop old unique indexes so the same email can exist once as a mobile user and once as a provider.
		await User.ensureEmailRoleIndex();
		await ensureAdminUser();
		await ensureSiteContact();
		await ensurePolicy();
		await ensureTerms();
		await ensureBenawa();
		await ensureCriticalContacts();
		// host is the network interface to bind. Production uses 0.0.0.0 so Render can reach the process.
		// In development, if HOST is unset, host stays undefined and Node listens on the default interface.
		const host = process.env.HOST || (isDev ? undefined : '0.0.0.0');
		// onListen runs once the port is open. It prints where the API is listening and how mail is configured.
		const onListen = () => {
			// user is the From address (Gmail user or MAIL_FROM) shown in the startup log.
			const { user } = getMailConfig();
			const transport = getMailTransport();
			console.log(`Emergency Contacts API listening on ${host || 'all interfaces'}:${PORT}`);
			// mailLabel is the human-readable line for whichever mail transport was selected.
			const mailLabel = {
				dev: 'OTP_DEV_MODE (codes in logs only)',
				brevo: `Brevo HTTPS as ${user || 'MAIL_FROM'}`,
				resend: `Resend HTTPS as ${user || 'MAIL_FROM'}`,
				smtp: `Gmail SMTP as ${user}`,
				none: 'NOT CONFIGURED — on Render free set BREVO_API_KEY or RESEND_API_KEY',
			}[transport];
			console.log(`Mail: ${mailLabel}`);
			if (!isDev) {
				console.log('CORS allowlist:', allowedOrigins.join(', ') || '(empty)');
			}
		};
		if (host) {
			app.listen(PORT, host, onListen);
		} else {
			app.listen(PORT, onListen);
		}
	} catch (error) {
		// Startup failed (usually Mongo). Log the reason and stop so the process does not stay half-started.
		console.error('Failed to start Emergency Contacts API:', error.message);
		process.exit(1);
	}
};

// Boot the API as soon as this file is run by node or nodemon.
startServer();
