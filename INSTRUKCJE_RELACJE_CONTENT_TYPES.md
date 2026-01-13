# 📋 Instrukcje - Relacje między Content Types w Strapi 5.x

## 🎯 Cel
Ten dokument zawiera informacje o relacjach między Content Types w Strapi 5.x - jak definiować powiązania między różnymi typami treści.

## 🔗 Typy Relacji

Strapi 5.x obsługuje 4 typy relacji:

1. **One-to-Many** (Jeden do Wiele) - `oneToMany`
2. **Many-to-One** (Wiele do Jeden) - `manyToOne`
3. **Many-to-Many** (Wiele do Wiele) - `manyToMany`
4. **One-to-One** (Jeden do Jeden) - `oneToOne`

## 📝 Definicja Relacji w Schema

Relacje definiuje się w pliku `schema.json` w sekcji `attributes`:

```json
{
  "attributes": {
    "nazwaPola": {
      "type": "relation",
      "relation": "typRelacji",
      "target": "api::target-content-type.target-content-type",
      "mappedBy": "nazwaPolaPoDrugiejStronie",
      "inversedBy": "nazwaPolaPoDrugiejStronie"
    }
  }
}
```

## 1️⃣ One-to-Many (Jeden do Wiele)

### Opis
Jeden rekord może mieć wiele powiązanych rekordów z drugiego content type.

**Przykład**: Jeden Customer może mieć wiele Devices.

### Definicja po stronie "One" (Customer)

```json
{
  "attributes": {
    "devices": {
      "type": "relation",
      "relation": "oneToMany",
      "target": "api::device.device",
      "mappedBy": "customer"
    }
  }
}
```

### Definicja po stronie "Many" (Device)

```json
{
  "attributes": {
    "customer": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "api::customer.customer",
      "inversedBy": "devices"
    }
  }
}
```

### Kluczowe Elementy
- **Po stronie "One"**: `relation: "oneToMany"`, `mappedBy: "nazwaPolaPoDrugiejStronie"`
- **Po stronie "Many"**: `relation: "manyToOne"`, `inversedBy: "nazwaPolaPoDrugiejStronie"`

### Przykład z Projektu

**Customer** (`src/api/customer/content-types/customer/schema.json`):
```json
{
  "devices": {
    "type": "relation",
    "relation": "oneToMany",
    "target": "api::device.device",
    "mappedBy": "customer"
  },
  "subscriptions": {
    "type": "relation",
    "relation": "oneToMany",
    "target": "api::subscription.subscription",
    "mappedBy": "customer"
  }
}
```

**Device** (`src/api/device/content-types/device/schema.json`):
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

## 2️⃣ Many-to-One (Wiele do Jeden)

### Opis
Wiele rekordów może być powiązanych z jednym rekordem z drugiego content type.

**Przykład**: Wiele Devices może należeć do jednego Customer.

### Definicja po stronie "Many" (Device)

```json
{
  "attributes": {
    "customer": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "api::customer.customer",
      "inversedBy": "devices"
    }
  }
}
```

### Definicja po stronie "One" (Customer)

```json
{
  "attributes": {
    "devices": {
      "type": "relation",
      "relation": "oneToMany",
      "target": "api::device.device",
      "mappedBy": "customer"
    }
  }
}
```

### Kluczowe Elementy
- **Po stronie "Many"**: `relation: "manyToOne"`, `inversedBy: "nazwaPolaPoDrugiejStronie"`
- **Po stronie "One"**: `relation: "oneToMany"`, `mappedBy: "nazwaPolaPoDrugiejStronie"`

### Przykład z Projektu

**Device** może mieć wiele relacji manyToOne:
```json
{
  "customer": {
    "type": "relation",
    "relation": "manyToOne",
    "target": "api::customer.customer",
    "inversedBy": "devices"
  },
  "subscription": {
    "type": "relation",
    "relation": "manyToOne",
    "target": "api::subscription.subscription",
    "inversedBy": "devices"
  },
  "mikrotikDevice": {
    "type": "relation",
    "relation": "manyToOne",
    "target": "api::mikrotik-device.mikrotik-device",
    "inversedBy": "devices"
  }
}
```

## 3️⃣ Many-to-Many (Wiele do Wiele)

### Opis
Wiele rekordów z jednego content type może być powiązanych z wieloma rekordami z drugiego content type.

**Przykład**: Wiele Articles może mieć wiele Tags.

### Definicja po obu stronach (symetryczna)

**Article**:
```json
{
  "attributes": {
    "tags": {
      "type": "relation",
      "relation": "manyToMany",
      "target": "api::tag.tag",
      "inversedBy": "articles"
    }
  }
}
```

**Tag**:
```json
{
  "attributes": {
    "articles": {
      "type": "relation",
      "relation": "manyToMany",
      "target": "api::article.article",
      "inversedBy": "tags"
    }
  }
}
```

### Kluczowe Elementy
- **Po obu stronach**: `relation: "manyToMany"`
- **Po obu stronach**: `inversedBy: "nazwaPolaPoDrugiejStronie"`
- **Brak**: `mappedBy` (nie używamy w manyToMany)

### Przykład z Projektu

**Tariff** i **Subscription** (jeśli byłyby manyToMany):
```json
// Tariff
{
  "subscriptions": {
    "type": "relation",
    "relation": "manyToMany",
    "target": "api::subscription.subscription",
    "inversedBy": "tariffs"
  }
}

// Subscription
{
  "tariffs": {
    "type": "relation",
    "relation": "manyToMany",
    "target": "api::tariff.tariff",
    "inversedBy": "subscriptions"
  }
}
```

## 4️⃣ One-to-One (Jeden do Jeden)

### Opis
Jeden rekord jest powiązany z dokładnie jednym rekordem z drugiego content type.

**Przykład**: Jeden User ma jeden Profile.

### Definicja po obu stronach

**User**:
```json
{
  "attributes": {
    "profile": {
      "type": "relation",
      "relation": "oneToOne",
      "target": "api::profile.profile",
      "inversedBy": "user"
    }
  }
}
```

**Profile**:
```json
{
  "attributes": {
    "user": {
      "type": "relation",
      "relation": "oneToOne",
      "target": "api::user.user",
      "inversedBy": "profile"
    }
  }
}
```

### Kluczowe Elementy
- **Po obu stronach**: `relation: "oneToOne"`
- **Po obu stronach**: `inversedBy: "nazwaPolaPoDrugiejStronie"`
- **Brak**: `mappedBy` (nie używamy w oneToOne)

## 📊 Tabela Porównawcza Relacji

| Typ Relacji | Strona A | Strona B | mappedBy | inversedBy |
|------------|----------|----------|----------|------------|
| **One-to-Many** | `oneToMany` | `manyToOne` | ✅ (strona oneToMany) | ✅ (strona manyToOne) |
| **Many-to-One** | `manyToOne` | `oneToMany` | ✅ (strona oneToMany) | ✅ (strona manyToOne) |
| **Many-to-Many** | `manyToMany` | `manyToMany` | ❌ | ✅ (po obu stronach) |
| **One-to-One** | `oneToOne` | `oneToOne` | ❌ | ✅ (po obu stronach) |

## 🔑 Kluczowe Parametry

### `type`
Zawsze: `"type": "relation"`

### `relation`
Typ relacji:
- `"oneToMany"`
- `"manyToOne"`
- `"manyToMany"`
- `"oneToOne"`

### `target`
Pełna ścieżka do target content type:
- Format: `"api::[nazwa-content-type].[nazwa-content-type]"`
- Przykład: `"api::customer.customer"`
- Przykład: `"api::device.device"`

### `mappedBy`
Używane w **oneToMany** i **manyToOne**:
- Nazwa pola po stronie "Many"
- Przykład: Jeśli Customer ma `devices` (oneToMany), to Device ma pole `customer` (manyToOne), więc `mappedBy: "customer"`

### `inversedBy`
Używane we **wszystkich** typach relacji:
- Nazwa pola po drugiej stronie relacji
- Musi być zdefiniowane po obu stronach (z wyjątkiem przypadków gdy jedna strona nie istnieje)

## ⚠️ Ważne Zasady

### 1. Zawsze definiuj relacje z obu stron
Relacje muszą być zdefiniowane w obu content types, które są powiązane.

### 2. Używaj poprawnych nazw w mappedBy i inversedBy
- `mappedBy` wskazuje na pole po stronie "Many" w relacji oneToMany/manyToOne
- `inversedBy` wskazuje na pole po drugiej stronie relacji

### 3. Spójność nazw
Nazwy pól w `mappedBy` i `inversedBy` muszą dokładnie odpowiadać nazwom pól w drugim content type.

### 4. Target musi istnieć
Content type wskazany w `target` musi istnieć przed utworzeniem relacji.

## 📝 Przykłady z Projektu

### Przykład 1: Customer ↔ Device

**Customer** (`src/api/customer/content-types/customer/schema.json`):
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

**Device** (`src/api/device/content-types/device/schema.json`):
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

**Wyjaśnienie**:
- Customer ma wiele Devices (`oneToMany`)
- Device należy do jednego Customer (`manyToOne`)
- `mappedBy: "customer"` - wskazuje na pole `customer` w Device
- `inversedBy: "devices"` - wskazuje na pole `devices` w Customer

### Przykład 2: Customer ↔ Subscription

**Customer**:
```json
{
  "subscriptions": {
    "type": "relation",
    "relation": "oneToMany",
    "target": "api::subscription.subscription",
    "mappedBy": "customer"
  }
}
```

**Subscription**:
```json
{
  "customer": {
    "type": "relation",
    "relation": "manyToOne",
    "target": "api::customer.customer",
    "inversedBy": "subscriptions"
  }
}
```

### Przykład 3: Device ↔ MikroTik Device

**Device**:
```json
{
  "mikrotikDevice": {
    "type": "relation",
    "relation": "manyToOne",
    "target": "api::mikrotik-device.mikrotik-device",
    "inversedBy": "devices",
    "description": "Urządzenie MikroTik obsługujące DHCP"
  }
}
```

**MikroTik Device**:
```json
{
  "devices": {
    "type": "relation",
    "relation": "oneToMany",
    "target": "api::device.device",
    "mappedBy": "mikrotikDevice"
  }
}
```

### Przykład 4: Device ↔ Subscription

**Device**:
```json
{
  "subscription": {
    "type": "relation",
    "relation": "manyToOne",
    "target": "api::subscription.subscription",
    "inversedBy": "devices"
  }
}
```

**Subscription**:
```json
{
  "devices": {
    "type": "relation",
    "relation": "oneToMany",
    "target": "api::device.device",
    "mappedBy": "subscription"
  }
}
```

## 🔍 Sprawdzanie Relacji w API

### Pobranie z relacjami (populate)

```bash
# Pobierz Customer z wszystkimi Devices
GET /api/customers/1?populate=devices

# Pobierz Device z Customer i Subscription
GET /api/devices/1?populate[customer]=*&populate[subscription]=*

# Pobierz wszystkie relacje
GET /api/devices/1?populate=*
```

### Przykłady w JavaScript

```javascript
// W controllerze
const device = await strapi.entityService.findOne('api::device.device', id, {
  populate: ['customer', 'subscription', 'mikrotikDevice']
});

// W service
const devices = await strapi.entityService.findMany('api::device.device', {
  filters: { customer: { id: customerId } },
  populate: ['subscription', 'mikrotikDevice']
});
```

## 🐛 Typowe Błędy

### Błąd 1: Brak definicji po drugiej stronie
**Problem**: Relacja zdefiniowana tylko w jednym content type.

**Rozwiązanie**: Zdefiniuj relację w obu content types.

### Błąd 2: Niepoprawne mappedBy/inversedBy
**Problem**: Nazwy w `mappedBy` lub `inversedBy` nie odpowiadają nazwom pól.

**Rozwiązanie**: Sprawdź dokładnie nazwy pól w obu content types.

### Błąd 3: Target nie istnieje
**Problem**: Content type w `target` nie istnieje.

**Rozwiązanie**: Utwórz najpierw target content type.

### Błąd 4: Użycie mappedBy w manyToMany/oneToOne
**Problem**: Użycie `mappedBy` w relacjach manyToMany lub oneToOne.

**Rozwiązanie**: Używaj tylko `inversedBy` w tych relacjach.

## ✅ Checklist Tworzenia Relacji

- [ ] Określ typ relacji (oneToMany, manyToOne, manyToMany, oneToOne)
- [ ] Zdefiniuj relację w pierwszym content type
- [ ] Zdefiniuj relację w drugim content type
- [ ] Ustaw poprawny `target` (format: `api::[name].[name]`)
- [ ] Ustaw `mappedBy` (jeśli oneToMany/manyToOne)
- [ ] Ustaw `inversedBy` (we wszystkich typach)
- [ ] Sprawdź czy nazwy pól są spójne
- [ ] Zrestartuj Strapi
- [ ] Przetestuj relację w API

## 📚 Podsumowanie

### One-to-Many / Many-to-One
- **One-to-Many**: `relation: "oneToMany"`, `mappedBy: "nazwaPolaMany"`
- **Many-to-One**: `relation: "manyToOne"`, `inversedBy: "nazwaPolaOne"`
- Zawsze używaj obu: `mappedBy` i `inversedBy`

### Many-to-Many
- **Po obu stronach**: `relation: "manyToMany"`
- **Po obu stronach**: `inversedBy: "nazwaPolaPoDrugiejStronie"`
- **Nie używaj**: `mappedBy`

### One-to-One
- **Po obu stronach**: `relation: "oneToOne"`
- **Po obu stronach**: `inversedBy: "nazwaPolaPoDrugiejStronie"`
- **Nie używaj**: `mappedBy`

## 🎯 Szybkie Odniesienie

```json
// One-to-Many (strona "One")
{
  "type": "relation",
  "relation": "oneToMany",
  "target": "api::target.target",
  "mappedBy": "polePoDrugiejStronie"
}

// Many-to-One (strona "Many")
{
  "type": "relation",
  "relation": "manyToOne",
  "target": "api::target.target",
  "inversedBy": "polePoDrugiejStronie"
}

// Many-to-Many
{
  "type": "relation",
  "relation": "manyToMany",
  "target": "api::target.target",
  "inversedBy": "polePoDrugiejStronie"
}

// One-to-One
{
  "type": "relation",
  "relation": "oneToOne",
  "target": "api::target.target",
  "inversedBy": "polePoDrugiejStronie"
}
```

