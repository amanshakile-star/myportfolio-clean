import { useEffect } from 'react';

export const BASE_SITE_TITLE = 'Abdushekur Aman - Personal Portfolio';

interface SeoHeadProps {
  title?: string;
  description?: string;
  noIndex?: boolean;
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  noIndex = false,
}) => {
  useEffect(() => {
    const fullTitle =
      !title || title === BASE_SITE_TITLE
        ? BASE_SITE_TITLE
        : `${title} | ${BASE_SITE_TITLE}`;
    document.title = fullTitle;

    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', description);

      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);

      const twDesc = document.querySelector(
        'meta[property="twitter:description"]'
      );
      if (twDesc) twDesc.setAttribute('content', description);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);

    const twTitle = document.querySelector('meta[property="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', fullTitle);

    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (noIndex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.setAttribute('name', 'robots');
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute('content', 'noindex, nofollow');
    } else if (robotsMeta) {
      robotsMeta.setAttribute('content', 'index, follow');
    }
  }, [title, description, noIndex]);

  return null;
};
