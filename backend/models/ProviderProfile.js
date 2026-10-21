const mongoose = require('mongoose');
const { SERVICE_TYPES } = require('../data/serviceTypes');

const providerSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    organizationName: { type: String, required: true, trim: true },
    organizationNameLocal: { type: String, trim: true, default: '' },
    serviceType: {
      type: String,
      enum: SERVICE_TYPES,
      required: true,
    },
    phoneNumber: { type: String, required: true, trim: true },
    altPhoneNumber: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    location: { type: String, required: true, trim: true },
    district: { type: String, trim: true, default: '' },
    imageUrl: { type: String, trim: true, default: '' },
    imageMimeType: { type: String, trim: true, default: '' },
    /** Stored in Mongo so photos survive Render’s ephemeral disk. Never returned on list APIs. */
    imageData: { type: Buffer, select: false },
    availability: { type: String, trim: true },
    description: { type: String, trim: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    tags: [{ type: String }],
    capabilities: [{ type: String }],
    lastVerifiedAt: { type: Date },
  },
  { timestamps: true }
);

providerSchema.index({ status: 1, serviceType: 1 });
providerSchema.index({ district: 1, status: 1 });
providerSchema.index({ imageUrl: 1 });

providerSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.imageData;
    return ret;
  },
});
providerSchema.set('toObject', {
  transform: (_doc, ret) => {
    delete ret.imageData;
    return ret;
  },
});

// Think of a listing as a folder.

// Inside the folder there is:

// name, phone, district (small text)
// imageUrl — the address of the photo, like /uploads/123.jpg
// imageData — the whole photo file (thousands of numbers, the actual image)
// The phone and websites only need the address. They then open https://…/uploads/123.jpg to see the picture.

// If the API put imageData in the hospital list JSON, every hospital would send a huge blob of binary data. Slow, ugly, and useless for the list screen.

// What this code does

// When Express is about to send a listing as JSON (or when the code turns the listing into a normal object), Mongoose runs this small function:

// If imageData is on this object, delete it from the copy we send.

// The photo is still saved in Mongo. You only hide it from the response.

// Before (what you do not want to send):

// {
//   "organizationName": "City Hospital",
//   "imageUrl": "/uploads/123.jpg",
//   "imageData": "<megabytes of image bytes>"
// }
// After this transform:

// {
//   "organizationName": "City Hospital",
//   "imageUrl": "/uploads/123.jpg"
// }
// toJSON = when turning into JSON for res.json.
// toObject = when turning into a plain JavaScript object.
// Same delete, two cases.
// Viva line: “imageUrl is the link we show in the API. imageData is the photo stored in Mongo so it is not lost on Render. Lists never include imageData.”
module.exports = mongoose.model('ProviderProfile', providerSchema);
