import type { Metadata } from "next";
import Link from "next/link";
import VoxelStage from "@/components/voxel-stage";
import WarpText from "@/components/warp-text";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Página não encontrada" };

const items = [{ sprite: "ghost" as const, size: 0.62 }];

export default function NotFound() {
  return (
    <section className={styles.page}>
      <VoxelStage className={styles.stage} items={items} layout="center" />
      <h1 className={styles.title}>
        <WarpText text="Fase não encontrada" />
      </h1>
      <p>Este endereço não existe ou mudou de lugar.</p>
      <Link className="button button-quiet" href="/">
        Voltar ao início
      </Link>
    </section>
  );
}
