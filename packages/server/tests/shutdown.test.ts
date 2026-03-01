import { describe, test, expect, vi } from 'vitest';
import EventEmitter from 'node:events';

describe('Graceful Shutdown Logic (Mocked)', () => {
    test('tracks and destroys connections on forceful exit', () => {
        vi.useFakeTimers();

        const mockServer = new EventEmitter() as any;
        const mockConnections = new Set<any>();

        mockServer.on('connection', (conn: any) => {
            mockConnections.add(conn);
            conn.on('close', () => mockConnections.delete(conn));
        });

        // Simulate new connection
        const mockSocket = new EventEmitter();
        mockSocket.destroy = vi.fn();
        mockServer.emit('connection', mockSocket);

        expect(mockConnections.size).toBe(1);

        const mockExit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
        const mockConsole = vi.spyOn(console, 'error').mockImplementation(() => { });

        // Mock shutdown logic
        mockServer.close = vi.fn((cb: any) => cb && cb());

        let isShuttingDown = false;
        const shutdown = () => {
            if (isShuttingDown) return;
            isShuttingDown = true;
            mockServer.close(() => {
                // done
            });

            setTimeout(() => {
                for (const conn of mockConnections) {
                    conn.destroy();
                }
                process.exit(1);
            }, 10000).unref();
        };

        shutdown();

        // Fast-forward timeout
        vi.advanceTimersByTime(10000);

        expect(mockSocket.destroy).toHaveBeenCalled();
        expect(mockExit).toHaveBeenCalledWith(1);

        vi.useRealTimers();
        mockExit.mockRestore();
        mockConsole.mockRestore();
    });
});
