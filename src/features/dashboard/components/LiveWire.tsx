import { useMemo } from 'react';
import { buildSmoothLinePath, type CurvePoint } from './curve';
import styles from './LiveWire.module.scss';

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 40;
/** 顶部留白，让峰值和呼吸光点都不被裁切 */
const TOP_PADDING = 6;

interface LiveWireProps {
  points: number[];
  ariaLabel: string;
  className?: string;
}

/** Recent traffic trace, with a marker for the latest bucket and a dashed idle baseline. */
export function LiveWire({ points, ariaLabel, className }: LiveWireProps) {
  const geometry = useMemo(() => {
    const values = points.filter((value) => Number.isFinite(value));
    if (values.length < 2) return null;

    const max = Math.max(...values);
    const usableHeight = VIEW_HEIGHT - TOP_PADDING;
    const stepX = VIEW_WIDTH / (values.length - 1);

    const coordinates: CurvePoint[] = values.map((value, index) => ({
      x: index * stepX,
      y: VIEW_HEIGHT - (max > 0 ? value / max : 0) * usableHeight,
    }));

    const line = buildSmoothLinePath(coordinates, TOP_PADDING, VIEW_HEIGHT);
    const last = coordinates[coordinates.length - 1];
    return {
      line,
      isFlat: max <= 0,
      lastYRatio: last.y / VIEW_HEIGHT,
    };
  }, [points]);

  const idle = !geometry || geometry.isFlat;

  return (
    <div className={[styles.wire, className].filter(Boolean).join(' ')}>
      {idle ? (
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={ariaLabel}
        >
          <path
            className={styles.idleLine}
            d={`M0 ${VIEW_HEIGHT - 1} L${VIEW_WIDTH} ${VIEW_HEIGHT - 1}`}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ) : (
        <>
          <svg
            className={styles.canvas}
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={ariaLabel}
          >
            <path
              className={styles.line}
              d={geometry.line}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            className={styles.pulse}
            style={{ top: `${(geometry.lastYRatio * 100).toFixed(2)}%` }}
            aria-hidden="true"
          />
        </>
      )}
    </div>
  );
}
