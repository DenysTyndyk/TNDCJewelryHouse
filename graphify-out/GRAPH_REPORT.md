# Graph Report - TNDCJewelryHouse  (2026-12-02)

## Corpus Check
- 222 files · ~84,036 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 9, .avif 4, .css 3)

## Summary
- 1871 nodes · 5986 edges · 84 communities (77 shown, 7 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 567 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c20d7202`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- test_recommendations_api.py
- useLanguage
- Kamienie milowe
- package.json
- Architecture Workshop (Student-Owned)
- sqlalchemy_orm
- compilerOptions
- web
- catalog_service.py
- compilerOptions
- app/main.py
- CLAUDE.md
- API — baza danych i migracje (Milestone 1)
- .oxlintrc.json
- orders.py
- catalogApi.ts
- tsconfig.json
- Product
- cart_service.py
- order_repository.py
- admin_catalog_service.py
- authContext.tsx
- test_admin_catalog.py
- package.json
- UserEvent
- adminApi.ts
- recommendation_repository.py
- eval_search.py
- types/index.ts
- test_cart.py
- ProductFilter
- test_catalog_api.py
- telemetry_service.py
- user_repository.py
- auth_service.py
- postgres
- test_auth_flows.py
- create_access_token
- routers/auth.py
- api
- environment
- test_hybrid_rules.py
- recommendation_repository.py
- jobs
- AdminRates.tsx
- Product.tsx
- InvalidSignature
- test_auth_negative.py
- exchange_rates.py
- FastAPI
- get_by_email
- healthcheck
- test_checkout.py
- test_preferences.py
- ProductVariant
- test_payment.py
- order.py
- order_service.py
- test_events.py
- embedder
- test_tracking_flows.py
- enums.py
- conftest.py
- seed.py
- sqlalchemy
- VariantPrice
- TNDC Jewelry House — Web (Phase 1)
- Панель адміністратора + ручні курси валют: план (на узгодження)
- routers/search.py
- test_search_service.py
- build_embeddings.py
- EmbedderUnavailable
- Architektura systemu — TNDC Jewelry House
- Обране + згоди (RODO) + політика приватності + RLS: план
- favorite_repository.py
- Частина 1. Висувна плашка згоди (RODO)
- get_current_user
- require_role
- 5. Model danych
- TNDC Jewelry House

## God Nodes (most connected - your core abstractions)
1. `useLanguage()` - 75 edges
2. `Currency` - 62 edges
3. `Product` - 61 edges
4. `EventType` - 60 edges
5. `ProductVariant` - 54 edges
6. `UserEvent` - 41 edges
7. `Category` - 40 edges
8. `_setup()` - 40 edges
9. `useAuth()` - 40 edges
10. `Base` - 37 edges

## Surprising Connections (you probably didn't know these)
- `F3. Роутер `favorites.py` (усе через `get_current_user`)` --references--> `get_current_user()`  [INFERRED]
  docs/plans/favorites.uk.md → api/app/dependencies.py
- `M1 — Schemat bazy i migracje (1–2 tygodnie)` --references--> `CartStatus`  [INFERRED]
  docs/plans/roadmap.pl.md → api/app/models/enums.py
- `M1 — Схема БД і міграції (1–2 тижні)` --references--> `CartStatus`  [INFERRED]
  docs/plans/roadmap.uk.md → api/app/models/enums.py
- `M4 — Koszyk, zamówienia, płatności (3–4 tygodnie)` --references--> `PaymentProvider`  [INFERRED]
  docs/plans/roadmap.pl.md → api/app/models/enums.py
- `M4 — Кошик, замовлення, платежі (3–4 тижні)` --references--> `PaymentProvider`  [INFERRED]
  docs/plans/roadmap.uk.md → api/app/models/enums.py

## Import Cycles
- None detected.

## Communities (84 total, 7 thin omitted)

### Community 0 - "test_recommendations_api.py"
Cohesion: 0.09
Nodes (42): _published(), test_favorites_alone_switch_to_hybrid_and_are_hidden(), test_without_consent_favorites_are_ignored(), test_delete_missing_is_204(), test_put_twice_keeps_one_row(), test_unpublished_is_404(), _user(), test_also_viewed_ranks_by_distinct_viewers() (+34 more)

### Community 1 - "useLanguage"
Cohesion: 0.08
Nodes (50): F5. Фронтенд, M3 — Katalog + i18n (2–3 tygodnie), M3 — Каталог + i18n (2–3 тижні), Реєстр ризиків (топ), react, react-router-dom, App(), AdminRoute() (+42 more)

### Community 2 - "Kamienie milowe"
Cohesion: 0.05
Nodes (39): Architektura (skrót), Diploma roadmap — TNDC Jewelry House, Kamienie milowe, Kolejność i zależności, Kontekst, M0 — Stabilizacja (1–2 dni), M10 — Wdrożenie i dokumentacja (3–4 tygodnie, równolegle), M1 — Schemat bazy i migracje (1–2 tygodnie) (+31 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (33): oxlint, react-dom, tailwindcss, @tailwindcss/vite, @types/node, @types/react, @types/react-dom, vite (+25 more)

### Community 4 - "Architecture Workshop (Student-Owned)"
Cohesion: 0.15
Nodes (13): A. Context & goals, Architecture Workshop (Student-Owned), B. System context, C. Containers (high-level deployable pieces), D. Responsibility split checklist, E. Data, F. Key flows (sequences), G. Next.js routing map (App Router) (+5 more)

### Community 5 - "sqlalchemy_orm"
Cohesion: 0.09
Nodes (5): get_db(), get_cart_owner(), add_favorite(), list_favorite_ids(), list_favorites()

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, allowJs, erasableSyntaxOnly, jsx, lib, module (+12 more)

### Community 7 - "web"
Cohesion: 0.18
Nodes (11): context, dockerfile, VITE_API_URL, web, build, container_name, depends_on, environment (+3 more)

### Community 8 - "catalog_service.py"
Cohesion: 0.11
Nodes (26): get_product(), list_categories(), list_products(), CategoryNode, GemstoneOut, ImageOut, ProductDetail, ProductFilter (+18 more)

### Community 9 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 10 - "app/main.py"
Cohesion: 0.12
Nodes (9): conflict_handler(), health(), invalid_image_handler(), log_event(), not_found_handler(), ready(), request_context(), RequestIdFilter (+1 more)

### Community 11 - "CLAUDE.md"
Cohesion: 0.20
Nodes (9): 1. Code Comments (CRITICAL), 3. Security, Architecture & Design Guidelines, Development & Execution Commands, Docker (Preferred Runtime), File Access & Environment Restrictions, Navigation & Project Context Rules, Non-Negotiable Rules & Standards (+1 more)

### Community 12 - "API — baza danych i migracje (Milestone 1)"
Cohesion: 0.29
Nodes (6): API — baza danych i migracje (Milestone 1), Decyzje odzwierciedlone w schemacie, Kolejność migracji, Lista kontrolna dla wygenerowanej migracji `0002`, Uruchomienie, Zadania okresowe (serwis `jobs`)

### Community 13 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 14 - "orders.py"
Cohesion: 0.12
Nodes (12): cancel_order(), create_order(), get_order(), list_orders(), list_shipping_methods(), _check_delivery_details(), CheckoutError, DeliveryDetailsError (+4 more)

### Community 15 - "catalogApi.ts"
Cohesion: 0.09
Nodes (52): extractErrorMessage(), forgotPassword(), login(), logout(), me(), register(), request(), resetPassword() (+44 more)

### Community 19 - "Product"
Cohesion: 0.18
Nodes (23): Category, Gemstone, Product, ProductGemstone, ProductImage, ProductTranslation, get_product_by_slug(), list_categories() (+15 more)

### Community 20 - "cart_service.py"
Cohesion: 0.10
Nodes (40): Cart, CartItem, CartStatus, add_item(), delete_item(), get_active_cart(), get_item(), get_item_by_variant() (+32 more)

### Community 21 - "order_repository.py"
Cohesion: 0.27
Nodes (12): Order, get_active_shipping_method(), get_order(), list_active_shipping_methods(), list_order_items(), list_orders(), lock_purchasable_variants(), lock_stale_pending_orders() (+4 more)

### Community 22 - "admin_catalog_service.py"
Cohesion: 0.05
Nodes (81): add_gemstone(), create_category(), create_product(), create_variant(), delete_image(), delete_product(), delete_variant(), get_product() (+73 more)

### Community 23 - "authContext.tsx"
Cohesion: 0.19
Nodes (10): clearCartSession(), AuthContext, AuthProvider(), applyUser(), changeLanguage(), signIn(), AuthContextValue, AuthResult (+2 more)

### Community 25 - "test_admin_catalog.py"
Cohesion: 0.11
Nodes (29): Role, test_events_by_day_counts_new_events(), test_query_limits_validated(), test_requires_admin_role(), test_top_products_counts_and_orders(), _today_count(), _auth(), _png() (+21 more)

### Community 26 - "package.json"
Cohesion: 0.67
Nodes (3): dependencies, typescript@^7.0.2, typescript

### Community 27 - "UserEvent"
Cohesion: 0.20
Nodes (14): UserEvent, anonymize_older_than(), anonymize_user_events(), bulk_insert_events(), count_events_by_day(), existing_ids(), link_guest_events(), top_products() (+6 more)

### Community 28 - "adminApi.ts"
Cohesion: 0.09
Nodes (61): addGemstone(), adminRequest(), ApiError, createProduct(), createVariant(), deleteImage(), deleteProduct(), deleteVariant() (+53 more)

### Community 29 - "recommendation_repository.py"
Cohesion: 0.12
Nodes (24): also_viewed(), for_you(), recently_viewed(), similar(), RecommendationOut, build_vectors(), cosine(), _normalize() (+16 more)

### Community 30 - "eval_search.py"
Cohesion: 0.25
Nodes (12): evaluate(), main(), mrr_at(), ndcg_at(), percentile(), precision_at(), _rank_timed(), to_markdown() (+4 more)

### Community 31 - "types/index.ts"
Cohesion: 0.08
Nodes (37): Suggestion, COLORS, FINENESS, GEMSTONES, METALS, PanelFilters, Props, SORTS (+29 more)

### Community 32 - "test_cart.py"
Cohesion: 0.23
Nodes (21): _add(), _guest(), _lines(), _login(), _register_and_login(), test_add_item_uses_server_price(), test_add_over_free_stock_returns_409(), test_add_where_sum_exceeds_stock_returns_409() (+13 more)

### Community 33 - "ProductFilter"
Cohesion: 0.11
Nodes (16): Settings, M7 — Семантичний пошук e5 + pgvector: план задач, T10. Фронтенд (мінімум), T11. Оцінка трьох варіантів, T12. Документація (польською), T1. Міграція 0008: unaccent і text search config, T2. Embedder як окремий сервіс у Compose, T3. Налаштування і клієнт embedder в API (+8 more)

### Community 34 - "test_catalog_api.py"
Cohesion: 0.23
Nodes (16): score(), _category(), _now(), _product(), _slugs(), test_category_filter_includes_subcategories(), test_cursor_pages_do_not_overlap(), test_cursor_pagination_by_price() (+8 more)

### Community 35 - "telemetry_service.py"
Cohesion: 0.08
Nodes (16): events_by_day(), top_products(), remove_favorite(), ingest_events(), EventBatchIn, EventCountOut, EventIn, TopProductOut (+8 more)

### Community 36 - "user_repository.py"
Cohesion: 0.20
Nodes (23): EmailVerificationToken, PasswordResetToken, RefreshToken, User, create_email_verification_token(), create_password_reset_token(), create_user(), get_by_id() (+15 more)

### Community 37 - "auth_service.py"
Cohesion: 0.16
Nodes (25): create_access_token(), decode_access_token(), generate_refresh_token(), hash_password(), hash_refresh_token(), _pepper(), _verify(), verify_legacy_password() (+17 more)

### Community 38 - "postgres"
Cohesion: 0.18
Nodes (11): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, TZ, container_name, environment, image, ports (+3 more)

### Community 39 - "test_auth_flows.py"
Cohesion: 0.23
Nodes (11): _extract_token_from_log(), _login(), _register(), test_login_is_rate_limited(), test_me_returns_current_user(), test_refresh_reuse_outside_grace_window_revokes_all_sessions(), test_refresh_rotates_the_token_and_issues_a_new_access_token(), test_reset_password_changes_password_and_revokes_sessions() (+3 more)

### Community 40 - "create_access_token"
Cohesion: 0.21
Nodes (21): create_user_profile(), get_profile(), UserResponse, get_me(), set_consents(), set_preferred_language(), tracking_allowed(), _patch() (+13 more)

### Community 41 - "routers/auth.py"
Cohesion: 0.19
Nodes (22): delete_me(), forgot_password(), login(), logout(), me(), refresh(), register(), reset_password() (+14 more)

### Community 42 - "api"
Cohesion: 0.20
Nodes (10): build, container_name, depends_on, ports, restart, volumes, postgres, depends_on (+2 more)

### Community 43 - "environment"
Cohesion: 0.25
Nodes (15): environment, ACCESS_TOKEN_EXPIRE_MINUTES, CORS_ORIGINS, DATABASE_URL, EMBEDDER_URL, EMBEDDING_MODEL, EMBEDDING_VERSION, JWT_ALGORITHM (+7 more)

### Community 44 - "test_hybrid_rules.py"
Cohesion: 0.14
Nodes (17): combine(), novelty(), _scale(), apply_rules(), test_category_limit_is_respected(), test_favorites_weight_lifts_similar_product(), test_novelty_newest_is_one(), test_only_popularity_when_other_weights_zero() (+9 more)

### Community 45 - "recommendation_repository.py"
Cohesion: 0.14
Nodes (22): EventType, RecommendationCache, also_viewed(), cache_drop_owner(), cache_get(), cache_put(), cart_product_ids(), _distinct_array() (+14 more)

### Community 46 - "jobs"
Cohesion: 0.18
Nodes (10): build, command, container_name, restart, volumes, services, jobs, volumes (+2 more)

### Community 47 - "AdminRates.tsx"
Cohesion: 0.21
Nodes (12): listExchangeRates(), CurrencyContext, CurrencyContextValue, CurrencyProvider(), setCurrency(), readSaved(), Draft, FOREIGN (+4 more)

### Community 48 - "Product.tsx"
Cohesion: 0.10
Nodes (35): toItem(), RecoResponse, sendEvents(), TrackEvent, CatalogFilters(), ConsentBanner(), ConsentPanel(), Footer() (+27 more)

### Community 50 - "test_auth_negative.py"
Cohesion: 0.35
Nodes (8): _login(), _register(), test_account_locks_after_max_failed_attempts(), test_login_sqli_in_password_does_not_bypass_auth(), test_refresh_with_expired_token_is_rejected(), test_refresh_with_revoked_token_is_rejected(), test_successful_login_resets_failed_attempts(), test_suspended_user_loses_access_and_refresh()

### Community 51 - "exchange_rates.py"
Cohesion: 0.14
Nodes (11): ExchangeRate, list_rates(), market_rates(), set_rate(), ExchangeRateIn, ExchangeRateOut, MarketRateOut, fetch_nbu_rates() (+3 more)

### Community 52 - "FastAPI"
Cohesion: 0.21
Nodes (5): embed(), EmbedIn, EmbedOut, health(), lifespan()

### Community 53 - "get_by_email"
Cohesion: 0.40
Nodes (10): get_by_email(), _payload(), test_register_creates_pending_user(), test_register_duplicate_email_does_not_create_a_second_user(), test_register_duplicate_email_is_case_insensitive(), test_register_issues_email_verification_token(), test_register_never_stores_plaintext_password(), test_register_rejects_invalid_email() (+2 more)

### Community 54 - "healthcheck"
Cohesion: 0.43
Nodes (7): healthcheck, interval, retries, start_period, test, timeout, healthcheck

### Community 55 - "test_checkout.py"
Cohesion: 0.17
Nodes (23): checkout(), test_only_one_buyer_gets_the_last_unit(), buyer_a(), buyer_b(), _form(), _setup(), test_cancel_releases_reserve_and_sets_cancelled_at(), test_cancel_twice_is_rejected() (+15 more)

### Community 56 - "test_preferences.py"
Cohesion: 0.48
Nodes (5): _headers(), test_me_returns_default_language(), test_patch_preferences_creates_missing_profile(), test_patch_preferences_persists_language(), test_patch_preferences_rejects_unknown_language()

### Community 57 - "ProductVariant"
Cohesion: 0.22
Nodes (18): ProductVariant, MetalColor, MetalType, build_passage(), content_hash(), _metal(), _num(), _weight() (+10 more)

### Community 58 - "test_payment.py"
Cohesion: 0.26
Nodes (6): _decode_cursor(), _encode_cursor(), signed(), test_duplicate_webhook_no_double_stock(), test_invalid_signature_400(), test_valid_webhook_marks_paid()

### Community 59 - "order.py"
Cohesion: 0.20
Nodes (6): CheckoutIn, OrderItemOut, test_courier_address_instead_of_point_is_accepted(), test_invalid_checkout_is_rejected(), test_line_total_is_computed(), test_valid_checkout_is_accepted_and_trimmed()

### Community 60 - "order_service.py"
Cohesion: 0.21
Nodes (15): send_email(), OrderStatus, OrderOut, cancel(), expire_stale_orders(), get_order(), InvalidTransitionError, list_orders() (+7 more)

### Community 61 - "test_events.py"
Cohesion: 0.26
Nodes (8): _category(), _events(), test_guest_batch_is_stored(), test_link_guest_events(), test_purchase_not_recorded_without_consent(), test_purchase_recorded_only_with_consent(), test_unknown_product_dropped_without_500(), test_validation_rejects_bad_batches()

### Community 62 - "embedder"
Cohesion: 0.22
Nodes (9): build, container_name, environment, mem_limit, ports, restart, volumes, HF_HOME (+1 more)

### Community 63 - "test_tracking_flows.py"
Cohesion: 0.36
Nodes (11): _checkout(), _events(), _guest_event(), _login(), test_guest_checkout_with_consent_records_purchase(), test_guest_checkout_without_consent_records_nothing(), test_login_does_not_link_without_account_consent(), test_login_links_guest_events_when_account_consented() (+3 more)

### Community 64 - "enums.py"
Cohesion: 0.15
Nodes (14): Payment, Currency, DeliveryProvider, GemstoneType, PaymentProvider, PaymentStatus, pg_enum(), ShippingMethod (+6 more)

### Community 66 - "seed.py"
Cohesion: 0.15
Nodes (14): Base, CategoryTranslation, PriceHistory, OrderItem, UserStatus, UserAddress, UserProfile, main() (+6 more)

### Community 68 - "sqlalchemy"
Cohesion: 0.11
Nodes (11): _database_url(), run_migrations_offline(), run_migrations_online(), downgrade(), upgrade(), upgrade(), upgrade(), downgrade() (+3 more)

### Community 69 - "VariantPrice"
Cohesion: 0.23
Nodes (10): VariantPrice, clear_primary_image(), get_price(), list_by_product(), list_image_keys(), list_prices(), list_products(), upsert_category_translation() (+2 more)

### Community 70 - "TNDC Jewelry House — Web (Phase 1)"
Cohesion: 0.17
Nodes (6): Out of scope (later phases), Phase 1 — done when, Routes, Run, Scripts, TNDC Jewelry House — Web (Phase 1)

### Community 71 - "Панель адміністратора + ручні курси валют: план (на узгодження)"
Cohesion: 0.15
Nodes (13): A1. Міграція: `exchange_rates`, A2. API курсів, A4. Пошук після редагування, A5. Фронтенд: доступ і каркас, A6. Фронтенд: товари, A7. Фронтенд: курси і перемикач валют, A8. Документація, D9 (нове рішення, переглядає D6) — ручні курси валют (+5 more)

### Community 72 - "routers/search.py"
Cohesion: 0.27
Nodes (5): search(), suggest(), SearchOut, SearchParams, SuggestOut

### Community 73 - "test_search_service.py"
Cohesion: 0.16
Nodes (22): SearchType, SearchQuery, cached_query_embedding(), lexical(), semantic(), similar_by_vector(), _vector_literal(), normalize_query() (+14 more)

### Community 74 - "build_embeddings.py"
Cohesion: 0.23
Nodes (8): get_session(), ProductEmbedding, main(), main(), _pending(), run(), main(), main()

### Community 75 - "EmbedderUnavailable"
Cohesion: 0.18
Nodes (10): embed(), EmbedderUnavailable, test_embed_raises_when_service_down(), fake_post(), test_embed_returns_vectors(), embedder_down(), unavailable(), test_embedder_down_falls_back_to_lexical() (+2 more)

### Community 76 - "Architektura systemu — TNDC Jewelry House"
Cohesion: 0.18
Nodes (11): 10. Decyzje, 1. Problem i zakres, 2. Diagram kontekstu, 3. Kontenery (Docker Compose), 6.1 Przeglądanie → koszyk, 6.2 Checkout, 6.3 Rekomendacje i wyszukiwanie, 6. Kluczowe sekwencje (+3 more)

### Community 77 - "Обране + згоди (RODO) + політика приватності + RLS: план"
Cohesion: 0.18
Nodes (10): Варіант R1 — лише розділення ролей (least privilege), без RLS, Варіант R2 — R1 + RLS на таблицях користувача (**рекомендую**, як defence-in-depth), Варіант R3 — повний RLS на всіх таблицях, Відкриті питання, Кроки для R2, Обране + згоди (RODO) + політика приватності + RLS: план, Перевірка (запускаєш вручну), Прийняті рішення (+2 more)

### Community 78 - "favorite_repository.py"
Cohesion: 0.57
Nodes (5): Favorite, add(), is_published(), list_product_ids(), remove()

### Community 79 - "Частина 1. Висувна плашка згоди (RODO)"
Cohesion: 0.29
Nodes (7): Варіант для доведення згоди (RODO ст. 7(1)) — на вибір, Категорії, Поведінка банера, Тести, Фронтенд, Частина 1. Висувна плашка згоди (RODO), Що вже є

### Community 80 - "get_current_user"
Cohesion: 0.70
Nodes (3): get_current_user(), get_optional_user(), 4. Warstwy backendu (`api/app/`)

### Community 81 - "require_role"
Cohesion: 0.40
Nodes (4): require_role(), 9. Bezpieczeństwo i testy, Що вже є (не робити), Поточний стан

### Community 82 - "5. Model danych"
Cohesion: 0.40
Nodes (5): 5.1 Koszyk, 5.2 Uwierzytelnianie i profil (D1), 5.3 Ceny i waluty (D3, D6, D9), 5.4 Encje, 5. Model danych

### Community 83 - "TNDC Jewelry House"
Cohesion: 0.40
Nodes (5): Preview the static design, Repository map, Stack, TNDC Jewelry House, Web UI (Phase 1)

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `4. Warstwy backendu (`api/app/`)` connect `get_current_user` to `ProductFilter`, `seed.py`, `sqlalchemy_orm`, `Architektura systemu — TNDC Jewelry House`, `catalogApi.ts`, `require_role`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useLanguage()` (e.g. with `M3 — Katalog + i18n (2–3 tygodnie)` and `M3 — Каталог + i18n (2–3 тижні)`) actually correct?**
  _`useLanguage()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_recommendations_api.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09224318658280922 - nodes in this community are weakly interconnected._
- **Why does `auth()` connect `catalogApi.ts` to `get_current_user`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Are the 35 inferred relationships involving `Currency` (e.g. with `ExchangeRate` and `PriceHistory`) actually correct?**
  _`Currency` has 35 INFERRED edges - model-reasoned connections that need verification._
- **Should `useLanguage` be split into smaller, more focused modules?**
  _Cohesion score 0.07961696306429548 - nodes in this community are weakly interconnected._
- **Why does `Base` connect `seed.py` to `enums.py`, `sqlalchemy`, `VariantPrice`, `user_repository.py`, `test_search_service.py`, `build_embeddings.py`, `recommendation_repository.py`, `favorite_repository.py`, `get_current_user`, `exchange_rates.py`, `Product`, `cart_service.py`, `order_repository.py`, `ProductVariant`, `UserEvent`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._