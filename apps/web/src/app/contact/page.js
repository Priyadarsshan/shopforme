import { serverFetch } from "@/lib/serverApi";
import ContactForm from "@/components/layout/ContactForm";

export async function generateMetadata() {
  const page = await serverFetch("/api/pages/contact");
  return {
    title: page?.metaTitle || "Contact Us",
    description: page?.metaDescription || "Get in touch with our team.",
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage() {
  const page = await serverFetch("/api/pages/contact");

  return (
    <div>
      {page?.content && (
        <div className="container-x pt-10 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: page.content }} />
      )}
      <ContactForm />
    </div>
  );
}
