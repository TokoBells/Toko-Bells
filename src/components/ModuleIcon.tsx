import { ErpModuleId } from '../data/modules';

interface ModuleIconProps {
  id: ErpModuleId;
  className?: string;
}

/**
 * Custom layered flat-geometric SVG icons crafted to mirror the visual style
 * of the attached ERP launcher screenshot.
 */
export function ModuleIcon({ id, className = 'w-12 h-12' }: ModuleIconProps) {
  switch (id) {
    case 'inventory':
      // Isometric stacked cube (plum, crimson, amber, gold) matching the reference Inventory icon
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <polygon points="32,8 53,20 32,32 11,20" fill="#F29F3D" />
          <polygon points="11,20 32,32 32,56 11,44" fill="#A53F63" />
          <polygon points="32,32 53,20 53,44 32,56" fill="#6F3865" />
          <polygon points="32,8 42.5,14 21.5,26 11,20" fill="#F7C252" />
          <polygon points="11,20 21.5,26 21.5,50 11,44" fill="#E3594D" />
          <polygon points="21.5,26 32,32 32,56 21.5,50" fill="#8C3661" />
        </svg>
      );

    case 'purchasing':
      // Geometric shopping/procurement bag with layered handles and receipt stripe
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M23 23V18C23 13.0294 27.0294 9 32 9C36.9706 9 41 13.0294 41 18V23"
            stroke="#6F3865"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <rect x="13" y="21" width="38" height="33" rx="6" fill="#188C84" />
          <path d="M13 27C13 23.6863 15.6863 21 19 21H32V54H19C15.6863 54 13 51.3137 13 48V27Z" fill="#2BB5A7" />
          <path d="M32 21H45C48.3137 21 51 23.6863 51 27V38L32 54V21Z" fill="#126D68" />
          <circle cx="24" cy="29" r="2.6" fill="#F7C252" />
          <circle cx="40" cy="29" r="2.6" fill="#F7C252" />
          <path
            d="M26 40.5L30.5 45L39 36"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'sales':
      // Ascending multi-bar chart (plum, crimson, amber, gold) matching the reference Sales icon
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <rect x="11" y="34" width="11" height="20" rx="2" fill="#70355F" />
          <rect x="21" y="25" width="11" height="29" rx="2" fill="#BD3B58" />
          <rect x="31" y="16" width="11" height="38" rx="2" fill="#EB7E3C" />
          <rect x="41" y="9" width="12" height="45" rx="2" fill="#F4C244" />
          <rect x="21" y="34" width="1" height="20" fill="#5A284C" opacity="0.3" />
          <rect x="31" y="25" width="1" height="29" fill="#9E2D46" opacity="0.3" />
          <rect x="41" y="16" width="1" height="38" fill="#C96528" opacity="0.3" />
        </svg>
      );

    case 'fixed-asset':
      // Geometric architectural building / vault pillars in indigo, royal blue, teal, amber
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <polygon points="32,10 54,22 10,22" fill="#3B5C8E" />
          <polygon points="32,10 54,22 32,22" fill="#29436C" />
          <rect x="14" y="22" width="36" height="4" fill="#5F86B8" />
          <rect x="15" y="28" width="7" height="19" rx="1.5" fill="#26A69A" />
          <rect x="28.5" y="28" width="7" height="19" rx="1.5" fill="#4672A8" />
          <rect x="42" y="28" width="7" height="19" rx="1.5" fill="#F29F3D" />
          <rect x="11" y="49" width="42" height="5.5" rx="2" fill="#3B5C8E" />
          <rect x="26" y="49" width="27" height="5.5" rx="2" fill="#29436C" />
        </svg>
      );

    case 'accounting':
      // Bold overlapping % mark (amber, teal, plum) matching the reference Accounting icon
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r="9.5" fill="#F3BA3E" />
          <circle cx="44" cy="44" r="9.5" fill="#6E3B66" />
          <path
            d="M14 50L50 14"
            stroke="#139487"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M32 32L50 14"
            stroke="#24B7A8"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="3.4" fill="#FFFFFF" />
          <circle cx="44" cy="44" r="3.4" fill="#FFFFFF" />
        </svg>
      );

    case 'hris-payroll':
      // Layered team silhouettes (plum, coral, teal, gold) matching the reference Employees icon
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <circle cx="19" cy="25" r="5.5" fill="#9E3C63" />
          <path
            d="M9.5 47C9.5 40.5 13.7 36 19 36C24.3 36 28.5 40.5 28.5 47H9.5Z"
            fill="#873157"
          />
          <circle cx="45" cy="25" r="5.5" fill="#F2AE3D" />
          <path
            d="M35.5 47C35.5 40.5 39.7 36 45 36C50.3 36 54.5 40.5 54.5 47H35.5Z"
            fill="#1AA094"
          />
          <circle cx="32" cy="21" r="6.5" fill="#DF5348" />
          <path
            d="M21 48C21 39.8 25.9 33.5 32 33.5C38.1 33.5 43 39.8 43 48H21Z"
            fill="#EE7E39"
          />
          <path
            d="M32 33.5C38.1 33.5 43 39.8 43 48H32V33.5Z"
            fill="#C7444F"
            opacity="0.35"
          />
          <rect x="24" y="47" width="16" height="4" rx="2" fill="#6E3B66" />
        </svg>
      );

    case 'user-management':
      // Hexagonal geometric gear / shield emblem matching the reference Settings icon
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <polygon points="32,8 52,19.5 52,44.5 32,56 12,44.5 12,19.5" fill="#6E3867" />
          <polygon points="32,8 52,19.5 52,32 32,32" fill="#8C4879" />
          <polygon points="52,32 52,44.5 32,56 32,32" fill="#EA7B36" />
          <polygon points="12,32 32,32 32,56 12,44.5" fill="#9E3B60" />
          <polygon points="32,20 42.5,26 42.5,38 32,44 21.5,38 21.5,26" fill="#FFFFFF" />
          <circle cx="32" cy="29.5" r="4" fill="#F4C244" />
          <path
            d="M25.5 39C26.5 35.8 29 34 32 34C35 34 37.5 35.8 38.5 39"
            fill="#6E3867"
          />
        </svg>
      );
  }
}
