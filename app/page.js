import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.container}>
      <Link href="/tabuleiro" className={styles.link}>
        Abrir tabuleiro
      </Link>
    </main>
  );
}
