// Tests for the static reference data the provider forms, the validators, and the
// mobile app all depend on. A drift here breaks listings, so keep it checked.
const test = require('node:test');
const assert = require('node:assert/strict');
const { SERVICE_TYPES, KANDAHAR_DISTRICTS } = require('../data/serviceTypes');
const { CATEGORY_DEFINITIONS } = require('../data/categories');
const { CRITICAL_CONTACTS } = require('../data/criticalContacts');

test('the eight service types are unique', () => {
  assert.equal(SERVICE_TYPES.length, 8);
  assert.equal(new Set(SERVICE_TYPES).size, SERVICE_TYPES.length);
  assert.ok(SERVICE_TYPES.includes('hospital'));
  assert.ok(SERVICE_TYPES.includes('pharmacy'));
});

test('the Kandahar district list is unique and complete', () => {
  assert.equal(KANDAHAR_DISTRICTS.length, 17);
  assert.equal(new Set(KANDAHAR_DISTRICTS).size, KANDAHAR_DISTRICTS.length);
  assert.ok(KANDAHAR_DISTRICTS.includes('Kandahar City'));
});

test('every service type has one display category', () => {
  const ids = CATEGORY_DEFINITIONS.map((item) => item.id).sort();
  assert.deepEqual(ids, [...SERVICE_TYPES].sort());
});

test('every category is translated into all three languages', () => {
  for (const category of CATEGORY_DEFINITIONS) {
    for (const field of ['title', 'description', 'sticker']) {
      for (const language of ['en', 'ps', 'dr']) {
        assert.equal(
          typeof category[field][language],
          'string',
          `${category.id}.${field}.${language} must be a string`
        );
        assert.ok(
          category[field][language].length > 0,
          `${category.id}.${field}.${language} must not be empty`
        );
      }
    }
  }
});

test('the critical hotlines cover police and ambulance', () => {
  const numbers = CRITICAL_CONTACTS.map((item) => item.phoneNumber);
  assert.ok(numbers.includes('119'), 'police hotline 119 must be present');
  assert.ok(numbers.includes('102'), 'ambulance hotline 102 must be present');
  for (const contact of CRITICAL_CONTACTS) {
    assert.ok(SERVICE_TYPES.includes(contact.category), `${contact.category} is not a service type`);
    assert.equal(contact.isCritical, true);
  }
});
