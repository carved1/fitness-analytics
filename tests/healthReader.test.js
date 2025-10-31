const { healthMetricsCounter, readHealthData } = require('../healthReader');
const fs = require('fs').promises;

// Mock fs.readFile for testing
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn()
    }
}));

describe('Health Reader Functions', () => {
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

    describe('healthMetricsCounter', () => {
        test('should count health entries from valid JSON file', async () => {
            const mockData = {
                user: "Alex",
                metrics: [
                    { date: "2024-01-01", type: "sleep", duration: "7.5" },
                    { date: "2024-01-01", type: "nutrition", calories: "2100" },
                    { date: "2024-01-02", type: "sleep", duration: "8.0" }
                ]
            };

            fs.readFile.mockResolvedValue(JSON.stringify(mockData));

            const result = await healthMetricsCounter('./data/health-metrics.json');
            
            expect(result).toBe(3);
            expect(fs.readFile).toHaveBeenCalledWith('./data/health-metrics.json', 'utf8');
        });

        test('should handle missing file error', async () => {
            const error = new Error('File not found');
            error.code = 'ENOENT';
            fs.readFile.mockRejectedValue(error);

            await expect(healthMetricsCounter('./nonexistent.json')).rejects.toThrow('File not found');
        });

        test('should handle invalid JSON error', async () => {
            fs.readFile.mockResolvedValue('invalid json content');

            await expect(healthMetricsCounter('./invalid.json')).rejects.toThrow();
        });

        test('should return 0 for empty metrics array', async () => {
            const mockData = { user: "Alex", metrics: [] };
            fs.readFile.mockResolvedValue(JSON.stringify(mockData));

            const result = await healthMetricsCounter('./data/empty-metrics.json');
            
            expect(result).toBe(0);
        });

        test('should handle missing metrics property', async () => {
            const mockData = { user: "Alex" };
            fs.readFile.mockResolvedValue(JSON.stringify(mockData));

            const result = await healthMetricsCounter('./data/no-metrics.json');
            
            expect(result).toBe(0);
        });
    });

    describe('readHealthData', () => {
        test('should return parsed health data from valid JSON file', async () => {
            const mockData = {
                user: "Alex",
                metrics: [
                    { date: "2024-01-01", type: "sleep", duration: "7.5" }
                ]
            };

            fs.readFile.mockResolvedValue(JSON.stringify(mockData));

            const result = await readHealthData('./data/health-metrics.json');
            
            expect(result).toEqual(mockData);
            expect(fs.readFile).toHaveBeenCalledWith('./data/health-metrics.json', 'utf8');
        });

        test('should handle file not found error', async () => {
            const error = new Error('File not found');
            error.code = 'ENOENT';
            fs.readFile.mockRejectedValue(error);

            await expect(readHealthData('./nonexistent.json')).rejects.toThrow('File not found');
        });

        test('should handle invalid JSON format', async () => {
            fs.readFile.mockResolvedValue('{ invalid json }');

            await expect(readHealthData('./invalid.json')).rejects.toThrow();
        });
    });
});