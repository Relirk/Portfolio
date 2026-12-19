import Link from "next/link";
import styles from "./styles.module.css";

const links = [
  { href: "/projects", label: "Projetos" },
  { href: "/#skills", label: "Skills" },
  { href: "/#trajetoria", label: "Trajetória", wide: true },
  { href: "/#contato", label: "Contato" },
];

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link className={styles.logo} href="/">
          Portfólio
        </Link>

        <nav className={styles.menu} aria-label="Principal">
          {links.map(({ href, label, wide }) => (
            <Link key={href} className={wide ? styles.wide_link : styles.link} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
