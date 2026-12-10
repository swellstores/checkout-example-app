import type { ComponentChildren, JSX } from 'preact';

// Shared by the components: `swell app push` bundles components/lib into each component that imports it, and only
// .tsx files directly in components/ are components. One look for all of them: a tile, a title over a description,
// and an outline pill for the action, as the checkout's cross-sell draws its offers.

// The checkout's line icons: a 24px grid, a 1.75 stroke in currentColor; a kit slot or a thumbnail sizes them
function icon(paths: JSX.Element) {
  return function Icon({ slot, size = 18 }: { slot?: string; size?: number }) {
    return (
      <svg
        slot={slot}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        {paths}
      </svg>
    );
  };
}

export const GiftIcon = icon(
  <>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
  </>,
);
export const PercentIcon = icon(
  <>
    <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
    <path d="m15 9-6 6M9 9h.01M15 15h.01" />
  </>,
);
export const TruckIcon = icon(
  <>
    <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
    <circle cx="17" cy="18" r="2" />
    <circle cx="7" cy="18" r="2" />
  </>,
);
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />);
export const CheckIcon = icon(<path d="M20 6 9 17l-5-5" />);

/** An amount in the cart's currency, as the checkout writes it. */
export const money = (amount: number, currency: string, locale: string) =>
  new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);

/** A row in the order summary stands bare with a large tile, as the summary's items do. */
export const inSummary = (target: string) => target.startsWith('checkout.summary.');

/** The box around a row: none in the summary, else a card, as the checkout's account and options stand. */
export function Frame({ summary, children }: { summary: boolean; children: ComponentChildren }) {
  return summary ? <>{children}</> : <swell-card>{children}</swell-card>;
}

/** The tile at the start of a row: a photo, else an icon on the quiet background, as the checkout draws a product. */
export function Tile({ size, image, children }: { size: 'small' | 'large'; image?: string | null; children?: ComponentChildren }) {
  return (
    <swell-thumbnail size={size} variant={image ? undefined : 'secondary'}>
      {image ? <img src={image} alt="" /> : children}
    </swell-thumbnail>
  );
}

/** A row: the tile, the title over its description and any more lines, and the action at the end; `top` holds the tile
 * at the top of a tall row. */
export function Row({
  tile,
  title,
  description,
  action,
  top,
  children,
}: {
  tile: ComponentChildren;
  title: ComponentChildren;
  description?: ComponentChildren;
  action?: ComponentChildren;
  top?: boolean;
  children?: ComponentChildren;
}) {
  return (
    <div style={{ display: 'flex', alignItems: top ? 'flex-start' : 'center', gap: 12 }}>
      {tile}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
        <swell-text type="strong">{title}</swell-text>
        {typeof description === 'string' ? (
          <swell-text type="caption" variant="secondary">
            {description}
          </swell-text>
        ) : (
          description
        )}
        {children}
      </div>
      {action}
    </div>
  );
}

/** A row's shape while its content loads: the tile, two lines and the action. */
export function RowSkeleton({ size }: { size: 'small' | 'large' }) {
  const side = `var(--swell-control-${size}-height)`;
  return (
    <div aria-busy="true" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <swell-skeleton
        style={{
          width: side,
          height: side,
          flex: 'none',
          borderRadius: 'var(--swell-thumbnail-border-radius, var(--swell-border-radius))',
        }}
      />
      <div style={{ display: 'grid', gap: 8, flex: 1 }}>
        <swell-skeleton style={{ width: '55%' }} />
        <swell-skeleton size="small" style={{ width: '30%' }} />
      </div>
      <swell-skeleton size="xsmall" style={{ width: 64, height: 'var(--swell-control-xsmall-height)', flex: 'none' }} />
    </div>
  );
}

/** The action of a row: an outline pill, as the checkout's cross-sell adds an offer. */
export function Action({
  label,
  icon,
  secondary,
  busy,
  disabled,
  onClick,
  ...aria
}: {
  label: string;
  icon?: ComponentChildren;
  secondary?: boolean;
  busy?: boolean;
  disabled?: boolean;
  onClick: () => void;
  'aria-label'?: string;
  'aria-pressed'?: boolean;
}) {
  return (
    <swell-button
      type="button"
      size="xsmall"
      shape="pill"
      appearance="outline"
      variant={secondary ? 'secondary' : undefined}
      loading={busy}
      disabled={disabled}
      style={{ flex: 'none' }}
      {...aria}
      // shortcut: @swell/swell-ui 0.1.3 types no click handler on <swell-button> in Preact; spread it until the types carry one
      {...{ onclick: onClick }}
    >
      {icon}
      {label}
    </swell-button>
  );
}
