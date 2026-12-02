import Home from "@/components/Home";

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Multiscalar Intelligence",
            url: "https://multiscalar.ai/",
            email: "info@multiscalar.ai",
            description:
              "Applied AI lab for economic intelligence. We test whether AI agents can be trusted with money, then train models that companies own and run themselves.",
          }),
        }}
      />
      <Home />
    </>
  );
}
