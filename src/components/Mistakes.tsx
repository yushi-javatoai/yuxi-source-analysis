export function Mistakes({ items }: { items: { wrong: string; right: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="prose-section">
      <h2>容易误解的地方</h2>
      <div className="mistake-list">
        {items.map((item, index) => (
          <div className="mistake-card" key={`${item.wrong}-${index}`}>
            <div className="mistake-row">
              <span className="mistake-badge mistake-badge-wrong">误区</span>
              <p>{item.wrong}</p>
            </div>
            <div className="mistake-row">
              <span className="mistake-badge mistake-badge-right">更准确的理解</span>
              <p>{item.right}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
