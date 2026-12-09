import { useCallback, useEffect, useRef, useState } from 'react';
import { validateImageFile, readFileAsDataUrl } from '../utils/image';

/**
 * Shared file-picking behaviour for the Wardrobe and Search upload modals:
 * validation, drag & drop, object URL preview, and cleanup of the preview URL.
 */
export function useImagePicker({ maxMb = 8 } = {}) {
  const inputRef = useRef(null);
  const previewUrlRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  const releasePreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, []);

  const clearPreview = useCallback(() => {
    releasePreview();
    setPreviewUrl('');
  }, [releasePreview]);

  const reset = useCallback(() => {
    setFile(null);
    setError('');
    clearPreview();
    if (inputRef.current) inputRef.current.value = '';
  }, [clearPreview]);

  const selectFile = useCallback(async (nextFile) => {
    const validationError = validateImageFile(nextFile, { maxMb });
    if (validationError) {
      setError(validationError);
      return false;
    }

    clearPreview();

    // Object URLs avoid holding a full base64 copy of the image in memory;
    // fall back to FileReader for environments without createObjectURL.
    if (typeof URL.createObjectURL === 'function') {
      const url = URL.createObjectURL(nextFile);
      previewUrlRef.current = url;
      setPreviewUrl(url);
    } else {
      try {
        setPreviewUrl(await readFileAsDataUrl(nextFile));
      } catch {
        setPreviewUrl('');
      }
    }

    setFile(nextFile);
    setError('');
    return true;
  }, [clearPreview, maxMb]);

  const openPicker = useCallback(() => inputRef.current?.click(), []);

  useEffect(() => () => {
    releasePreview();
  }, [releasePreview]);

  return {
    inputRef,
    file,
    previewUrl,
    error,
    setError,
    selectFile,
    clearPreview,
    reset,
    openPicker,
  };
}

export default useImagePicker;
