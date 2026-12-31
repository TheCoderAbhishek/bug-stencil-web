import { cx } from '@/shared/lib/cx';
import { StencilBug } from './StencilBug';

/** "adaptive" is small on phones and medium from tablet width. */
export function Logo({ size = 'adaptive' }: { size?: 'adaptive' | 'large' }) {
  const large = size === 'large';
  return (
    <span className={cx('inline-flex items-center', large ? 'gap-3' : 'gap-2 tablet:gap-3')} dir="ltr">
      <span
        className={cx(
          'material-gold grid shrink-0 place-items-center text-on-gold',
          large ? 'size-11 rounded-[11.5px]' : 'size-7 rounded-[7px] tablet:size-[34px] tablet:rounded-[9px]',
        )}
      >
        <StencilBug className="size-[65%] bg-current" />
      </span>
      <span
        className={cx(
          'font-stencil leading-none font-bold text-on-header-brand',
          large ? 'text-[35px]' : 'text-[22px] tablet:text-[27px]',
        )}
      >
        BugStencil
      </span>
    </span>
  );
}
