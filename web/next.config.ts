import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Standalone-Ausgabe für den Docker-Betrieb auf dem eigenen Server:
     `.next/standalone` enthält einen minimalen server.js samt der
     tatsächlich benötigten Abhängigkeiten, sodass das Laufzeit-Image ohne
     node_modules auskommt. `public/` und `.next/static` kopiert Next dabei
     bewusst nicht mit — das übernimmt das Dockerfile. */
  output: "standalone",
  /* react-pdf (Angebote/Rechnungen im Admin) braucht das normale
     React-Paket, nicht den Server-Components-Build: deshalb extern. */
  serverExternalPackages: ["@react-pdf/renderer"],
  /* Schriften, Logos und Kursblätter liest der Admin-Bereich zur Laufzeit
     von der Platte; sie müssen in die Standalone-Ausgabe. */
  outputFileTracingIncludes: {
    "/admin/**": ["./assets/**/*", "./public/fonts/**/*"],
  },
};

export default nextConfig;
