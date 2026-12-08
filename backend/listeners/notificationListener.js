const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

// Helper to simulate a ~2-second SMS notification asynchronously
function simulateSmsDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Registers the 'parcel-booked' listener once at server startup
function registerNotificationListeners() {
  if (isRegistered) {
    return;
  }

  parcelEvents.on('parcel-booked', async (payload) => {
    try {
      if (!payload || !payload.trackingId || !payload.destinationCity) {
        throw new Error('Invalid parcel-booked notification payload.');
      }

      const startTime = new Date().toISOString();
      console.log(
        `[NOTIFY] start ${startTime} | trackingId=${payload.trackingId} | destination=${payload.destinationCity} | email=${payload.customerEmail || 'N/A'}`
      );

      // Simulate external SMS gateway taking ~2 seconds
      await simulateSmsDelay(2000);

      const doneTime = new Date().toISOString();
      console.log(
        `[NOTIFY] done ${doneTime} | trackingId=${payload.trackingId}`
      );
    } catch (error) {
      // Catch and log listener errors so notification failures never crash the server
      console.error(
        `[NOTIFY] error ${new Date().toISOString()} | ${error.message}`
      );
    }
  });

  isRegistered = true;
}

module.exports = {
  registerNotificationListeners,
};
