# Architektura systemu — TNDC Jewelry House

> Decyzje kanoniczne: [`plans/roadmap.uk.md`](./plans/roadmap.uk.md) (D1–D8). Źródło prawdy dla schematu: [`schema.dbml`](./schema.dbml).

## 1. Problem i zakres

**Produkt:** rodzinny sklep internetowy z biżuterią z algorytmami personalizacji UX (praca inżynierska).

**Aktorzy:** gość; zarejestrowany klient; menedżer (`Manager`) i administrator (`Admin`) zarządzający katalogiem.

**W zakresie:**
- katalog, kategorie, filtry, karta produktu, nowości;
- koszyk (gość i zalogowany — oba w bazie), zamówienia, płatności w trybie sandbox (LiqPay / Monobank);
- własne uwierzytelnianie (D1), trzy języki `uk` / `pl` / `en` (D8);
- wyszukiwanie leksykalne + semantyczne (pgvector), rekomendacje, telemetria zachowań (za zgodą, RODO);
- panel administratora (katalog, ceny, zdjęcia, kursy do wyświetlania);
- architektura warstwowa, Docker Compose.

**Poza zakresem:**
- przechowywanie danych kart (PCI-DSS — dane zostają u operatora płatności);
- drugi rynek / druga waluta rozliczeniowa (D3);
- pełny CRM.

## 2. Diagram kontekstu

Przeglądarka rozmawia tylko z frontendem i API. FastAPI jest jedynym klientem bazy danych. Usługa `embedder` zamienia tekst na wektory; zadania wsadowe (`jobs`) piszą do bazy bezpośrednio.

```mermaid
flowchart LR
  browser[Przeglądarka]
  web[Vite_React]
  api[FastAPI]
  db[(Postgres_16_pgvector)]
  media[Pliki_media]
  embedder[Embedder_e5_small]
  jobs[Zadania_wsadowe]
  mail[Email]
  pay[Bramki_płatności]

  browser --> web --> api
  api --> db
  api --> media
  api --> embedder
  api --> mail
  api --> pay
  jobs --> db
  jobs --> embedder
```

## 3. Kontenery (Docker Compose)

| Usługa | Odpowiedzialność | Zależy od |
|--------|------------------|-----------|
| `web` | Vite + React + TS, routing klienta | `api` |
| `api` | FastAPI: reguły biznesowe, auth, walidacja, rekomendacje, wyszukiwanie, panel admina; serwuje zdjęcia z `/media` | `postgres`, `embedder` |
| `postgres` | PostgreSQL 16 + pgvector: katalog, koszyki, zamówienia, zdarzenia, embeddingi | — |
| `embedder` | Model `multilingual-e5-small` (384 wymiary), endpoint `embed` (D5) | — |
| `jobs` | Skrypty z `api/scripts/` uruchamiane ręcznie / z crona | `postgres`, `embedder` |


## 4. Warstwy backendu (`api/app/`)

Zasada: **router → service → repository → model**. Każda warstwa zna tylko warstwę pod sobą.

| Katalog | Rola |
|---------|------|
| `main.py` | Tworzy aplikację: CORS, middleware `request_id` + log JSON z czasem trwania, globalne handlery błędów, `/health`, `/ready`, podłączenie routerów, `/media` |
| `core/` | Konfiguracja (`Settings`), bezpieczeństwo (argon2id, JWT), rate limit, wysyłka e-maili |
| `db/` | `engine`, `SessionLocal`, `Base` |
| `dependencies.py` | `get_db`, `get_current_user`, `get_optional_user`, `require_role` |
| `models/` | Modele ORM SQLAlchemy 2.0 (tabele) |
| `schemas/` | Schematy Pydantic — kontrakt żądań/odpowiedzi i OpenAPI (`/docs`) |
| `routers/` | Endpointy HTTP: `auth`, `catalog`, `cart`, `orders`, `search`, `recommendations`, `telemetry`, `exchange_rates`, `admin_catalog`, `admin_analytics` |
| `services/` | Logika biznesowa; `recommendation/` (algorytmy), `search/` (wyszukiwanie hybrydowe), `payments/` (abstrakcja bramki) |
| `repositories/` | Wyłącznie zapytania SQL |
| `../alembic/versions/` | Migracje schematu |
| `../scripts/` | `seed`, `import_products`, `build_embeddings`, `refresh_popularity`, `expire_pending_orders`, `anonymize_events`, `eval_search` |

## 5. Model danych

Model logiczny: [`schema.dbml`](./schema.dbml). Diagramy: [schema.svg](./diagrams/schema.svg), [schema.png](./diagrams/schema.png).


### 5.1 Koszyk

1. **Gość:** koszyk jest w bazie (`carts.session_token`). Token generuje API przy pierwszym żądaniu i zwraca w nagłówku `X-Cart-Session`; frontend przechowuje go i odsyła w kolejnych żądaniach. W `localStorage` jest tylko token, nie zawartość koszyka.
2. **Zalogowany:** koszyk przypisany do `carts.user_id`, dostępny na każdym urządzeniu.
3. **Po zalogowaniu / rejestracji:** koszyk gościa łączony jest z koszykiem użytkownika; ta sama pozycja — **sumowanie ilości**. Zdarzenia gościa (`user_events`) są przypisywane do użytkownika.
4. Pozycja koszyka wskazuje **wariant** i ilość; `unit_price_at_add` zapamiętuje cenę w chwili dodania.

### 5.2 Uwierzytelnianie i profil (D1)

- Hasło tylko jako hash argon2id w `users.password_hash`.
- Access JWT (15 min) w nagłówku `Authorization`; refresh token rotowany, w ciasteczku httpOnly, w bazie tylko jego hash (`refresh_tokens`).
- Blokada konta po nieudanych logowaniach (`failed_login_attempts`, `locked_until`).
- Weryfikacja e-mail i reset hasła przez jednorazowe tokeny (`email_verification_tokens`, `password_reset_tokens`).
- `user_profiles`: dane osobowe, preferowany język, zgody (`consent_analytics` warunkuje telemetrię).
- Role: `User`, `Manager`, `Admin`.

### 5.3 Ceny i waluty (D3, D6, D9)

- **Jeden rynek — Ukraina.** Ceny sprzedaży, koszyk, zamówienie i płatność wyłącznie w **UAH** z `variant_prices`. Tabeli `markets` nie ma.
- `exchange_rates` (D9, panel admina): kurs ustawiany ręcznie lub pobrany z NBU, **tylko do wyświetlania** przybliżonej ceny (≈ PLN / USD) na frontendzie. Nie wpływa na rozliczenia.
- `price_history`: historia cen dla dyrektywy Omnibus (najniższa cena z 30 dni przed promocją).

### 5.4 Encje

- Użytkownicy: `users`, `user_profiles`, `refresh_tokens`, `email_verification_tokens`, `password_reset_tokens`
- Katalog: `categories`, `category_translations`, `products`, `product_translations`, `product_variants`, `variant_prices`, `price_history`, `product_images`, `gemstones`, `product_gemstones`, `product_embeddings` (`vector(384)`, klucz `product_id, locale, model_name`)
- Handel: `carts`, `cart_items`, `orders`, `order_items`, `payments`, `shipping_methods`, `user_addresses`, `favorites`
- Telemetria i personalizacja: `user_events`, `search_queries`, `recommendation_cache`
- Waluty (wyświetlanie): `exchange_rates`

Teksty produktów w `uk` / `pl` / `en` są w `product_translations` (D4, D8); są też wejściem do wyszukiwania semantycznego.

## 6. Kluczowe sekwencje

### 6.1 Przeglądanie → koszyk
- Każde żądanie katalogu/koszyka przechodzi przez `get_cart_owner`: zalogowany → `user_id`, gość → `X-Cart-Session`.
- Dodanie do koszyka sprawdza dostępność wariantu i stan magazynu (409 przy braku).

### 6.2 Checkout
- Blokada wierszy wariantów (`SELECT … FOR UPDATE`), utworzenie `orders` + `order_items` (snapshot nazwy i ceny), e-mail, zdarzenie `purchase`.
- Płatność: przekierowanie do bramki sandbox; dane karty nie trafiają do systemu.

### 6.3 Rekomendacje i wyszukiwanie
- Zdarzenia z frontendu (`/events`) zapisywane tylko za zgodą.
- Rekomendacje: podobieństwo treści (cosinus wektorów cech) + historia użytkownika + popularność + nowość → kombinacja → reguły biznesowe; wynik w `recommendation_cache`.
- Wyszukiwanie: leksykalne (`products.search_vector`) + semantyczne (pgvector); przy niedostępnym `embedder` zostaje leksykalne.

## 7. Routing frontendu (Vite + React Router)

| Strona | Ścieżka |
|--------|---------|
| Strona główna | `/` |
| Kategorie | `/categories` |
| Wyszukiwanie | `/search` |
| Produkt | `/products/:slug` |
| Koszyk | `/cart` |
| Checkout | `/checkout` |
| Zamówienie | `/orders/:number` |
| O nas / Kontakt | `/about`, `/contact` |
| Logowanie / Rejestracja / Konto | `/login`, `/register`, `/account` |
| Weryfikacja e-mail / reset hasła | `/verify-email`, `/forgot-password`, `/reset-password` |
| Panel admina | `/admin/products`, `/admin/products/new`, `/admin/products/:id`, `/admin/rates` |

Frontend pozostaje na **Vite + React + React Router**

## 8. Środowiska

- `.env` — w `.gitignore` (sekrety); `.env.example` — w repozytorium (tylko nazwy zmiennych).

## 9. Bezpieczeństwo i testy

- Autoryzacja przez role (`require_role`); `/admin/*` tylko `Manager` / `Admin`, kursy walut tylko `Admin`.
- Walidacja obowiązkowa na backendzie (Pydantic), minimalna na frontendzie.
- Upload zdjęć tylko dla admina: weryfikacja po zawartości, WebP, usunięcie EXIF.
- Rate limit na wrażliwych endpointach, logi JSON z `request_id`.
- Testy: pytest dla każdego modułu (`api/tests/`).

## 10. Decyzje

Pełna lista D1–D8 — w [`plans/roadmap.uk.md`](./plans/roadmap.uk.md). Skrót:

- **D1** — własne uwierzytelnianie w FastAPI (nie Supabase Auth).
- **D2** — Postgres 16 + pgvector w Docker Compose.
- **D3** — jeden rynek: Ukraina (UAH, Nowa Poczta, LiqPay/Monobank); brak tabeli `markets`.
- **D4** — tłumaczenia w `product_translations` / `category_translations`.
- **D5** — embeddingi `multilingual-e5-small`, 384 wymiary, z wersją modelu.
- **D6** — ceny tylko w UAH z `variant_prices`, bez przeliczania kursów przy rozliczeniu.
- **D8** — języki `uk` (główny), `pl`, `en`; język to tylko UI/treść, nie rynek.
- **D9** (projekt: [`plans/admin-panel.uk.md`](./plans/admin-panel.uk.md)) — ręczne kursy walut wyłącznie do wyświetlania; rozliczenia w UAH bez zmian.
