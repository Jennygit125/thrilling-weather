// Import and inject Vercel Analytics
const { inject } = require('@vercel/analytics');

require("./styles.css");
require("./weather.js");

// Initialize Vercel Analytics
inject();
