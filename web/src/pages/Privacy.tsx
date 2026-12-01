import '../styles/site.css';
import { useLanguage } from '../context/languageContext';

const SECTIONS = ['controller', 'data', 'purpose', 'recipients', 'retention', 'rights'];

const STORAGE = [
  { name: 'refresh_token', type: 'cookie' },
  { name: 'cartSession', type: 'localStorage' },
  { name: 'consent', type: 'localStorage' },
  { name: 'language', type: 'localStorage' },
  { name: 'currency', type: 'localStorage' },
];

function Privacy() {
  const { t } = useLanguage();
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <h1>{t('privacy.title')}</h1>
          <p role="note"><strong>{t('privacy.demoNotice')}</strong></p>
        </div>
      </section>

      <section className="section">
        <div className="container prose">
          {SECTIONS.map((key, i) => (
            <div key={key}>
              <h2>{i + 1}. {t(`privacy.${key}.title`)}</h2>
              <p style={{ whiteSpace: 'pre-line' }}>{t(`privacy.${key}.text`)}</p>
            </div>
          ))}

          <h2>{SECTIONS.length + 1}. {t('privacy.storage.title')}</h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">{t('privacy.storage.name')}</th>
                <th scope="col">{t('privacy.storage.purpose')}</th>
                <th scope="col">{t('privacy.storage.category')}</th>
              </tr>
            </thead>
            <tbody>
              {STORAGE.map(({ name, type }) => (
                <tr key={name}>
                  <td><code>{name}</code> ({type})</td>
                  <td>{t(`privacy.storage.items.${name}`)}</td>
                  <td>{t('privacy.storage.necessary')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>{SECTIONS.length + 2}. {t('privacy.contact.title')}</h2>
          <p>{t('privacy.contact.text')}</p>
        </div>
      </section>
    </main>
  );
}

export default Privacy;