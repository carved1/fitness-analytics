const fs = require('fs');
const csv = require('csv-parser');

/**
 * Reads CSV workout data and calculates total workouts and minutes
 * @param {string} filePath - Path to the CSV workout file
 * @returns {Promise<Object>} - Object containing total workouts and minutes
 */
function workoutCalculator(filePath) {
    return new Promise((resolve, reject) => {
        const workouts = [];
        let totalMinutes = 0;
        
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            const error = new Error(`Workout file not found at ${filePath}`);
            console.error(`Error: ${error.message}`);
            reject(error);
            return;
        }
        
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (row) => {
                try {
                    // Add workout to array
                    workouts.push(row);
                    
                    // Calculate total minutes using basic for loop approach
                    const duration = parseInt(row.duration);
                    if (!isNaN(duration)) {
                        totalMinutes += duration;
                    }
                } catch (error) {
                    console.error(`Error processing row: ${error.message}`);
                }
            })
            .on('end', () => {
                const totalWorkouts = workouts.length;
                console.log(`Total workouts: ${totalWorkouts}`);
                console.log(`Total minutes: ${totalMinutes}`);
                
                resolve({
                    totalWorkouts,
                    totalMinutes,
                    workouts
                });
            })
            .on('error', (error) => {
                console.error(`Error reading CSV file: ${error.message}`);
                reject(error);
            });
    });
}

/**
 * Reads CSV workout data and returns all workout entries
 * @param {string} filePath - Path to the CSV workout file
 * @returns {Promise<Array>} - Array of workout objects
 */
function readWorkoutData(filePath) {
    return new Promise((resolve, reject) => {
        const workouts = [];
        
        if (!fs.existsSync(filePath)) {
            const error = new Error(`Workout file not found at ${filePath}`);
            console.error(`Error: ${error.message}`);
            reject(error);
            return;
        }
        
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (row) => {
                workouts.push(row);
            })
            .on('end', () => {
                resolve(workouts);
            })
            .on('error', (error) => {
                console.error(`Error reading workout data: ${error.message}`);
                reject(error);
            });
    });
}

module.exports = {
    workoutCalculator,
    readWorkoutData
};

// For testing purposes - run this file directly
if (require.main === module) {
    workoutCalculator("./data/workouts.csv")
        .then(() => console.log("Workout processing completed"))
        .catch(error => console.error("Failed to process workouts:", error.message));
}