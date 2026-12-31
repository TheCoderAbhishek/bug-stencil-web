import { config, type IconDefinition } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';
import { faCircle as faCircleEmpty } from '@fortawesome/free-regular-svg-icons';
import {
  faArrowRightFromBracket,
  faBan,
  faBolt,
  faBoxArchive,
  faBullseye,
  faCheck,
  faChevronDown,
  faChevronLeft,
  faCircleCheck,
  faCircleDot,
  faCircleExclamation,
  faCircleHalfStroke,
  faCircleInfo,
  faCopy,
  faEllipsisVertical,
  faEye,
  faEyeSlash,
  faFilter,
  faFolder,
  faGlobe,
  faImage,
  faInbox,
  faLayerGroup,
  faLink,
  faLinkSlash,
  faList,
  faMobileScreenButton,
  faMoon,
  faPaperPlane,
  faPen,
  faPlus,
  faRepeat,
  faRotate,
  faSpinner,
  faSun,
  faTrashCan,
  faTriangleExclamation,
  faUser,
  faWifi,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { cx } from '@/shared/lib/cx';

// The styles are bundled above. Injected styles would need a looser content security policy.
config.autoAddCss = false;

const icons = {
  archive: faBoxArchive,
  ban: faBan,
  bolt: faBolt,
  check: faCheck,
  copy: faCopy,
  dot: faCircleDot,
  down: faChevronDown,
  error: faCircleExclamation,
  eye: faEye,
  eyeOff: faEyeSlash,
  filter: faFilter,
  folder: faFolder,
  globe: faGlobe,
  half: faCircleHalfStroke,
  image: faImage,
  inbox: faInbox,
  info: faCircleInfo,
  layers: faLayerGroup,
  left: faChevronLeft,
  link: faLink,
  list: faList,
  mobile: faMobileScreenButton,
  moon: faMoon,
  more: faEllipsisVertical,
  ok: faCircleCheck,
  pen: faPen,
  plus: faPlus,
  radioEmpty: faCircleEmpty,
  repeat: faRepeat,
  rotate: faRotate,
  send: faPaperPlane,
  signOut: faArrowRightFromBracket,
  spinner: faSpinner,
  sun: faSun,
  target: faBullseye,
  trash: faTrashCan,
  unlink: faLinkSlash,
  user: faUser,
  warning: faTriangleExclamation,
  wifi: faWifi,
  close: faXmark,
} satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof icons;

interface IconProps {
  name: IconName;
  /** Height in pixels. */
  size?: number;
  className?: string;
  spin?: boolean;
}

/** Decorative. The text beside it, or the button's label, carries the meaning. */
export function Icon({ name, size = 14, className, spin }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={cx('inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size * 1.25, height: size * 1.25, fontSize: size }}
    >
      <FontAwesomeIcon icon={icons[name]} spinPulse={spin} />
    </span>
  );
}
