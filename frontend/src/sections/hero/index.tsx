/* eslint-disable @next/next/no-img-element -- next/image cannot build a srcset in a static export */
import Link from "next/link";
import { preload } from "react-dom";
import PixelSprite from "@/components/pixel-sprite";
import VoxelStage from "@/components/voxel-stage";
import WarpText from "@/components/warp-text";
import { cvUrl } from "@/constants";
import { categories } from "@/data/projects";
import type { VoxelItem } from "@/lib/voxel-stage";
import styles from "./styles.module.css";

const figure = "/assets/francisco.webp";
const figureSet =
  "/assets/francisco-560.webp 560w, /assets/francisco-760.webp 760w, /assets/francisco.webp 978w";
const figureSizes = "(max-width: 34rem) 94vw, (max-width: 60rem) 32rem, 44rem";

const loot: VoxelItem[] = [
  { sprite: "sword", size: 0.25, angle: 0.98, height: 0.12 },
  { sprite: "heart", size: 0.15, angle: 0.14, height: 0.06 },
  { sprite: "phone", size: 0.2, angle: 0.48, height: 0 },
  { sprite: "gamepad", size: 0.17, angle: 0.3, height: -0.1 },
  { sprite: "coin", size: 0.13, angle: 0.66, height: 0.08 },
  { sprite: "code", size: 0.15, angle: 0.82, height: 0.04 },
];

export default function Hero() {
  preload(figure, {
    as: "image",
    imageSrcSet: figureSet,
    imageSizes: figureSizes,
    fetchPriority: "high",
  });

  return (
    <section className={styles.hero}>
      <div className={styles.stage}>
        <div className={styles.panel} aria-hidden="true">
          <p className={styles.ghost}>Game designer</p>
          <p className={styles.ghost}>Front-end</p>
          <p className={styles.ghost}>Game designer</p>
        </div>

        <h1 className={styles.name}>
          <WarpText text="Francisco Olvera" />
        </h1>

        <div className={styles.figure}>
          <div className={styles.echo} />
          <img
            id="hero-figure"
            src={figure}
            srcSet={figureSet}
            sizes={figureSizes}
            alt="Francisco Olvera sorrindo, de camiseta preta"
            width={978}
            height={1115}
            fetchPriority="high"
          />
        </div>

        <VoxelStage
          className={styles.loot}
          items={loot}
          layout="orbit"
          figureId="hero-figure"
        />

        <div className={styles.copy}>
          <p>
            Game designer e desenvolvedor <span className={styles.nowrap}>front-end</span>. Faço
            software desde 2013, de jogos em Unity ao PIX do Mercado Pago.
          </p>
          <div className={styles.actions}>
            <Link className="button" href="/#selecao">
              Ver os projetos
            </Link>
            <a className="button button-quiet" href={cvUrl} download>
              Baixar o CV
            </a>
          </div>
        </div>

        <nav className={styles.classes} aria-label="Projetos por área">
          {categories.map((category) => (
            <Link
              key={category.id}
              className={styles.class}
              href={`/projects#${category.id}`}
            >
              <PixelSprite className={styles.sprite} name={category.sprite} flat />
              {category.label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
