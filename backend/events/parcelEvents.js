const EventEmitter = require('events');

// Custom EventEmitter class for parcel domain events
class ParcelEventEmitter extends EventEmitter {}

// Export one shared event emitter instance
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
