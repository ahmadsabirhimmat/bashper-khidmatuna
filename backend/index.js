require('dotenv').config();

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
// app is the configured Express application: middleware, routes, health check, and error handlers.
const app = require('./app');
// getMailConfig reads mail settings. getMailTransport picks Brevo, Resend, Gmail, or none.
const { getMailConfig, getMailTransport } = require('./utils/emailService');

// PORT is the TCP port the API listens on. .env usually sets 4000. If it is missing, 3000 is used.
const PORT = process.env.PORT || 3000;

// isDev is true for local runs. It is false only when NODE_ENV is production (Render).
const isDev = process.env.NODE_ENV !== 'production';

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
				console.log('CORS allowlist:', app.allowedOrigins.join(', ') || '(empty)');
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
