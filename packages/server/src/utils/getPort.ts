import net from 'node:net';

export async function getAvailablePort(preferred: number): Promise<number> {
    const tryPort = (port: number) =>
        new Promise<boolean>((resolve) => {
            const server = net.createServer();

            server.once('error', () => resolve(false));
            server.once('listening', () => {
                server.close(() => resolve(true));
            });

            server.listen(port);
        });

    let port = preferred;

    while (!(await tryPort(port))) {
        port++;
    }

    return port;
}
