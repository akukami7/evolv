export const posts = [
    { slug: 'hello-world', title: 'Hello World', content: 'Welcome to this minimal blog template built on Evolv.' },
    { slug: 'evolv-framework', title: 'Why Evolv?', content: 'Evolv is structural, fast, and completely agnostic.' }
];

export function getPosts() {
    return posts;
}

export function getPost(slug: string) {
    return posts.find(p => p.slug === slug);
}
