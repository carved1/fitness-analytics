const fs = require('fs').promises;

/**
 * Reads JSON health data asynchronously and counts total health entries
 * @param {string} filePath - Path to the JSON health metrics file
 * @returns {Promise<number>} - Total number of health entries
 */
async function healthMetricsCounter(filePath) {
    try {
        // Read the JSON file asynchronously
        const data = await fs.readFile(filePath, 'utf8');
        
        // Parse the JSON data
        const healthData = JSON.parse(data);
        
        // Count the total number of health entries
        const totalEntries = healthData.metrics ? healthData.metrics.length : 0;
        
        console.log(`Total health entries: ${totalEntries}`);
        return totalEntries;
        
    } catch (error) {
        if (error.code === 'ENOENT') {
            console.error(`Error: Health metrics file not found at ${filePath}`);
        } else if (error instanceof SyntaxError) {
            console.error(`Error: Invalid JSON format in ${filePath}`);
        } else {
            console.error(`Error reading health metrics: ${error.message}`);
        }
        throw error;
    }
}

/**
 * Reads JSON health data and returns the parsed data
 * @param {string} filePath - Path to the JSON health metrics file
 * @returns {Promise<Object>} - Parsed health data object
 */
async function readHealthData(filePath) {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        const healthData = JSON.parse(data);
        return healthData;
    } catch (error) {
        if (error.code === 'ENOENT') {
            console.error(`Error: Health metrics file not found at ${filePath}`);
        } else if (error instanceof SyntaxError) {
            console.error(`Error: Invalid JSON format in ${filePath}`);
        } else {
            console.error(`Error reading health data: ${error.message}`);
        }
        throw error;
    }
}

module.exports = {
    healthMetricsCounter,
    readHealthData
};

// For testing purposes - run this file directly
if (require.main === module) {
    healthMetricsCounter("./data/health-metrics.json")
        .then(() => console.log("Health metrics processing completed"))
        .catch(error => console.error("Failed to process health metrics:", error.message));
}