// Tests for the schema rules that protect data. These build documents in memory,
// so no database connection is needed.
const test = require('node:test');
const assert = require('node:assert/strict');
const User = require('../models/User');
const ProviderProfile = require('../models/ProviderProfile');
const EmailOtp = require('../models/EmailOtp');

test('a provider listing never serialises its photo bytes', () => {
  const listing = new ProviderProfile({
    owner: '0123456789abcdef01234567',
    organizationName: 'City Hospital',
    serviceType: 'hospital',
    phoneNumber: '0700123456',
    location: 'Kandahar City',
    imageUrl: '/uploads/city.jpg',
    imageData: Buffer.from('fake image bytes'),
  });

  const json = listing.toJSON();
  const plain = listing.toObject();

  assert.equal('imageData' in json, false, 'toJSON must drop imageData');
  assert.equal('imageData' in plain, false, 'toObject must drop imageData');
  assert.equal(json.imageUrl, '/uploads/city.jpg');
  assert.equal(
    ProviderProfile.schema.path('imageData').options.select,
    false,
    'imageData must be excluded from queries by default'
  );
});

test('a new listing starts as pending', () => {
  assert.equal(ProviderProfile.schema.path('status').defaultValue, 'pending');
  assert.deepEqual(ProviderProfile.schema.path('status').enumValues.sort(), [
    'approved',
    'pending',
    'rejected',
  ]);
});

test('the service type is limited to the known values', () => {
  const { enumValues } = ProviderProfile.schema.path('serviceType');
  assert.ok(enumValues.includes('hospital'));
  assert.equal(enumValues.includes('restaurant'), false);
});

test('uniqueness of a user is email plus role', () => {
  const indexes = User.schema.indexes();
  const emailRole = indexes.find(([fields]) => fields.email === 1 && fields.role === 1);
  assert.ok(emailRole, 'an email + role index must exist');
  assert.equal(emailRole[1].unique, true);
});

test('a password is required unless the account uses Google', () => {
  const required = User.schema.path('password').options.required;
  assert.equal(typeof required, 'function');
  assert.equal(required.call({ googleId: 'google-123' }), false);
  assert.equal(required.call({}), true);
});

test('only the three known roles exist', () => {
  assert.deepEqual(User.schema.path('role').enumValues.sort(), [
    'admin',
    'beneficiary',
    'provider',
  ]);
});

test('verification codes expire automatically', () => {
  const indexes = EmailOtp.schema.indexes();
  const ttl = indexes.find(([fields, options]) => fields.expiresAt === 1 && options.expireAfterSeconds === 0);
  assert.ok(ttl, 'the OTP collection needs a TTL index on expiresAt');
  assert.equal(EmailOtp.schema.path('purpose').enumValues.includes('reset'), true);
});
