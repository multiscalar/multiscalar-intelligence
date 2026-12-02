import ResearchIndex from "@/components/ResearchIndex";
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
      </div>
    </div>
  );
}
