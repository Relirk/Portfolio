import VoxelStage from "@/components/voxel-stage";
import WarpText from "@/components/warp-text";
import type { CategoryInfo } from "@/data/projects";
import type { VoxelItem } from "@/lib/voxel-stage";
import styles from "./heading.module.css";

type Props = { category: CategoryInfo; items: VoxelItem[]; text: string };

export default function Heading({ category, items, text }: Props) {
  return (
    <div className={styles.heading}>
      <h2 className={styles.title}>
        <WarpText text={category.label} />
      </h2>
      <VoxelStage className={styles.item} items={items} layout="center" />
      <p className={styles.text}>{text}</p>
    </div>
  );
}
