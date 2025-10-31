require('dotenv').config();

const { healthMetricsCounter, readHealthData } = require('./healthReader');
const { workoutCalculator, readWorkoutData } = require('./workoutReader');

/**
 * Main function to process all data files and display summary
 */
async function processFiles() {
    try {
        const userName = process.env.USER_NAME;
        const weeklyGoal = parseInt(process.env.WEEKLY_GOAL);
        
        console.log(`Processing data for: ${userName}`);
        
        // Read workout data
        console.log('Reading workout data...');
        const workoutData = await workoutCalculator('./data/workouts.csv');
        
        // Read health data
        console.log('Reading health data...');
        const healthCount = await healthMetricsCounter('./data/health-metrics.json');
        
        // Display summary
        console.log('\n=== SUMMARY ===');
        console.log(`Workouts found: ${workoutData.totalWorkouts}`);
        console.log(`Total workout minutes: ${workoutData.totalMinutes}`);
        console.log(`Health entries found: ${healthCount}`);
        console.log(`Weekly goal: ${weeklyGoal} minutes`);
        
        // Check if weekly goal is met
        if (workoutData.totalMinutes >= weeklyGoal) {
            console.log(`Congratulations ${userName}! You have exceeded your weekly goal!`);
        } else {
            const remaining = weeklyGoal - workoutData.totalMinutes;
            console.log(`Keep going ${userName}! You need ${remaining} more minutes to reach your weekly goal.`);
        }
        
        return {
            userName,
            weeklyGoal,
            workoutData,
            healthCount
        };
        
    } catch (error) {
        console.error('Error processing files:', error.message);
        console.error('Please check that all required files exist and are properly formatted.');
        throw error;
    }
}

// Export for testing
module.exports = {
    processFiles
};

// Run the main function if this file is executed directly
if (require.main === module) {
    processFiles()
        .then(() => console.log('\nData processing completed successfully!'))
        .catch(error => {
            console.error('\nData processing failed:', error.message);
            process.exit(1);
        });
}