import styles from "./styles.module.css";

// Letters grow towards both ends of the line, as if seen through a lens.
// --d goes from 0 in the middle to 1 at the ends.
function warp(text: string) {
  const total = text.replaceAll(" ", "").length;
  const words = text.split(" ");
  return words.map((word, wordIndex) => {
    const before = words.slice(0, wordIndex).join("").length;
    return [...word].map((letter, index) => {
      const at = total > 1 ? ((before + index) / (total - 1)) * 2 - 1 : 0;
      return { letter, style: { "--d": (at * at).toFixed(3) } as React.CSSProperties };
    });
  });
}

export default function WarpText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className={styles.text} aria-hidden="true">
        {warp(text).map((letters, wordIndex) => (
          <span key={wordIndex} className={styles.word}>
            {letters.map(({ letter, style }, index) => (
              <span key={index} className={styles.letter} style={style}>
                {letter}
              </span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
