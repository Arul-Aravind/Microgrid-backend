// This script simulates an IoT device sending data to your Firebase Realtime Database.
// It uses the Node.js Firebase SDK.

// Import the necessary Firebase functions
const { initializeApp } = require("firebase/app");
const { getDatabase, ref, set } = require("firebase/database");

// Your web app's Firebase configuration (provided by you)
const firebaseConfig = {
  apiKey: "AIzaSyBdalZ7vLRHb8ESwV-R6QKBroxHZfv-RQM",
  authDomain: "iottest-405b9.firebaseapp.com",
  databaseURL: "https://iottest-405b9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "iottest-405b9",
  storageBucket: "iottest-405b9.firebasestorage.app",
  messagingSenderId: "545093444743",
  appId: "1:545093444743:web:c77f8727fb1368c3f68422",
  measurementId: "G-PMLE7EZEEP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// This function generates and sends the simulated data
function sendSimulatedData() {
  const timestamp = Math.floor(Date.now() / 1000);

  // Generate random but realistic data
  const solar_generation_watts = (Math.random() * 2000).toFixed(2); // Simulates 0 to 2000W
  const battery_percentage = (Math.random() * 100).toFixed(2);      // Simulates 0 to 100%
  const consumption_watts = (400 + Math.random() * 600).toFixed(2); // Simulates a base load + variable usage

  const data = {
    timestamp: timestamp,
    solar_generation_watts: parseFloat(solar_generation_watts),
    battery_percentage: parseFloat(battery_percentage),
    consumption_watts: parseFloat(consumption_watts),
    grid_status: "simulated"
  };

  // Define the path in your database where the latest readings will be stored
  const dataRef = ref(db, 'microgrid_data/latest_readings');

  // Set the data at the specified path
  set(dataRef, data)
    .then(() => {
      console.log("✅ Simulated data sent successfully:", data);
    })
    .catch((error) => {
      console.error("❌ Error sending data:", error);
    });
}

console.log("Starting IoT sensor simulator...");
console.log("Sending new data to Firebase every 5 seconds. Press Ctrl+C to stop.");

// Run the simulator function every 5000 milliseconds (5 seconds)
setInterval(sendSimulatedData, 5000);

