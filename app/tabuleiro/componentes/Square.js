import styles from "../page.module.css";
import Piece from "./Piece";

export default function Square({
  row,
  col,
  piece,
  isDark,
  isSelected,
  isMoveTarget,
  isForcedPiece,
  onClick,
}) {
  const shouldHighlightForcedPiece = piece && isForcedPiece;

  return (
    <button
      type="button"
      onClick={() => onClick(row, col)}
      className={`${styles.square} ${
        isDark ? styles.dark : styles.light
      } ${isSelected ? styles.selected : ""} ${
        isMoveTarget ? styles.moveTarget : ""
      } ${shouldHighlightForcedPiece ? styles.forcedPieceSquare : ""}`}
    >
      <Piece piece={piece} />
    </button>
  );
}
