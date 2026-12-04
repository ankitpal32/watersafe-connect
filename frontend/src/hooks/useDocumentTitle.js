import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} | WaterSafe Connect`
      : 'WaterSafe Connect — Drinking-Water Information & Source Traceability';
  }, [title]);
}
