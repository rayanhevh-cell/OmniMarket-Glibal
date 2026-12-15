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

function getOptimizedCdnThumbnailUrl(url: string): string | null {
  if (!/^https:\/\//i.test(url)) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (
      (host === 'aliexpress-media.com' ||
        host.endsWith('.aliexpress-media.com') ||
        host === 'alicdn.com' ||
        host.endsWith('.alicdn.com')) &&
      /\/kf\/[^/?#]+\.(?:jpe?g|png)$/i.test(parsed.pathname) &&
      !parsed.search
    ) {
      return `${url}_480x480q75.jpg_.webp`;
    }
    if (
      (host === 'nooncdn.com' || host.endsWith('.nooncdn.com')) &&
      parsed.searchParams.get('width') === '800'
    ) {
      parsed.searchParams.set('width', '480');
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export interface ResilientImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> {
  src?: string;
  variant?: 'thumb' | 'full';
  onAllFailed?: () => void;
}

export function ResilientImage({
  src = '',
  alt = '',
  loading = 'lazy',
  decoding = 'async',
  variant = 'thumb',
  onAllFailed,
  ...rest
}: ResilientImageProps) {
  const resolvedUrl = resolveLocalAssetUrl(src);
  const canProxy = isProxyEligibleExternalUrl(resolvedUrl);
  const optimizedUrl =
    variant === 'full' ? null : getOptimizedCdnThumbnailUrl(resolvedUrl);

  // When optimizedUrl exists:
  // stage 0 = fast WebP/resized CDN thumbnail (~10-25 KB)
  // stage 1 = unmodified original resolvedUrl
  // stage 2 = /api/image-proxy on resolvedUrl
  // When optimizedUrl is null:
  // stage 0 = direct resolvedUrl
  // stage 1 = /api/image-proxy for external CDN URLs, or delayed retry for local assets
  // stage 2 = second proxy attempt before giving up
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    setStage(0);
    setRetryNonce(0);
  }, [resolvedUrl]);

  if (!resolvedUrl) return null;

  let activeSrc = optimizedUrl || resolvedUrl;
  let activeReferrerPolicy: ImgHTMLAttributes<HTMLImageElement>['referrerPolicy'] =
    /^https?:\/\//i.test(activeSrc) ? 'no-referrer' : undefined;

  if (optimizedUrl) {
    if (stage === 1) {
      activeSrc = resolvedUrl;
      activeReferrerPolicy = 'no-referrer';
    } else if (stage >= 2 && canProxy) {
      activeSrc = `/api/image-proxy?url=${encodeURIComponent(resolvedUrl)}&r=${retryNonce}`;
      activeReferrerPolicy = undefined;
    }
  } else if (stage >= 1 && canProxy) {
    activeSrc = `/api/image-proxy?url=${encodeURIComponent(resolvedUrl)}${
      stage === 2 ? `&r=${retryNonce}` : ''
    }`;
    activeReferrerPolicy = undefined;
  } else if (stage >= 1 && !canProxy && retryNonce > 0) {
    activeSrc = `${resolvedUrl}${resolvedUrl.includes('?') ? '&' : '?'}r=${retryNonce}`;
  }

  const handleError = () => {
    if (stage === 0) {
      if (optimizedUrl || canProxy) {
        setStage(1);
      } else {
        window.setTimeout(() => {
          setRetryNonce((n) => n + 1);
          setStage(1);
        }, 250);
      }
      return;
    }
    if (stage === 1 && canProxy) {
      window.setTimeout(() => {
        setRetryNonce((n) => n + 1);
        setStage(2);
      }, 300);
      return;
    }
    onAllFailed?.();
  };

  return (
    <img
      {...rest}
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      referrerPolicy={activeReferrerPolicy}
      onError={handleError}
    />
  );
}
