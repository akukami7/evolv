export async function load() {
    return {
        type: 'data',
        data: { aboutSectionTitle: 'Evolv About Section' }
    };
}

export default function AboutLayout({ children, data }: { children: React.ReactNode, data: any }) {
    return (
        <section style={{ border: '2px solid #ccc', padding: '1rem', borderRadius: '8px', background: '#fff' }}>
            <h2 style={{ borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>{data?.aboutSectionTitle || 'About Layout'}</h2>
            <div style={{ marginTop: '1rem' }}>
                {children}
            </div>
        </section>
    );
}
