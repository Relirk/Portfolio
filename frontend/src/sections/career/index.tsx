import WarpText from "@/components/warp-text";
import { career } from "@/data/career";
import styles from "./styles.module.css";

export default function Career() {
  return (
    <section id="trajetoria" className={styles.section}>
      <div className={styles.intro}>
        <h2 className={styles.heading}>
          <WarpText text="Trajetória" />
        </h2>
        <p>
          Tenho 30 anos, sou bacharel em Ciência da Computação e pós-graduado em desenvolvimento
          mobile pela FIAP. Estudei desenvolvimento de jogos na Saga, e é nos jogos que está minha
          maior paixão.
        </p>
      </div>

      <ol className={styles.jobs}>
        {career.map(({ company, period, role, summary }) => (
          <li key={company} className={styles.job}>
            <p className={styles.period}>{period}</p>
            <h3 className={styles.company}>{company}</h3>
            <p className={styles.summary}>
              <strong>{role}</strong>
              {summary}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
