const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  setImmediate(async () => {
    try {
      console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId} -> ${email}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId} for ${destinationCity}`);
    } catch (error) {
      console.error('[NOTIFY] failed', error);
    }
  });
});
