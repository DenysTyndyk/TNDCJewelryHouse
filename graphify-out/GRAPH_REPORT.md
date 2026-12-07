# Graph Report - TNDCJewelryHouse  (2026-12-07)

## Corpus Check
- 225 files · ~81,740 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 9, .avif 4, .css 3)

## Summary
- 1863 nodes · 6089 edges · 90 communities (81 shown, 9 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 542 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `89712ead`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- test_recommendations_api.py
- useLanguage
- Kamienie milowe
- package.json
- admin_catalog_service.py
- typing
- compilerOptions
- web
- catalog_service.py
- compilerOptions
- app/main.py
- CLAUDE.md
- API — baza danych i migracje (Milestone 1)
- .oxlintrc.json
- orders.py
- authContext.tsx
- tsconfig.json
- models/catalog.py
- routers/cart.py
- Currency
- App.tsx
- request
- test_admin_catalog.py
- package.json
- UserEvent
- adminApi.ts
- recommendation_repository.py
- eval_search.py
- types/index.ts
- test_cart.py
- context/index.ts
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
- cart_service.py
- recommendation_repository.py
- jobs
- AdminRates.tsx
- cart_repository.py
- Session
- test_auth_negative.py
- exchange_rates.py
- FastAPI
- get_by_email
- healthcheck
- test_checkout.py
- create_access_token
- ProductVariant
- test_payment.py
- order.py
- enums.py
- test_events.py
- embedder
- test_tracking_flows.py
- favorite_service.py
- dependencies.py
- Product
- sqlalchemy
- VariantPrice
- TNDC Jewelry House — Web (Phase 1)
- security.py
- routers/search.py
- test_search_service.py
- test_account_deletion.py
- EmbedderUnavailable
- Architektura systemu — TNDC Jewelry House
- CartOwner
- resolve_locale
- EventIn
- client
- InvalidSignature
- EventType
- TNDC Jewelry House
- Milestones
- test_search_api.py
- Diploma roadmap — TNDC Jewelry House
- Diploma roadmap — TNDC Jewelry House
- service.py

## God Nodes (most connected - your core abstractions)
1. `useLanguage()` - 77 edges
2. `Currency` - 62 edges
3. `Product` - 61 edges
4. `EventType` - 61 edges
5. `ProductVariant` - 54 edges
6. `useAuth()` - 44 edges
7. `UserEvent` - 41 edges
8. `Category` - 40 edges
9. `_setup()` - 40 edges
10. `Base` - 38 edges

## Surprising Connections (you probably didn't know these)
- `M1 — Schemat bazy i migracje (1–2 tygodnie)` --references--> `CartStatus`  [INFERRED]
  docs/plans/roadmap.pl.md → api/app/models/enums.py
- `M1 — Схема БД і міграції (1–2 тижні)` --references--> `CartStatus`  [INFERRED]
  docs/plans/roadmap.uk.md → api/app/models/enums.py
- `M4 — Koszyk, zamówienia, płatności (3–4 tygodnie)` --references--> `PaymentProvider`  [INFERRED]
  docs/plans/roadmap.pl.md → api/app/models/enums.py
- `M4 — Кошик, замовлення, платежі (3–4 тижні)` --references--> `PaymentProvider`  [INFERRED]
  docs/plans/roadmap.uk.md → api/app/models/enums.py
- `6.1 Przeglądanie → koszyk` --references--> `get_cart_owner()`  [INFERRED]
  docs/architecture.md → api/app/routers/cart.py

## Import Cycles
- None detected.

## Communities (90 total, 9 thin omitted)

### Community 0 - "test_recommendations_api.py"
Cohesion: 0.15
Nodes (28): test_also_viewed_ranks_by_distinct_viewers(), test_catalog_recommended_sort_is_personal_and_paginates(), test_click_recommendation_requires_algorithm(), test_recently_viewed_newest_first_and_needs_consent(), test_suggest_matches_name_case_insensitive_and_escapes_wildcards(), _viewed(), _event(), _product() (+20 more)

### Community 1 - "useLanguage"
Cohesion: 0.12
Nodes (38): react, react-router-dom, getProductBySlug(), listProducts(), toItem(), searchProducts(), CatalogFilters(), PanelFilters (+30 more)

### Community 2 - "Kamienie milowe"
Cohesion: 0.18
Nodes (11): Kamienie milowe, M0 — Stabilizacja (1–2 dni), M10 — Wdrożenie i dokumentacja (3–4 tygodnie, równolegle), M1 — Schemat bazy i migracje (1–2 tygodnie), M2 — FastAPI i własne uwierzytelnianie (2–3 tygodnie), M4 — Koszyk, zamówienia, płatności (3–4 tygodnie), M5 — Telemetria UX + RODO (1–2 tygodnie), M6 — Algorytmy klasyczne (2–3 tygodnie) (+3 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (33): oxlint, react-dom, tailwindcss, @tailwindcss/vite, @types/node, @types/react, @types/react-dom, vite (+25 more)

### Community 4 - "admin_catalog_service.py"
Cohesion: 0.05
Nodes (79): add_gemstone(), create_category(), create_product(), create_variant(), delete_image(), delete_product(), delete_variant(), get_product() (+71 more)

### Community 5 - "typing"
Cohesion: 0.06
Nodes (6): upgrade(), upgrade(), _enable(), upgrade(), upgrade(), upgrade()

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, allowJs, erasableSyntaxOnly, jsx, lib, module (+12 more)

### Community 7 - "web"
Cohesion: 0.18
Nodes (11): context, dockerfile, VITE_API_URL, web, build, container_name, depends_on, environment (+3 more)

### Community 8 - "catalog_service.py"
Cohesion: 0.17
Nodes (18): get_product(), list_categories(), list_products(), CategoryNode, GemstoneOut, ImageOut, ProductDetail, ProductFilter (+10 more)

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
Cohesion: 0.13
Nodes (9): cancel_order(), create_order(), get_order(), list_orders(), list_shipping_methods(), CheckoutError, EmptyCartError, OutOfStockError (+1 more)

### Community 15 - "authContext.tsx"
Cohesion: 0.11
Nodes (21): clearCartSession(), getCartSession(), sendEvents(), AuthContext, AuthProvider(), applyUser(), changeLanguage(), signIn() (+13 more)

### Community 19 - "models/catalog.py"
Cohesion: 0.14
Nodes (12): get_session(), ProductEmbedding, SavedSearch, delete_saved(), lexical(), list_saved(), main(), _pending() (+4 more)

### Community 20 - "routers/cart.py"
Cohesion: 0.17
Nodes (10): add_item(), CartOwner, get_cart(), _http_error(), remove_item(), update_item(), CartError, CartItemNotFoundError (+2 more)

### Community 21 - "Currency"
Cohesion: 0.09
Nodes (39): send_email(), Order, OrderItem, Payment, Currency, DeliveryProvider, OrderStatus, ShippingMethod (+31 more)

### Community 22 - "App.tsx"
Cohesion: 0.08
Nodes (28): M3 — Katalog + i18n (2–3 tygodnie), M3 — Каталог + i18n (2–3 тижні), Реєстр ризиків (топ), listOrders(), App(), AdminRoute(), CartProvider(), addToCart() (+20 more)

### Community 23 - "request"
Cohesion: 0.08
Nodes (55): extractErrorMessage(), forgotPassword(), login(), logout(), me(), refresh(), register(), request() (+47 more)

### Community 25 - "test_admin_catalog.py"
Cohesion: 0.11
Nodes (29): Role, test_events_by_day_counts_new_events(), test_query_limits_validated(), test_requires_admin_role(), test_top_products_counts_and_orders(), _today_count(), _auth(), _png() (+21 more)

### Community 26 - "package.json"
Cohesion: 0.67
Nodes (3): dependencies, typescript@^7.0.2, typescript

### Community 27 - "UserEvent"
Cohesion: 0.13
Nodes (16): UserEvent, anonymize_older_than(), anonymize_user_events(), bulk_insert_events(), count_events_by_day(), existing_ids(), link_guest_events(), top_products() (+8 more)

### Community 28 - "adminApi.ts"
Cohesion: 0.09
Nodes (55): addGemstone(), adminRequest(), ApiError, createProduct(), createVariant(), deleteImage(), deleteProduct(), deleteVariant() (+47 more)

### Community 29 - "recommendation_repository.py"
Cohesion: 0.10
Nodes (28): also_viewed(), recently_viewed(), build_vectors(), cosine(), _normalize(), profile_vector(), similar(), also_viewed() (+20 more)

### Community 30 - "eval_search.py"
Cohesion: 0.25
Nodes (12): evaluate(), main(), mrr_at(), ndcg_at(), percentile(), precision_at(), _rank_timed(), to_markdown() (+4 more)

### Community 31 - "types/index.ts"
Cohesion: 0.09
Nodes (43): VariantBody, Suggestion, COLORS, FINENESS, GEMSTONES, METALS, Props, SORTS (+35 more)

### Community 32 - "test_cart.py"
Cohesion: 0.23
Nodes (21): _add(), _guest(), _lines(), _login(), _register_and_login(), test_add_item_uses_server_price(), test_add_over_free_stock_returns_409(), test_add_where_sum_exceeds_stock_returns_409() (+13 more)

### Community 33 - "context/index.ts"
Cohesion: 0.16
Nodes (19): listExchangeRates(), STAFF_ROLES, Header(), CartLine(), CartContext, EMPTY_CART, useCart(), CurrencyContext (+11 more)

### Community 34 - "test_catalog_api.py"
Cohesion: 0.23
Nodes (16): score(), _category(), _now(), _product(), _slugs(), test_category_filter_includes_subcategories(), test_cursor_pages_do_not_overlap(), test_cursor_pagination_by_price() (+8 more)

### Community 35 - "telemetry_service.py"
Cohesion: 0.15
Nodes (6): events_by_day(), top_products(), ingest_events(), EventBatchIn, EventCountOut, TopProductOut

### Community 36 - "user_repository.py"
Cohesion: 0.19
Nodes (24): UserStatus, EmailVerificationToken, PasswordResetToken, RefreshToken, User, UserProfile, create_email_verification_token(), create_password_reset_token() (+16 more)

### Community 37 - "auth_service.py"
Cohesion: 0.27
Nodes (19): generate_refresh_token(), hash_refresh_token(), get_by_id(), UserResponse, forgot_password(), get_me(), _issue_email_verification_token(), _issue_password_reset_token() (+11 more)

### Community 38 - "postgres"
Cohesion: 0.18
Nodes (11): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, TZ, container_name, environment, image, ports (+3 more)

### Community 39 - "test_auth_flows.py"
Cohesion: 0.23
Nodes (12): _extract_token_from_log(), _login(), _register(), test_login_is_rate_limited(), test_me_returns_current_user(), test_refresh_reuse_outside_grace_window_revokes_all_sessions(), test_refresh_rotates_the_token_and_issues_a_new_access_token(), test_reset_password_changes_password_and_revokes_sessions() (+4 more)

### Community 40 - "create_access_token"
Cohesion: 0.33
Nodes (14): get_profile(), _patch(), test_consent_creates_missing_profile(), test_consent_defaults_to_false(), test_consent_requires_token_and_bool(), test_first_decline_records_decision(), test_grant_consent_persists_and_sets_timestamp(), test_marketing_is_required() (+6 more)

### Community 41 - "routers/auth.py"
Cohesion: 0.18
Nodes (22): delete_me(), forgot_password(), login(), logout(), me(), refresh(), register(), reset_password() (+14 more)

### Community 42 - "api"
Cohesion: 0.20
Nodes (10): build, container_name, depends_on, ports, restart, volumes, postgres, depends_on (+2 more)

### Community 43 - "environment"
Cohesion: 0.23
Nodes (16): environment, ACCESS_TOKEN_EXPIRE_MINUTES, APP_ENV, CORS_ORIGINS, DATABASE_URL, EMBEDDER_URL, EMBEDDING_MODEL, EMBEDDING_VERSION (+8 more)

### Community 44 - "cart_service.py"
Cohesion: 0.29
Nodes (16): touch_cart(), list_primary_images(), CartItemIn, CartItemUpdate, CartLineOut, CartOut, add_item(), _build_cart_out() (+8 more)

### Community 45 - "recommendation_repository.py"
Cohesion: 0.30
Nodes (11): RecommendationCache, cache_drop_owner(), cache_get(), cache_put(), cart_product_ids(), _distinct_array(), load_product_features(), _owner() (+3 more)

### Community 46 - "jobs"
Cohesion: 0.18
Nodes (10): build, command, container_name, restart, volumes, services, jobs, volumes (+2 more)

### Community 47 - "AdminRates.tsx"
Cohesion: 0.33
Nodes (8): getMarketRates(), setRate(), AdminRates(), fetchNbu(), save(), Draft, FOREIGN, Source

### Community 48 - "cart_repository.py"
Cohesion: 0.29
Nodes (15): Cart, CartItem, CartStatus, add_item(), delete_item(), get_active_cart(), get_item(), get_item_by_variant() (+7 more)

### Community 49 - "Session"
Cohesion: 0.22
Nodes (7): forget_query(), _owned_by(), recent_queries(), save_query(), semantic(), similar_by_vector(), _vector_literal()

### Community 50 - "test_auth_negative.py"
Cohesion: 0.27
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

### Community 56 - "create_access_token"
Cohesion: 0.16
Nodes (18): create_access_token(), create_user_profile(), test_logged_in_header_cannot_override_profile(), _published(), test_favorites_alone_switch_to_hybrid_and_are_hidden(), test_without_consent_favorites_are_ignored(), test_delete_missing_is_204(), test_put_twice_keeps_one_row() (+10 more)

### Community 57 - "ProductVariant"
Cohesion: 0.21
Nodes (19): ProductVariant, MetalColor, MetalType, build_passage(), content_hash(), _metal(), _num(), _weight() (+11 more)

### Community 58 - "test_payment.py"
Cohesion: 0.26
Nodes (6): _decode_cursor(), _encode_cursor(), signed(), test_duplicate_webhook_no_double_stock(), test_invalid_signature_400(), test_valid_webhook_marks_paid()

### Community 59 - "order.py"
Cohesion: 0.20
Nodes (6): CheckoutIn, OrderItemOut, test_courier_address_instead_of_point_is_accepted(), test_invalid_checkout_is_rejected(), test_line_total_is_computed(), test_valid_checkout_is_accepted_and_trimmed()

### Community 60 - "enums.py"
Cohesion: 0.18
Nodes (6): GemstoneType, PaymentProvider, PaymentStatus, pg_enum(), PaymentGateway, WebhookEvent

### Community 61 - "test_events.py"
Cohesion: 0.26
Nodes (8): _category(), _events(), test_guest_batch_is_stored(), test_link_guest_events(), test_purchase_not_recorded_without_consent(), test_purchase_recorded_only_with_consent(), test_unknown_product_dropped_without_500(), test_validation_rejects_bad_batches()

### Community 62 - "embedder"
Cohesion: 0.22
Nodes (9): build, container_name, environment, mem_limit, ports, restart, volumes, HF_HOME (+1 more)

### Community 63 - "test_tracking_flows.py"
Cohesion: 0.36
Nodes (11): _checkout(), _events(), _guest_event(), _login(), test_guest_checkout_with_consent_records_purchase(), test_guest_checkout_without_consent_records_nothing(), test_login_does_not_link_without_account_consent(), test_login_links_guest_events_when_account_consented() (+3 more)

### Community 64 - "favorite_service.py"
Cohesion: 0.25
Nodes (10): Favorite, add(), is_published(), list_product_ids(), remove(), add(), FavoriteProductNotFoundError, list_cards() (+2 more)

### Community 65 - "dependencies.py"
Cohesion: 0.12
Nodes (12): Settings, decode_access_token(), get_current_user(), get_db(), get_optional_user(), require_role(), add_favorite(), list_favorite_ids() (+4 more)

### Community 66 - "Product"
Cohesion: 0.10
Nodes (34): Base, Category, CategoryTranslation, Gemstone, PriceHistory, Product, ProductGemstone, ProductImage (+26 more)

### Community 68 - "sqlalchemy"
Cohesion: 0.14
Nodes (10): _database_url(), run_migrations_offline(), run_migrations_online(), downgrade(), upgrade(), downgrade(), upgrade(), upgrade() (+2 more)

### Community 69 - "VariantPrice"
Cohesion: 0.25
Nodes (9): VariantPrice, clear_primary_image(), get_price(), list_by_product(), list_image_keys(), list_prices(), list_products(), upsert_category_translation() (+1 more)

### Community 70 - "TNDC Jewelry House — Web (Phase 1)"
Cohesion: 0.33
Nodes (6): Out of scope (later phases), Phase 1 — done when, Routes, Run, Scripts, TNDC Jewelry House — Web (Phase 1)

### Community 71 - "security.py"
Cohesion: 0.32
Nodes (9): hash_password(), _pepper(), _verify(), verify_legacy_password(), verify_password(), delete_account(), test_hash_is_peppered(), test_legacy_hash_is_upgraded_on_login() (+1 more)

### Community 72 - "routers/search.py"
Cohesion: 0.19
Nodes (12): delete_saved_search(), forget_recent_search(), list_saved_searches(), recent_searches(), save_search(), search(), suggest(), SavedSearchIn (+4 more)

### Community 73 - "test_search_service.py"
Cohesion: 0.24
Nodes (9): rrf(), fake_backends(), _run(), test_flag_off_skips_embedder(), test_hybrid_ranks_and_filters(), test_log_without_consent_has_no_identity(), test_rrf_empty(), test_rrf_sums_reciprocal_ranks() (+1 more)

### Community 74 - "test_account_deletion.py"
Cohesion: 0.73
Nodes (5): _delete(), test_delete_removes_user_anonymises_events_keeps_orders(), test_token_rejected_after_deletion(), test_wrong_password_keeps_account(), _user()

### Community 75 - "EmbedderUnavailable"
Cohesion: 0.20
Nodes (9): embed(), EmbedderUnavailable, test_embed_raises_when_service_down(), fake_post(), test_embed_returns_vectors(), embedder_down(), unavailable(), test_embedder_down_falls_back_to_lexical() (+1 more)

### Community 76 - "Architektura systemu — TNDC Jewelry House"
Cohesion: 0.12
Nodes (16): 10. Decyzje, 1. Problem i zakres, 2. Diagram kontekstu, 3. Kontenery (Docker Compose), 5.1 Koszyk, 5.2 Uwierzytelnianie i profil (D1), 5.3 Ceny i waluty (D3, D6, D9), 5.4 Encje (+8 more)

### Community 77 - "CartOwner"
Cohesion: 0.26
Nodes (9): also_viewed(), for_you(), popular(), recently_viewed(), similar(), RecommendationOut, product_cards(), cached() (+1 more)

### Community 78 - "resolve_locale"
Cohesion: 0.22
Nodes (6): get_cart_owner(), resolve_locale(), test_accept_language_used(), test_fallback_uk(), test_query_locale_wins(), test_tree_hides_children_of_inactive_parent()

### Community 82 - "EventType"
Cohesion: 0.42
Nodes (7): EventType, event_counts(), score(), test_fresh_event_outweighs_old(), test_purchase_outweighs_view(), test_zero_lambda_means_no_decay(), test_counts_split_into_two_windows()

### Community 83 - "TNDC Jewelry House"
Cohesion: 0.40
Nodes (5): Preview the static design, Repository map, Stack, TNDC Jewelry House, Web UI (Phase 1)

### Community 84 - "Milestones"
Cohesion: 0.18
Nodes (11): M0 — Стабілізація (1–2 дні), M10 — Впровадження і документація (3–4 тижні, паралельно), M1 — Схема БД і міграції (1–2 тижні), M2 — FastAPI і власна автентифікація (2–3 тижні), M4 — Кошик, замовлення, платежі (3–4 тижні), M5 — Телеметрія UX + RODO (1–2 тижні), M6 — Класичні алгоритми (2–3 тижні), M7 — Семантичний пошук e5 + pgvector (2–3 тижні, паралельно з M4/M6) (+3 more)

### Community 86 - "test_search_api.py"
Cohesion: 0.50
Nodes (7): _ids(), _indexed(), _search(), test_embedder_down_falls_back_with_200(), test_flag_off_forces_lexical(), test_lexical_finds_product_by_word(), test_price_filter_drops_expensive()

### Community 87 - "Diploma roadmap — TNDC Jewelry House"
Cohesion: 0.22
Nodes (9): Architektura (skrót), Diploma roadmap — TNDC Jewelry House, Kolejność i zależności, Kontekst, Pierwsze kroki, Przyjęte decyzje, Rejestr ryzyk (najważniejsze), Tabele opcjonalne (tylko jeśli zostanie czas) (+1 more)

### Community 89 - "Diploma roadmap — TNDC Jewelry House"
Cohesion: 0.25
Nodes (8): Context, Diploma roadmap — TNDC Jewelry House, Verification, Архітектура (скорочено), Опційні таблиці (лише якщо лишиться час), Перші кроки після затвердження, Порядок і залежності, Прийняті рішення

### Community 91 - "service.py"
Cohesion: 0.20
Nodes (16): SearchType, SearchQuery, cached_query_embedding(), normalize_query(), _query_vector(), rank(), search(), SearchResult (+8 more)

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useLanguage()` connect `useLanguage` to `context/index.ts`, `authContext.tsx`, `AdminRates.tsx`, `App.tsx`, `request`, `adminApi.ts`, `types/index.ts`?**
  _High betweenness centrality (0.216) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useLanguage()` (e.g. with `M3 — Katalog + i18n (2–3 tygodnie)` and `M3 — Каталог + i18n (2–3 тижні)`) actually correct?**
  _`useLanguage()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_recommendations_api.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1497326203208556 - nodes in this community are weakly interconnected._
- **Why does `CartStatus` connect `cart_repository.py` to `test_cart.py`, `Kamienie milowe`, `cart_service.py`, `Milestones`, `Currency`, `test_checkout.py`, `enums.py`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Are the 35 inferred relationships involving `Currency` (e.g. with `ExchangeRate` and `PriceHistory`) actually correct?**
  _`Currency` has 35 INFERRED edges - model-reasoned connections that need verification._
- **Should `useLanguage` be split into smaller, more focused modules?**
  _Cohesion score 0.11934731934731935 - nodes in this community are weakly interconnected._
- **Why does `Kamienie milowe` connect `Kamienie milowe` to `App.tsx`, `Diploma roadmap — TNDC Jewelry House`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._