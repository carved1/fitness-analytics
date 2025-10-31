const { workoutCalculator, readWorkoutData } = require('../workoutReader');
const fs = require('fs');
const { Readable } = require('stream');

// Mock fs and csv-parser for testing
jest.mock('fs');
jest.mock('csv-parser', () => {
    return jest.fn(() => {
        const { Transform } = require('stream');
        return new Transform({
            objectMode: true,
            transform(chunk, encoding, callback) {
                // Simple CSV parsing mock
                const lines = chunk.toString().split('\n');
                const headers = lines[0].split(',');
                
                for (let i = 1; i < lines.length; i++) {
                    if (lines[i].trim()) {
                        const values = lines[i].split(',');
                        const obj = {};
                        headers.forEach((header, index) => {
                            obj[header] = values[index];
                        });
                        this.push(obj);
                    }
                }
                callback();
            }
        });
    });
});

describe('Workout Reader Functions', () => {
    beforeEach(() => {
        // Clear all mocks before each test
        jest.clearAllMocks();
        // Suppress console.log and console.error during tests
        jest.spyOn(console, 'log').mockImplementation(() => {});
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        // Restore console methods
        console.log.mockRestore();
        console.error.mockRestore();
    });

    describe('workoutCalculator', () => {
        test('should calculate total workouts and minutes from valid CSV', async () => {
            const mockCsvData = 'date,exercise,duration,calories\n2024-01-01,Running,30,300\n2024-01-02,Cycling,45,400';
            
            fs.existsSync.mockReturnValue(true);
            fs.createReadStream.mockReturnValue(Readable.from([mockCsvData]));

            const result = await workoutCalculator('./data/workouts.csv');
            
            expect(result.totalWorkouts).toBe(2);
            expect(result.totalMinutes).toBe(75);
            expect(result.workouts).toHaveLength(2);
        });

        test('should handle missing file error', async () => {
            fs.existsSync.mockReturnValue(false);

            await expect(workoutCalculator('./nonexistent.csv')).rejects.toThrow('Workout file not found');
        });

        test('should handle empty CSV file', async () => {
            const mockCsvData = 'date,exercise,duration,calories\n';
            
            fs.existsSync.mockReturnValue(true);
            fs.createReadStream.mockReturnValue(Readable.from([mockCsvData]));

            const result = await workoutCalculator('./data/empty.csv');
            
            expect(result.totalWorkouts).toBe(0);
            expect(result.totalMinutes).toBe(0);
        });

        test('should handle invalid duration values', async () => {
            const mockCsvData = 'date,exercise,duration,calories\n2024-01-01,Running,invalid,300\n2024-01-02,Cycling,45,400';
            
            fs.existsSync.mockReturnValue(true);
            fs.createReadStream.mockReturnValue(Readable.from([mockCsvData]));

            const result = await workoutCalculator('./data/workouts.csv');
            
            expect(result.totalWorkouts).toBe(2);
            expect(result.totalMinutes).toBe(45); // Only valid duration counted
        });

        test('should handle stream errors', async () => {
            fs.existsSync.mockReturnValue(true);
            
            const errorStream = new Readable({
                read() {
                    this.emit('error', new Error('Stream error'));
                }
            });
            
            fs.createReadStream.mockReturnValue(errorStream);

            await expect(workoutCalculator('./data/workouts.csv')).rejects.toThrow('Stream error');
        }, 10000);
    });

    describe('readWorkoutData', () => {
        test('should return workout data from valid CSV', async () => {
            const mockCsvData = 'date,exercise,duration,calories\n2024-01-01,Running,30,300';
            
            fs.existsSync.mockReturnValue(true);
            fs.createReadStream.mockReturnValue(Readable.from([mockCsvData]));

            const result = await readWorkoutData('./data/workouts.csv');
            
            expect(result).toHaveLength(1);
            expect(result[0]).toEqual({
                date: '2024-01-01',
                exercise: 'Running',
                duration: '30',
                calories: '300'
            });
        });

        test('should handle missing file error', async () => {
            fs.existsSync.mockReturnValue(false);

            await expect(readWorkoutData('./nonexistent.csv')).rejects.toThrow('Workout file not found');
        });

        test('should return empty array for empty CSV', async () => {
            const mockCsvData = 'date,exercise,duration,calories\n';
            
            fs.existsSync.mockReturnValue(true);
            fs.createReadStream.mockReturnValue(Readable.from([mockCsvData]));

            const result = await readWorkoutData('./data/empty.csv');
            
            expect(result).toEqual([]);
        });
    });
});