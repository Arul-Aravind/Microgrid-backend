// Import v2 modules for database triggers
const { onValueWritten } = require("firebase-functions/v2/database");

// The Firebase Admin SDK to access the Firebase Realtime Database.
const admin = require("firebase-admin");
admin.initializeApp();

// --- Helper function for real-time analysis ---
function isDaytimeInIST() {
  const now = new Date();
  const options = { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false };
  const currentHour = parseInt(new Intl.DateTimeFormat('en-US', options).format(now), 10);
  return currentHour >= 7 && currentHour <= 17; // 7 AM to 5 PM
}

// --- The One and Only Function: Real-time Alerting & Data Logging ---
exports.analyzeMicrogridData = onValueWritten(
  {
    ref: '/microgrid_data/latest_readings',
    region: 'asia-southeast1',
  },
  (event) => {
    const newData = event.data.after.val();
    const oldData = event.data.before.val();
    if (!newData) return;

    // Log this reading to historical data
    const logData = { ...newData, timestamp: admin.database.ServerValue.TIMESTAMP };
    admin.database().ref('/microgrid_data/historical_data').push(logData);

    // Analyze for alerts
    const alerts = [];
    if (newData.battery_percentage < 20) alerts.push(`CRITICAL: Battery level is very low at ${newData.battery_percentage}%.`);
    if (isDaytimeInIST() && newData.solar_generation_watts < 500) alerts.push(`MAINTENANCE: Solar generation is unusually low (${newData.solar_generation_watts}W) during the day. Check panels.`);
    if (newData.consumption_watts > 1500) alerts.push(`WARNING: Power consumption is very high (${newData.consumption_watts}W).`);
    if (newData.solar_generation_watts > 800 && oldData && newData.battery_percentage <= oldData.battery_percentage) alerts.push(`MAINTENANCE: Battery is not charging (${newData.battery_percentage}%) despite high solar generation.`);
    
    const finalAlertMessage = alerts.length > 0 ? alerts.join(" | ") : "none";
    const finalGridStatus = alerts.length > 0 ? "alert" : "normal";
    if (alerts.length > 0) console.error("Alerts:", finalAlertMessage);
    
    // Write the alerts back to the database
    return admin.database().ref().update({
      '/alerts/latest_alert': finalAlertMessage,
      '/microgrid_data/latest_readings/grid_status': finalGridStatus,
    });
  }
);

