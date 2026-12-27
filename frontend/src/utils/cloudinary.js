/**
 * Optimize a Cloudinary image URL with f_auto, q_auto:good, and optional width.
 * Returns non-Cloudinary or empty URLs unchanged.
 */
export function optimizeCloudinaryUrl(url, width) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  const [prefix, rest] = url.split('/upload/');
  if (!rest) return url;

  // Avoid duplicating transformations if already present
  const firstSegment = rest.split('/')[0];
  const hasTransforms = firstSegment.includes('f_auto') || firstSegment.includes('q_auto');

  const transforms = ['f_auto', 'q_auto:good'];
  if (width) transforms.push(`w_${width}`);

  if (hasTransforms) {
    if (width && !firstSegment.includes('w_')) {
      return `${prefix}/upload/w_${width},${rest}`;
    }
    return url;
  }

  return `${prefix}/upload/${transforms.join(',')}/${rest}`;
}

/**
 * Generate a responsive srcSet string for Cloudinary images.
 */
export function getCloudinarySrcSet(url, widths = [400, 800, 1200]) {
  if (!url || typeof url !== 'string') return undefined;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return undefined;
  }
  return widths
    .map((w) => `${optimizeCloudinaryUrl(url, w)} ${w}w`)
    .join(', ');
}
