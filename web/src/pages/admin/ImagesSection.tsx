import { useEffect, useRef, useState } from 'react';
import { deleteImage, updateImage, uploadImage } from '../../api/adminApi';
import { useLanguage } from '../../context/languageContext';
import { orNull, useAction, type SectionProps } from './adminUtils';

function ImagesSection({ token, product, onSaved }: SectionProps) {
  const { t } = useLanguage();
  const { error, busy, run } = useAction();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [alt, setAlt] = useState('');
  const [primary, setPrimary] = useState(product.images.length === 0); // the first photo is primary by default
  const fileInput = useRef<HTMLInputElement>(null);

  // An object URL keeps the file in memory until revoked
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    run(async () => {
      await uploadImage(token, product.id, file, orNull(alt) ?? undefined, primary);
      setFile(null);
      setAlt('');
      setPrimary(false);
      if (fileInput.current) fileInput.current.value = '';
      await onSaved();
    });
  }

  const patch = (id: number, body: Parameters<typeof updateImage>[2]) =>
    run(async () => { await updateImage(token, id, body); await onSaved(); });

  const remove = (id: number) => {
    if (window.confirm(t('admin.confirmDelete'))) {
      run(async () => { await deleteImage(token, id); await onSaved(); });
    }
  };

  return (
    <section className="admin-card">
      <h2>{t('admin.images')}</h2>

      <div className="admin-images">
        {product.images.map((img) => (
          <figure key={img.id} className="admin-image">
            {img.url && <img src={img.url} alt={img.alt_text ?? ''} />}
            <div className="field">
              <label htmlFor={`img-alt-${img.id}`}>{t('admin.alt')}</label>
              {/* Uncontrolled: saved on blur, only when the text changed */}
              <input
                id={`img-alt-${img.id}`} maxLength={255} defaultValue={img.alt_text ?? ''}
                onBlur={(e) => {
                  const value = orNull(e.target.value);
                  if (value !== img.alt_text) patch(img.id, { alt_text: value });
                }}
              />
            </div>
            {img.is_primary ? (
              <strong>{t('admin.primary')}</strong>
            ) : (
              <button className="btn btn--ghost" type="button" disabled={busy} onClick={() => patch(img.id, { is_primary: true })}>
                {t('admin.makePrimary')}
              </button>
            )}
            <button className="btn btn--ghost" type="button" disabled={busy} onClick={() => remove(img.id)}>
              {t('admin.delete')}
            </button>
          </figure>
        ))}
      </div>

      <form className="admin-row" onSubmit={upload}>
        <div className="field">
          <label htmlFor="img-file">{t('admin.upload')}</label>
          <input
            id="img-file" ref={fileInput} type="file" required
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>
        {preview && <img className="admin-preview" src={preview} alt="" />}
        <div className="field">
          <label htmlFor="img-alt">{t('admin.alt')}</label>
          <input id="img-alt" maxLength={255} value={alt} onChange={(e) => setAlt(e.target.value)} />
        </div>
        <label className="admin-check">
          <input type="checkbox" checked={primary} onChange={(e) => setPrimary(e.target.checked)} />
          {t('admin.primary')}
        </label>
        <button className="btn btn--primary" type="submit" disabled={busy || !file}>{t('admin.upload')}</button>
      </form>
      {error && <p className="auth-form__error">{error}</p>}
    </section>
  );
}

export default ImagesSection;
