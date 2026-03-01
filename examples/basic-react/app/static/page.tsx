export const dynamic = 'force-static';
export const revalidate = 30; // seconds

export async function load() {
    return {
        type: 'data',
        data: {
            generatedAt: new Date().toISOString(),
            random: Math.random()
        }
    };
}

export const meta = {
    title: 'Static Demo - Evolv',
    description: 'ISR and SSG Demo',
};

export default function StaticPage({ data }: { data: any }) {
    return (
        <div style={{ padding: '2rem', border: '1px dashed #666', background: '#fafafa' }}>
            <h2>Static Generation & ISR Demo</h2>
            <p>This page is statically generated at build time.</p>
            <ul>
                <li><strong>Generated At:</strong> {data?.generatedAt}</li>
                <li><strong>Random Value:</strong> {data?.random}</li>
            </ul>
            <p>Refresh the page. The time should remain the same for 30 seconds (ISR).</p>
            <p>You can force revalidation via <code>/api/revalidate?path=/static&secret=secret</code>.</p>
        </div>
    );
}
