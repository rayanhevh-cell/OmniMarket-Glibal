import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { resolveLocalAssetUrl } from '../data/localAssets';

const PROXY_ELIGIBLE_SUFFIXES = [
  'nooncdn.com',
  'aliexpress-media.com',
  'alicdn.com',
  'staticbg.com',
  'kwcdn.com',
];

function isProxyEligibleExternalUrl(url: string): boolean {
  if (!/^https:\/\//i.test(url)) return false;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return PROXY_ELIGIBLE_SUFFIXES.some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`),
    );
  } catch {
    return false;
  }
}

export interface ResilientImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> {
  src?: string;
  onAllFailed?: () => void;
}

export function ResilientImage({
  src = '',
  alt = '',
  decoding = 'async',
  onAllFailed,
  ...rest
}: ResilientImageProps) {
  const resolvedUrl = resolveLocalAssetUrl(src);
  const canProxy = isProxyEligibleExternalUrl(resolvedUrl);

  // stage 0 = direct resolved URL
  // stage 1 = /api/image-proxy for external CDN URLs, or delayed same-URL retry for local assets
  // stage 2 = second proxy attempt before giving up
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    setStage(0);
    setRetryNonce(0);
  }, [resolvedUrl]);

  if (!resolvedUrl) return null;

  let activeSrc = resolvedUrl;
  let activeReferrerPolicy: ImgHTMLAttributes<HTMLImageElement>['referrerPolicy'] =
    /^https?:\/\//i.test(resolvedUrl) ? 'no-referrer' : undefined;

  if (stage >= 1 && canProxy) {
    activeSrc = `/api/image-proxy?url=${encodeURIComponent(resolvedUrl)}${
      stage === 2 ? `&r=${retryNonce}` : ''
    }`;
    activeReferrerPolicy = undefined;
  } else if (stage >= 1 && !canProxy && retryNonce > 0) {
    activeSrc = `${resolvedUrl}${resolvedUrl.includes('?') ? '&' : '?'}r=${retryNonce}`;
  }

  const handleError = () => {
    if (stage === 0) {
      if (canProxy) {
        setStage(1);
      } else {
        window.setTimeout(() => {
          setRetryNonce((n) => n + 1);
          setStage(1);
        }, 350);
      }
      return;
    }
    if (stage === 1 && canProxy) {
      window.setTimeout(() => {
        setRetryNonce((n) => n + 1);
        setStage(2);
      }, 500);
      return;
    }
    onAllFailed?.();
  };

  return (
    <img
      {...rest}
      src={activeSrc}
      alt={alt}
      decoding={decoding}
      referrerPolicy={activeReferrerPolicy}
      onError={handleError}
    />
  );
}
