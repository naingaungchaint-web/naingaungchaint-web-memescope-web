import { Icon, type IconName } from './icons';

export const Skeleton = ({ height = 16, width = '100%' }: { height?: number; width?: number | string }) => (
  <span className="skel" style={{ height, width }} aria-hidden="true" />
);

export const Tiles = ({ n }: { n: number }) => (
  <div className="grid" aria-hidden="true">
    {Array.from({ length: n }, (_, i) => (
      <div className="tile" key={i}>
        <Skeleton height={10} width="55%" />
        <Skeleton height={22} width="80%" />
      </div>
    ))}
  </div>
);

export const DashboardSkeleton = () => (
  <div id="skeleton" className="stack" aria-hidden="true">
    <section className="panel stack">
      <Skeleton height={14} width={220} />
      <Skeleton height={38} width={260} />
      <Skeleton height={12} width="70%" />
    </section>
    <Tiles n={4} />
    <Tiles n={4} />
    <section className="panel"><Skeleton height={300} /></section>
  </div>
);

export const Empty = ({ icon, title, text }: { icon: IconName; title: string; text: string }) => (
  <section className="panel empty">
    <Icon name={icon} />
    <h2>{title}</h2>
    <p>{text}</p>
  </section>
);
