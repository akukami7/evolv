export async function load() {
  return {
    type: 'data',
    data: { message: 'This is the About Page loaded from SSR' }
  };
}

export const meta = {
  title: 'About - Evolv',
  description: 'About page built with nested layouts',
};

export default function AboutPage({ data }: { data: any }) {
  return (
    <div>
      <h3>About Us</h3>
      <p>{data?.message}</p>
      <p>This paragraph is part of the About page content, rendered inside the AboutLayout and RootLayout.</p>
    </div>
  );
}
