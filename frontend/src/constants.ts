export const siteUrl = "https://franciscoolvera.com";

export const cvUrl = "/assets/cv/cv-folvera.pdf";

export const emailUrl = "mailto:olverajunior2014@gmail.com";

export const contacts = [
  { label: "E-mail", detail: "olverajunior2014@gmail.com", href: emailUrl },
  {
    label: "WhatsApp",
    detail: "11 95236-7384",
    href: "https://api.whatsapp.com/send?phone=5511952367384",
  },
  {
    label: "LinkedIn",
    detail: "francisco-olvera-relirk",
    href: "https://www.linkedin.com/in/francisco-olvera-relirk",
  },
  { label: "GitHub", detail: "Relirk", href: "https://github.com/Relirk" },
];

/** Structured data about the author, for search engines. */
export const person = {
  "@type": "Person",
  "@id": `${siteUrl}/#person`,
  name: "Francisco Olvera",
  url: siteUrl,
  image: `${siteUrl}/assets/og.jpg`,
  jobTitle: ["Game designer", "Software Technical Leader"],
  worksFor: { "@type": "Organization", name: "Itaú Unibanco" },
  sameAs: ["https://www.linkedin.com/in/francisco-olvera-relirk", "https://github.com/Relirk"],
};
