import ResearchIndex from "@/components/ResearchIndex";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import site from "./site.module.css";

export default function Research() {
  return (
    <div className={site.page}>
      <div className={site.frame}>
        <SiteHeader />
        <main>
          <ResearchIndex />
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
