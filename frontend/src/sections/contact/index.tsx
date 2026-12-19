import ArcadeButton from "@/components/arcade/button";
import VoxelStage from "@/components/voxel-stage";
import WarpText from "@/components/warp-text";
import { contacts, cvUrl, emailUrl } from "@/constants";
import styles from "./styles.module.css";

const items = [{ sprite: "gamepad" as const, size: 0.52 }];

export default function Contact() {
  return (
    <footer id="contato" className={styles.section}>
      <div className={styles.panel}>
        <ArcadeButton className={styles.start}>
          <VoxelStage className={styles.gamepad} items={items} layout="center" />
          <span className={styles.start_label}>Aperte start</span>
        </ArcadeButton>

        <h2 className={styles.heading}>
          <WarpText text={"Falta o player\u00a02"} />
        </h2>

        <div className={styles.copy}>
          <p>Tem um jogo, um site ou um app em mente? Me conte a ideia.</p>
          <a className="button" href={emailUrl}>
            Escrever um e-mail
          </a>
        </div>

        <ul className={styles.contacts}>
          {contacts.map(({ label, detail, href }) => (
            <li key={label}>
              <a className={styles.contact} href={href} target="_blank">
                <span>{label}</span>
                <strong>{detail}</strong>
              </a>
            </li>
          ))}
          <li>
            <a className={styles.contact} href={cvUrl} download>
              <span>Currículo</span>
              <strong>Baixar em PDF</strong>
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
