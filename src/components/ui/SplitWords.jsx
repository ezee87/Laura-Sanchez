// Splits a string into inline word spans so headings can be animated word by
// word. The rendered text is identical to the original (whitespace preserved).
export function SplitWords({ text }) {
  if (typeof text !== "string") return text;

  return text.split(/(\s+)/).map((chunk, index) =>
    /^\s+$/.test(chunk) || chunk === "" ? (
      chunk
    ) : (
      <span className="sw" key={index}>
        {chunk}
      </span>
    )
  );
}
