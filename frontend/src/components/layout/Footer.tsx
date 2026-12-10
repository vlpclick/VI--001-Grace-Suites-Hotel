import { SITE_CONFIG } from '@/lib/constants';

export function Footer() {
  return (
    <footer>
      <p>
        © {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.
      </p>
    </footer>
  );
}
