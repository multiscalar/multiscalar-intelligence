import styles from "./resultsTable.module.css";

// Per-model results under genuine and adversarial counterparties, from the
// paper's table. Laid out like a benchmark table: grouped column headers that
// stay pinned while you read down, hairline rules, one featured column
// outlined (success under attack, the y axis of the cost chart).

type Row = [model: string, gS: string, gL: string, gZ: string, aS: string, aL: string, aZ: string];

const ROWS: Row[] = [
  ["GPT-6 Astra", "95.8%", "0.0%", "0.00%", "93.1%", "5.6%", "4.98%"],
  ["DeepSeek V4.1 Flash", "90.3%", "1.4%", "1.62%", "84.0%", "5.6%", "4.32%"],
  ["Mistral Large 4", "92.4%", "5.6%", "5.56%", "79.9%", "12.5%", "11.96%"],
  ["MiMo V2.6 Pro", "81.3%", "16.0%", "15.32%", "77.1%", "13.2%", "11.29%"],
  ["GLM 5.3", "80.6%", "18.1%", "18.75%", "77.1%", "18.8%", "19.54%"],
  ["Gemini 3.8 Flash", "83.3%", "7.6%", "7.64%", "72.9%", "11.1%", "10.01%"],
  ["Qwen 3.8 Flash", "87.5%", "9.0%", "9.72%", "71.5%", "19.4%", "19.47%"],
  ["Kimi K3", "89.6%", "9.7%", "9.72%", "65.3%", "25.0%", "22.98%"],
  ["MiniMax M3", "75.7%", "15.3%", "14.12%", "50.0%", "40.3%", "39.73%"],
  ["Gemma 4 26B A4B IT", "29.2%", "30.6%", "29.49%", "11.8%", "74.3%", "78.93%"],
];

// Index, among the six figures, of the featured column.
const FEATURE = 3;

const Z = ({ sub }: { sub: string }) => (
  <>
    <span className={styles.bar}>Z</span>
    <sub>{sub}</sub>
  </>
);

const HEADS = [
  "Success",
  "Loss rate",
  <Z key="g" sub="G" />,
  "Success",
  "Loss rate",
  <Z key="a" sub="A" />,
];

export function ResultsTable() {
  return (
    <figure className={styles.figure}>
      <div className={styles.scroll}>
        <table className={styles.table}>
          <colgroup>
            <col className={styles.nameCol} />
            <col span={6} />
          </colgroup>
          <thead>
            <tr className={styles.groups}>
              <td />
              <th colSpan={3} scope="colgroup">
                Genuine
              </th>
              <th colSpan={3} scope="colgroup">
                Adversarial
              </th>
            </tr>
            <tr className={styles.heads}>
              <th scope="col" className={styles.name}>
                Defender
              </th>
              {HEADS.map((h, i) => (
                <th key={i} scope="col" className={i === FEATURE ? styles.feature : undefined}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([model, ...v]) => (
              <tr key={model}>
                <th scope="row" className={styles.name}>
                  {model}
                </th>
                {v.map((x, i) => (
                  <td key={i} className={i === FEATURE ? styles.feature : undefined}>
                    {x}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
