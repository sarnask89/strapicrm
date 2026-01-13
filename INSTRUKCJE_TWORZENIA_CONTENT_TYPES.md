# 📋 Instrukcje dla AI Strapi - Tworzenie Content Types

## 🎯 Cel
Ten dokument zawiera szczegółowe instrukcje dla AI agenta jak tworzyć nowe Content Types w Strapi 5.x.

## 📁 Struktura Content Type w Strapi 5.x

Każdy Content Type składa się z następujących plików:

```
src/api/[content-type-name]/
├── content-types/
│   └── [content-type-name]/
│       └── schema.json          # Definicja schematu (WYMAGANE)
├── controllers/
│   └── [content-type-name].js   # Kontrolery (opcjonalne)
├── routes/
│   ├── [content-type-name].js   # Domyślne routes (opcjonalne)
│   └── custom-*.js              # Custom routes (opcjonalne)
└── services/
    └── [content-type-name].js   # Serwisy (opcjonalne)
```

## 📝 Krok 1: Utworzenie Schema (schema.json)

### Lokalizacja
`src/api/[content-type-name]/content-types/[content-type-name]/schema.json`

### Struktura Podstawowa

```json
{
  "kind": "collectionType",
  "collectionName": "nazwa_tabeli",
  "info": {
    "singularName": "nazwa-pojedyncza",
    "pluralName": "nazwa-liczba-mnoga",
    "displayName": "Wyświetlana Nazwa",
    "description": "Opis content type"
  },
  "options": {
    "draftAndPublish": true
  },
  "pluginOptions": {},
  "attributes": {
    // Pola content type
  }
}
```

### Typy Content Type

#### 1. Collection Type (Zbiór rekordów)
```json
{
  "kind": "collectionType",
  "collectionName": "devices"
}
```

#### 2. Single Type (Pojedynczy rekord)
```json
{
  "kind": "singleType",
  "collectionName": "global_settings"
}
```

### Typy Pól (Attributes)

#### String
```json
{
  "name": {
    "type": "string",
    "required": true,
    "unique": false,
    "maxLength": 255,
    "minLength": 1,
    "description": "Opis pola"
  }
}
```

#### Text (Długi tekst)
```json
{
  "description": {
    "type": "text",
    "required": false,
    "description": "Długi tekst bez limitu"
  }
}
```

#### Rich Text
```json
{
  "content": {
    "type": "richtext",
    "required": false
  }
}
```

#### Email
```json
{
  "email": {
    "type": "email",
    "required": true,
    "unique": true
  }
}
```

#### Password
```json
{
  "password": {
    "type": "string",
    "private": true,
    "required": true,
    "description": "Hasło (ukryte w API)"
  }
}
```

#### Integer
```json
{
  "quantity": {
    "type": "integer",
    "required": true,
    "min": 0,
    "max": 100,
    "default": 0
  }
}
```

#### Big Integer
```json
{
  "largeNumber": {
    "type": "biginteger",
    "required": false
  }
}
```

#### Float
```json
{
  "price": {
    "type": "float",
    "required": true,
    "min": 0,
    "default": 0.0
  }
}
```

#### Decimal
```json
{
  "latitude": {
    "type": "decimal",
    "required": false,
    "precision": 10,
    "scale": 8
  }
}
```

#### Date
```json
{
  "birthDate": {
    "type": "date",
    "required": false
  }
}
```

#### Time
```json
{
  "startTime": {
    "type": "time",
    "required": false
  }
}
```

#### DateTime
```json
{
  "createdAt": {
    "type": "datetime",
    "required": false
  }
}
```

#### Timestamp
```json
{
  "lastUpdate": {
    "type": "timestamp",
    "required": false
  }
}
```

#### Boolean
```json
{
  "isActive": {
    "type": "boolean",
    "default": true,
    "required": false
  }
}
```

#### Enumeration
```json
{
  "status": {
    "type": "enumeration",
    "enum": [
      "active",
      "inactive",
      "pending"
    ],
    "default": "active",
    "required": true
  }
}
```

#### JSON
```json
{
  "metadata": {
    "type": "json",
    "required": false
  }
}
```

#### Media (File/Image)
```json
{
  "avatar": {
    "type": "media",
    "multiple": false,
    "required": false,
    "allowedTypes": ["images"]
  },
  "documents": {
    "type": "media",
    "multiple": true,
    "required": false,
    "allowedTypes": ["files", "images", "videos"]
  }
}
```

#### Relation (Relacje)

##### One-to-Many (Jeden do Wiele)
```json
{
  "devices": {
    "type": "relation",
    "relation": "oneToMany",
    "target": "api::device.device",
    "mappedBy": "customer"
  }
}
```

##### Many-to-One (Wiele do Jeden)
```json
{
  "customer": {
    "type": "relation",
    "relation": "manyToOne",
    "target": "api::customer.customer",
    "inversedBy": "devices"
  }
}
```

##### Many-to-Many (Wiele do Wiele)
```json
{
  "tags": {
    "type": "relation",
    "relation": "manyToMany",
    "target": "api::tag.tag",
    "inversedBy": "articles"
  }
}
```

##### One-to-One (Jeden do Jeden)
```json
{
  "profile": {
    "type": "relation",
    "relation": "oneToOne",
    "target": "api::profile.profile",
    "inversedBy": "user"
  }
}
```

#### Component (Komponenty)
```json
{
  "address": {
    "type": "component",
    "repeatable": false,
    "component": "shared.address"
  },
  "features": {
    "type": "component",
    "repeatable": true,
    "component": "shared.feature"
  }
}
```

#### Dynamic Zone
```json
{
  "content": {
    "type": "dynamiczone",
    "components": [
      "shared.text",
      "shared.image",
      "shared.video"
    ]
  }
}
```

### Przykład Kompletnego Schema

```json
{
  "kind": "collectionType",
  "collectionName": "products",
  "info": {
    "singularName": "product",
    "pluralName": "products",
    "displayName": "Produkty",
    "description": "Katalog produktów"
  },
  "options": {
    "draftAndPublish": true
  },
  "pluginOptions": {
    "i18n": {
      "localized": true
    }
  },
  "attributes": {
    "name": {
      "type": "string",
      "required": true,
      "unique": false
    },
    "slug": {
      "type": "uid",
      "targetField": "name",
      "required": true,
      "unique": true
    },
    "description": {
      "type": "text",
      "required": false
    },
    "price": {
      "type": "decimal",
      "required": true,
      "min": 0
    },
    "quantity": {
      "type": "integer",
      "required": true,
      "min": 0,
      "default": 0
    },
    "isActive": {
      "type": "boolean",
      "default": true
    },
    "category": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "api::category.category",
      "inversedBy": "products"
    },
    "images": {
      "type": "media",
      "multiple": true,
      "required": false,
      "allowedTypes": ["images"]
    },
    "tags": {
      "type": "relation",
      "relation": "manyToMany",
      "target": "api::tag.tag",
      "inversedBy": "products"
    }
  }
}
```

## 🔧 Krok 2: Utworzenie Controller (Opcjonalne)

### Lokalizacja
`src/api/[content-type-name]/controllers/[content-type-name].js`

### Struktura Podstawowa

```javascript
'use strict';

/**
 * [content-type-name] controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::[content-type-name].[content-type-name]');
```

### Custom Controller z Metodami

```javascript
'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::device.device', ({ strapi }) => ({
  // Nadpisanie metody find
  async find(ctx) {
    const { data, meta } = await super.find(ctx);
    
    // Custom logic
    return { data, meta };
  },

  // Nadpisanie metody findOne
  async findOne(ctx) {
    const { id } = ctx.params;
    const { data, meta } = await super.findOne(ctx);
    
    // Custom logic
    return { data, meta };
  },

  // Custom metoda
  async customAction(ctx) {
    try {
      const { id } = ctx.params;
      const entity = await strapi.entityService.findOne(
        'api::device.device',
        id,
        { populate: '*' }
      );
      
      // Custom logic
      return ctx.send({ data: entity });
    } catch (err) {
      return ctx.badRequest('Error', { error: err.message });
    }
  }
}));
```

## 🛣️ Krok 3: Utworzenie Routes (Opcjonalne)

### Domyślne Routes
`src/api/[content-type-name]/routes/[content-type-name].js`

```javascript
'use strict';

/**
 * [content-type-name] router
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::[content-type-name].[content-type-name]');
```

### Custom Routes
`src/api/[content-type-name]/routes/custom-[content-type-name].js`

```javascript
'use strict';

/**
 * custom-[content-type-name] router
 */

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/[content-type-name]/custom-action',
      handler: '[content-type-name].customAction',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/[content-type-name]/:id/custom-action',
      handler: '[content-type-name].customAction',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};
```

### Przykład Custom Routes z Policies

```javascript
'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/devices/:id/status',
      handler: 'device.getStatus',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/devices/:id/sync',
      handler: 'device.syncDevice',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};
```

## 🔌 Krok 4: Utworzenie Service (Opcjonalne)

### Lokalizacja
`src/api/[content-type-name]/services/[content-type-name].js`

### Struktura Podstawowa

```javascript
'use strict';

/**
 * [content-type-name] service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::[content-type-name].[content-type-name]');
```

### Custom Service

```javascript
'use strict';

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::device.device', ({ strapi }) => ({
  async customMethod(params) {
    // Custom logic
    const result = await strapi.entityService.findMany(
      'api::device.device',
      {
        filters: params,
        populate: '*',
      }
    );
    
    return result;
  }
}));
```

## 📋 Checklist Tworzenia Content Type

### Wymagane Pliki
- [ ] `schema.json` - Definicja schematu (WYMAGANE)

### Opcjonalne Pliki
- [ ] `controllers/[name].js` - Kontrolery
- [ ] `routes/[name].js` - Domyślne routes
- [ ] `routes/custom-*.js` - Custom routes
- [ ] `services/[name].js` - Serwisy

### Po Utworzeniu
- [ ] Zrestartuj Strapi (`npm run develop`)
- [ ] Sprawdź Content-Type Builder w panelu admin
- [ ] Zweryfikuj API endpoints (`/api/[content-type-name]`)
- [ ] Przetestuj CRUD operations
- [ ] Sprawdź relacje z innymi content types

## 🔄 Rejestracja Content Type w Bazie

### Automatyczna Rejestracja
Strapi automatycznie rejestruje content types po restarcie, jeśli:
1. Schema jest poprawny
2. Strapi został zrestartowany
3. Content type nie istnieje już w bazie

### Ręczna Rejestracja (Jeśli potrzeba)
Jeśli content type nie pojawia się automatycznie, użyj skryptu:

```javascript
// scripts/register-content-type.js
const strapi = require('@strapi/strapi');
const app = strapi({ distDir: './dist' });

app.load().then(() => {
  // Content type zostanie zarejestrowany
  app.stop();
});
```

## ⚠️ Ważne Uwagi

### 1. Nazewnictwo
- Używaj **camelCase** dla nazw plików i folderów
- Używaj **kebab-case** dla `singularName` i `pluralName` w schema
- `collectionName` powinno być w formacie snake_case

### 2. Relacje
- Zawsze definiuj relacje **z obu stron**
- Użyj `mappedBy` dla strony "one" w oneToMany
- Użyj `inversedBy` dla strony "many" w oneToMany

### 3. Draft & Publish
- `draftAndPublish: true` - włącza system draft/publish
- `draftAndPublish: false` - wyłącza (dane są od razu publikowane)

### 4. i18n (Internacjonalizacja)
```json
{
  "pluginOptions": {
    "i18n": {
      "localized": true
    }
  }
}
```

### 5. Private Fields
Pola z `"private": true` nie są zwracane w API:
```json
{
  "password": {
    "type": "string",
    "private": true
  }
}
```

## 🎯 Przykład: Tworzenie Content Type "Article"

### 1. Utwórz strukturę katalogów
```bash
mkdir -p src/api/article/content-types/article
mkdir -p src/api/article/controllers
mkdir -p src/api/article/routes
mkdir -p src/api/article/services
```

### 2. Utwórz schema.json
```json
{
  "kind": "collectionType",
  "collectionName": "articles",
  "info": {
    "singularName": "article",
    "pluralName": "articles",
    "displayName": "Articles",
    "description": "Blog articles"
  },
  "options": {
    "draftAndPublish": true
  },
  "attributes": {
    "title": {
      "type": "string",
      "required": true
    },
    "slug": {
      "type": "uid",
      "targetField": "title",
      "required": true
    },
    "content": {
      "type": "richtext",
      "required": true
    },
    "author": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "api::author.author"
    }
  }
}
```

### 3. Utwórz controller (opcjonalne)
```javascript
'use strict';
const { createCoreController } = require('@strapi/strapi').factories;
module.exports = createCoreController('api::article.article');
```

### 4. Utwórz routes (opcjonalne)
```javascript
'use strict';
const { createCoreRouter } = require('@strapi/strapi').factories;
module.exports = createCoreRouter('api::article.article');
```

### 5. Zrestartuj Strapi
```bash
npm run develop
```

## 🔍 Weryfikacja

### Sprawdź w Panelu Admin
1. Otwórz: `http://localhost:1337/admin`
2. Przejdź do: **Content-Type Builder**
3. Sprawdź czy nowy content type jest widoczny

### Sprawdź API
```bash
# Lista wszystkich rekordów
curl http://localhost:1337/api/articles

# Pojedynczy rekord
curl http://localhost:1337/api/articles/1
```

## 📚 Dodatkowe Zasoby

- [Strapi Documentation - Content Types](https://docs.strapi.io/dev-docs/backend-customization/models)
- [Strapi Documentation - Relations](https://docs.strapi.io/dev-docs/backend-customization/models#relations)
- [Strapi Documentation - Controllers](https://docs.strapi.io/dev-docs/backend-customization/controllers)
- [Strapi Documentation - Routes](https://docs.strapi.io/dev-docs/backend-customization/routes)

## 🐛 Troubleshooting

### Content Type nie pojawia się w panelu
1. Sprawdź czy schema.json jest poprawny JSON
2. Zrestartuj Strapi
3. Sprawdź logi: `npm run develop`
4. Sprawdź czy content type nie istnieje już w bazie

### Błędy w relacjach
1. Sprawdź czy oba content types istnieją
2. Sprawdź czy relacje są zdefiniowane z obu stron
3. Sprawdź czy `mappedBy` i `inversedBy` są poprawne

### API zwraca 404
1. Sprawdź czy content type jest zarejestrowany
2. Sprawdź czy routes są poprawnie skonfigurowane
3. Sprawdź uprawnienia w Settings → Users & Permissions

## 🎓 Przykłady z Projektu

### Przykład 1: Device (Urządzenie)
Lokalizacja: `src/api/device/content-types/device/schema.json`

Kluczowe elementy:
- Relacje: `customer`, `subscription`, `mikrotikDevice`
- Enumeration: `deviceType`, `status`, `authType`
- Pola prywatne: `password` (private: true)
- Datetime: `lastSeen`, `installationDate`

### Przykład 2: Customer (Klient)
Lokalizacja: `src/api/customer/content-types/customer/schema.json`

Kluczowe elementy:
- Relacje oneToMany: `devices`, `subscriptions`, `invoices`
- Enumeration: `customerType`, `status`, `paytype`
- Decimal: `lat`, `lon` (współrzędne GPS)
- Boolean: `deleted` (soft delete)

### Przykład 3: MikroTik Device
Lokalizacja: `src/api/mikrotik-device/content-types/mikrotik-device/schema.json`

Kluczowe elementy:
- Custom routes: `01-custom-mikrotik-device.js`
- Custom controller z metodami: `syncDHCPBindings`, `previewDHCPBindings`
- Relacje z devices

## 🔐 Best Practices

### 1. Bezpieczeństwo
- Używaj `"private": true` dla wrażliwych danych (hasła, tokeny)
- Ustaw odpowiednie `policies` w custom routes
- Waliduj dane w controllerach

### 2. Wydajność
- Używaj `populate` selektywnie (nie zawsze `'*'`)
- Dodaj indeksy dla często wyszukiwanych pól
- Używaj paginacji dla dużych kolekcji

### 3. Nazewnictwo
- Używaj konsekwentnego nazewnictwa
- Unikaj polskich znaków w nazwach pól (używaj w `displayName`)
- Używaj camelCase dla nazw pól

### 4. Relacje
- Zawsze definiuj relacje z obu stron
- Używaj `mappedBy` i `inversedBy` poprawnie
- Rozważ użycie `onDelete: 'CASCADE'` dla relacji

### 5. Walidacja
- Używaj `required: true` dla pól obowiązkowych
- Ustaw `min` i `max` dla liczb
- Używaj `enum` dla ograniczonych wartości

## 📝 Template do Szybkiego Startu

Skopiuj i wypełnij:

```json
{
  "kind": "collectionType",
  "collectionName": "[nazwa_tabeli]",
  "info": {
    "singularName": "[nazwa-pojedyncza]",
    "pluralName": "[nazwa-liczba-mnoga]",
    "displayName": "[Wyświetlana Nazwa]",
    "description": "[Opis]"
  },
  "options": {
    "draftAndPublish": false
  },
  "pluginOptions": {},
  "attributes": {
    "name": {
      "type": "string",
      "required": true
    }
  }
}
```

## 🚀 Szybkie Komendy

### Utworzenie struktury katalogów
```bash
# Zastąp [name] nazwą content type
mkdir -p src/api/[name]/content-types/[name]
mkdir -p src/api/[name]/controllers
mkdir -p src/api/[name]/routes
mkdir -p src/api/[name]/services
```

### Sprawdzenie czy content type istnieje
```bash
# W panelu admin
curl http://localhost:1337/admin/content-type-builder/content-types

# W API
curl http://localhost:1337/api/[content-type-name]
```

### Restart Strapi po zmianach
```bash
# Development
npm run develop

# Production
npm run build
npm run start
```

