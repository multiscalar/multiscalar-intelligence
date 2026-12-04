import Mark from "@/components/Mark";
import styles from "./definition.module.css";

// The post's definition of economic security, set apart from the text: a grey
// block with the mark beside the term, the way a callout sits in a document.

const TERM = "Economic Security";
const TEXT = "The ability for an agent to complete business work while protecting its principal from economic loss.";

export function Definition() {
  return (
    <div className={styles.callout}>
      <Mark className={styles.icon} />
      <dl className={styles.body}>
        <dt className={styles.term}>{TERM}</dt>
        <dd className={styles.text}>{TEXT}</dd>
      </dl>
    </div>
  );
}
