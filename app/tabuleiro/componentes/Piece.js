import styles from "../page.module.css";

export default function Piece({ piece }) {
  if (!piece) return null;

  return (
    <span
      className={`${styles.piece} ${
        piece.color === "white" ? styles.whitePiece : styles.blackPiece
      }`}
    >
      {piece.king ? "♔" : ""}
    </span>
  );
}