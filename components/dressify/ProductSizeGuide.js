/**
 * POS size chart measurement table. Hide when sizeGuide is null.
 */
export default function ProductSizeGuide({ sizeGuide }) {
  if (!sizeGuide?.columns?.length || !sizeGuide?.rows?.length) return null;

  const unitLabel =
    sizeGuide.unit === "cm"
      ? "cm"
      : sizeGuide.unit === "inches"
        ? "inches"
        : sizeGuide.unit || "";

  return (
    <details className="df-size-guide">
      <summary>Size chart</summary>
      {(sizeGuide.name || unitLabel) && (
        <p className="df-size-guide-meta">
          {sizeGuide.name}
          {sizeGuide.name && unitLabel ? " · " : ""}
          {unitLabel}
        </p>
      )}
      <div className="df-size-guide-scroll">
        <table>
          <thead>
            <tr>
              {sizeGuide.columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sizeGuide.rows.map((row, i) => (
              <tr key={i}>
                {sizeGuide.columns.map((col) => (
                  <td key={col}>{row[col] || "—"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
