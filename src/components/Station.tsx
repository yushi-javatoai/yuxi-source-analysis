import type { LessonStation } from '../data/types';
import { RichText } from './RichText';
import { ImageZoom } from './ImageZoom';

export function Station({
  index,
  station,
}: {
  index: number;
  station: LessonStation;
}) {
  return (
    <section className="station">
      <div className="station-head">
        <span className="station-tag">第 {index} 站</span>
        <h2>{station.title}</h2>
        <span className="station-ghost" aria-hidden>
          {index}
        </span>
      </div>
      {station.paragraphs.map((paragraph) => (
        <p key={paragraph}>
          <RichText text={paragraph} />
        </p>
      ))}
      {station.points?.length ? (
        <ul className="station-points">
          {station.points.map((point) => (
            <li key={point}>
              <RichText text={point} />
            </li>
          ))}
        </ul>
      ) : null}
      {station.callout ? (
        <div className="callout">
          <div className="callout-label">{station.callout.label}</div>
          <p>
            <RichText text={station.callout.text} />
          </p>
        </div>
      ) : null}
      {station.figure ? (
        <ImageZoom
          src={station.figure.src}
          alt={station.figure.alt}
          caption={station.figure.caption}
        />
      ) : null}
    </section>
  );
}
