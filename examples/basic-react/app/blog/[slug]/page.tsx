export const dynamic = 'force-dynamic';

export async function load({ params }: { params: any }) {
    return {
        type: 'data',
        data: {
            slug: params.slug,
            time: new Date().toISOString()
        }
    };
}

export const meta = {
    title: 'Blog Post - Evolv',
};

export default function BlogPost({ data }: { data: any }) {
    return (
        <div>
            <h1>Blog Post: {data?.slug}</h1>
            <p>This page is deeply dynamic. It was rendered at {data?.time}.</p>
        </div>
    );
}
