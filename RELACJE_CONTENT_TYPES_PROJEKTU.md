# 📊 Relacje między Content Types w Projekcie

## 🎯 Cel
Ten dokument zawiera mapę wszystkich relacji między Content Types w projekcie Strapi CRM. Informacje dla AI o istniejących powiązaniach.

## 📋 Główne Content Types i ich Relacje

### 1. Customer (Klient)
**Lokalizacja**: `api::customer.customer`

**Relacje wychodzące (One-to-Many)**:
- `devices` → `api::device.device` (mappedBy: "customer")
- `subscriptions` → `api::subscription.subscription` (mappedBy: "customer")
- `invoices` → `api::invoice.invoice` (mappedBy: "customer")
- `supportTickets` → `api::support-ticket.support-ticket` (mappedBy: "customer")
- `payments` → `api::payment.payment` (mappedBy: "customer")
- `contacts` → `api::customer-contact.customer-contact` (mappedBy: "customer")
- `customerNotes` → `api::customer-note.customer-note` (mappedBy: "customer")

**Relacje przychodzące (Many-to-One)**:
- `customerGroup` ← `api::customer-group.customer-group` (inversedBy: "customers")
- `location_state` ← `api::location-state.location-state`
- `location_district` ← `api::location-district.location-district`
- `location_borough` ← `api::location-borough.location-borough`
- `location_city` ← `api::location-city.location-city`
- `location_street` ← `api::location-street.location-street`

**Opis**: Centralny content type reprezentujący klientów ISP. Ma relacje z wszystkimi głównymi encjami systemu.

---

### 2. Device (Urządzenie klienckie)
**Lokalizacja**: `api::device.device`

**Relacje przychodzące (Many-to-One)**:
- `customer` ← `api::customer.customer` (inversedBy: "devices")
- `subscription` ← `api::subscription.subscription` (inversedBy: "devices")
- `mikrotikDevice` ← `api::mikrotik-device.mikrotik-device` (inversedBy: "devices")
- `dasanDevice` ← `api::dasan-device.dasan-device` (inversedBy: "devices")
- `network` ← `api::network.network` (inversedBy: "devices")
- `netDevice` ← `api::net-device.net-device`
- `location_city` ← `api::location-city.location-city`
- `location_street` ← `api::location-street.location-street`

**Opis**: Urządzenia klienckie (węzły sieciowe). Powiązane z klientem, subskrypcją, urządzeniami MikroTik/DASAN i sieciami.

---

### 3. Subscription (Subskrypcja)
**Lokalizacja**: `api::subscription.subscription`

**Relacje przychodzące (Many-to-One)**:
- `customer` ← `api::customer.customer` (inversedBy: "subscriptions")
- `tariff` ← `api::tariff.tariff` (inversedBy: "subscriptions")

**Relacje wychodzące (One-to-Many)**:
- `devices` → `api::device.device` (mappedBy: "subscription")
- `invoices` → `api::invoice.invoice` (mappedBy: "subscription")

**Opis**: Subskrypcje klientów. Łączy klienta z taryfą i urządzeniami.

---

### 4. Tariff (Taryfa)
**Lokalizacja**: `api::tariff.tariff`

**Relacje wychodzące (One-to-Many)**:
- `subscriptions` → `api::subscription.subscription` (mappedBy: "tariff")

**Opis**: Plany taryfowe i cenniki usług.

---

### 5. Invoice (Faktura)
**Lokalizacja**: `api::invoice.invoice`

**Relacje przychodzące (Many-to-One)**:
- `customer` ← `api::customer.customer` (inversedBy: "invoices")
- `subscription` ← `api::subscription.subscription` (inversedBy: "invoices")

**Relacje wychodzące (One-to-Many)**:
- `payments` → `api::payment.payment` (mappedBy: "invoice")

**Opis**: Faktury i dokumenty księgowe. Powiązane z klientem i subskrypcją.

---

### 6. Payment (Płatność)
**Lokalizacja**: `api::payment.payment`

**Relacje przychodzące (Many-to-One)**:
- `customer` ← `api::customer.customer` (inversedBy: "payments")
- `invoice` ← `api::invoice.invoice` (inversedBy: "payments")
- `cashRegister` ← `api::cash-register.cash-register` (inversedBy: "payments")

**Opis**: Płatności klientów. Powiązane z klientem, fakturą i kasą.

---

### 7. MikroTik Device (Urządzenie MikroTik)
**Lokalizacja**: `api::mikrotik-device.mikrotik-device`

**Relacje wychodzące (One-to-Many)**:
- `devices` → `api::device.device` (mappedBy: "mikrotikDevice")
- `commands` → `api::remote-command.remote-command` (mappedBy: "mikrotikDevice")

**Opis**: Urządzenia MikroTik obsługujące DHCP. Powiązane z urządzeniami klienckimi i komendami zdalnymi.

---

### 7a. DASAN Device (Urządzenie DASAN)
**Lokalizacja**: `api::dasan-device.dasan-device`

**Relacje wychodzące (One-to-Many)**:
- `devices` → `api::device.device` (mappedBy: "dasanDevice")
- `commands` → `api::remote-command.remote-command` (mappedBy: "device")

**Opis**: Urządzenia DASAN. Powiązane z urządzeniami klienckimi i komendami zdalnymi.

---

### 8. Remote Command (Komenda zdalna)
**Lokalizacja**: `api::remote-command.remote-command`

**Relacje przychodzące (Many-to-One)**:
- `device` ← `api::dasan-device.dasan-device` (inversedBy: "commands")
- `mikrotikDevice` ← `api::mikrotik-device.mikrotik-device` (inversedBy: "commands")

**Opis**: Komendy zdalne wykonywane na urządzeniach DASAN i MikroTik.

---

### 9. Support Ticket (Zgłoszenie wsparcia)
**Lokalizacja**: `api::support-ticket.support-ticket`

**Relacje przychodzące (Many-to-One)**:
- `customer` ← `api::customer.customer` (inversedBy: "supportTickets")
- `queue` ← `api::ticket-queue.ticket-queue` (inversedBy: "tickets")
- `category` ← `api::ticket-category.ticket-category` (inversedBy: "tickets")

**Relacje wychodzące (One-to-Many)**:
- `messages` → `api::ticket-message.ticket-message` (mappedBy: "supportTicket")

**Opis**: Zgłoszenia wsparcia klientów. Powiązane z klientem, kolejką, kategorią i wiadomościami.

---

### 10. Ticket Message (Wiadomość w zgłoszeniu)
**Lokalizacja**: `api::ticket-message.ticket-message`

**Relacje przychodzące (Many-to-One)**:
- `supportTicket` ← `api::support-ticket.support-ticket` (inversedBy: "messages")

**Opis**: Wiadomości w zgłoszeniach wsparcia.

---

### 11. Ticket Queue (Kolejka zgłoszeń)
**Lokalizacja**: `api::ticket-queue.ticket-queue`

**Relacje wychodzące (One-to-Many)**:
- `tickets` → `api::support-ticket.support-ticket` (mappedBy: "queue")

**Opis**: Kolejki obsługi zgłoszeń.

---

### 12. Ticket Category (Kategoria zgłoszeń)
**Lokalizacja**: `api::ticket-category.ticket-category`

**Relacje wychodzące (One-to-Many)**:
- `tickets` → `api::support-ticket.support-ticket` (mappedBy: "category")

**Opis**: Kategorie zgłoszeń wsparcia.

---

### 13. Customer Contact (Kontakt klienta)
**Lokalizacja**: `api::customer-contact.customer-contact`

**Relacje przychodzące (Many-to-One)**:
- `customer` ← `api::customer.customer` (inversedBy: "contacts")

**Opis**: Kontakty dodatkowe klientów.

---

### 14. Customer Note (Notatka o kliencie)
**Lokalizacja**: `api::customer-note.customer-note`

**Relacje przychodzące (Many-to-One)**:
- `customer` ← `api::customer.customer` (inversedBy: "customerNotes")

**Opis**: Notatki wewnętrzne o klientach.

---

### 15. Customer Group (Grupa klientów)
**Lokalizacja**: `api::customer-group.customer-group`

**Relacje wychodzące (One-to-Many)**:
- `customers` → `api::customer.customer` (mappedBy: "customerGroup")

**Opis**: Grupy klientów (segmentacja).

---

### 16. Network (Sieć)
**Lokalizacja**: `api::network.network`

**Relacje przychodzące (Many-to-One)**:
- `netDevice` ← `api::net-device.net-device` (inversedBy: "networks")

**Relacje wychodzące (One-to-Many)**:
- `devices` → `api::device.device` (mappedBy: "network")

**Opis**: Sieci IP. Powiązane z urządzeniami klienckimi i urządzeniami sieciowymi.

---

### 17. Net Device (Urządzenie sieciowe)
**Lokalizacja**: `api::net-device.net-device`

**Relacje przychodzące (Many-to-One)**:
- `deviceType` ← `api::net-device-model.net-device-model` (inversedBy: "devices")

**Relacje wychodzące (One-to-Many)**:
- `networks` → `api::network.network` (mappedBy: "netDevice")
- `linksFrom` → `api::net-link.net-link` (mappedBy: "srcDevice")
- `linksTo` → `api::net-link.net-link` (mappedBy: "dstDevice")

**Opis**: Urządzenia nadrzędne (switche/routers). Powiązane z sieciami, linkami i modelami urządzeń.

---

### 18. UKE Dictionary TERC (Słownik TERC)
**Lokalizacja**: `api::uke-dictionary.uke-dictionary-terc`

**Relacje wychodzące (One-to-Many)**:
- `simcRecords` → `api::uke-dictionary.uke-dictionary-simc` (mappedBy: "tercRecord")

**Opis**: Słownik TERC (Krajowy Rejestr Urzędowy Podziału Terytorialnego).

---

### 19. UKE Dictionary SIMC (Słownik SIMC)
**Lokalizacja**: `api::uke-dictionary.uke-dictionary-simc`

**Relacje przychodzące (Many-to-One)**:
- `tercRecord` ← `api::uke-dictionary.uke-dictionary-terc` (inversedBy: "simcRecords")

**Opis**: Słownik SIMC (miasta i miejscowości).

---

### 20. Cash Register (Kasa)
**Lokalizacja**: `api::cash-register.cash-register`

**Relacje wychodzące (One-to-Many)**:
- `payments` → `api::payment.payment` (mappedBy: "cashRegister")

**Opis**: Kasy fiskalne. Powiązane z płatnościami.

---

### 21. Net Device Model (Model urządzenia sieciowego)
**Lokalizacja**: `api::net-device-model.net-device-model`

**Relacje wychodzące (One-to-Many)**:
- `devices` → `api::net-device.net-device` (mappedBy: "deviceType")

**Opis**: Modele urządzeń sieciowych.

---

### 22. Net Link (Link sieciowy)
**Lokalizacja**: `api::net-link.net-link`

**Relacje przychodzące (Many-to-One)**:
- `srcDevice` ← `api::net-device.net-device` (inversedBy: "linksFrom")
- `dstDevice` ← `api::net-device.net-device` (inversedBy: "linksTo")

**Opis**: Połączenia między urządzeniami sieciowymi.

---

## 🔗 Graf Relacji

```
Customer (Klient)
├── devices → Device
├── subscriptions → Subscription
├── invoices → Invoice
├── supportTickets → Support Ticket
├── payments → Payment
├── contacts → Customer Contact
├── customerNotes → Customer Note
└── customerGroup ← Customer Group
    location_state ← Location State
    location_district ← Location District
    location_borough ← Location Borough
    location_city ← Location City
    location_street ← Location Street

Device (Urządzenie)
├── customer ← Customer
├── subscription ← Subscription
├── mikrotikDevice ← MikroTik Device
├── network ← Network
├── netDevice ← Net Device
├── location_city ← Location City
└── location_street ← Location Street

Subscription (Subskrypcja)
├── customer ← Customer
├── tariff ← Tariff
├── devices → Device
└── invoices → Invoice

Tariff (Taryfa)
└── subscriptions → Subscription

Invoice (Faktura)
├── customer ← Customer
├── subscription ← Subscription
└── payments → Payment

Payment (Płatność)
├── customer ← Customer
└── invoice ← Invoice

MikroTik Device
├── devices → Device
└── commands → Remote Command

Remote Command
└── device ← MikroTik Device

Support Ticket
├── customer ← Customer
├── queue ← Ticket Queue
├── category ← Ticket Category
└── messages → Ticket Message

Ticket Message
└── supportTicket ← Support Ticket

Ticket Queue
└── tickets → Support Ticket

Ticket Category
└── tickets → Support Ticket

Customer Contact
└── customer ← Customer

Customer Note
└── customer ← Customer

Customer Group
└── customers → Customer

Network
└── devices → Device

Net Device
└── devices ← Device (pole: netDevice)

UKE Dictionary TERC
└── simcRecords → UKE Dictionary SIMC

UKE Dictionary SIMC
└── tercRecord ← UKE Dictionary TERC
```

## 📊 Tabela Relacji

| Content Type | Typ Relacji | Target Content Type | Pole w Source | Pole w Target |
|-------------|-------------|---------------------|---------------|---------------|
| Customer | oneToMany | Device | `devices` | `customer` |
| Customer | oneToMany | Subscription | `subscriptions` | `customer` |
| Customer | oneToMany | Invoice | `invoices` | `customer` |
| Customer | oneToMany | Support Ticket | `supportTickets` | `customer` |
| Customer | oneToMany | Payment | `payments` | `customer` |
| Customer | oneToMany | Customer Contact | `contacts` | `customer` |
| Customer | oneToMany | Customer Note | `customerNotes` | `customer` |
| Customer | manyToOne | Customer Group | `customerGroup` | `customers` |
| Device | manyToOne | Customer | `customer` | `devices` |
| Device | manyToOne | Subscription | `subscription` | `devices` |
| Device | manyToOne | MikroTik Device | `mikrotikDevice` | `devices` |
| Device | manyToOne | Network | `network` | `devices` |
| Device | manyToOne | Net Device | `netDevice` | - |
| Subscription | manyToOne | Customer | `customer` | `subscriptions` |
| Subscription | manyToOne | Tariff | `tariff` | `subscriptions` |
| Subscription | oneToMany | Device | `devices` | `subscription` |
| Subscription | oneToMany | Invoice | `invoices` | `subscription` |
| Tariff | oneToMany | Subscription | `subscriptions` | `tariff` |
| Invoice | manyToOne | Customer | `customer` | `invoices` |
| Invoice | manyToOne | Subscription | `subscription` | `invoices` |
| Invoice | oneToMany | Payment | `payments` | `invoice` |
| Payment | manyToOne | Customer | `customer` | `payments` |
| Payment | manyToOne | Invoice | `invoice` | `payments` |
| Payment | manyToOne | Cash Register | `cashRegister` | `payments` |
| Cash Register | oneToMany | Payment | `payments` | `cashRegister` |
| MikroTik Device | oneToMany | Device | `devices` | `mikrotikDevice` |
| MikroTik Device | oneToMany | Remote Command | `commands` | `mikrotikDevice` |
| DASAN Device | oneToMany | Device | `devices` | `dasanDevice` |
| DASAN Device | oneToMany | Remote Command | `commands` | `device` |
| Remote Command | manyToOne | MikroTik Device | `mikrotikDevice` | `commands` |
| Remote Command | manyToOne | DASAN Device | `device` | `commands` |
| Support Ticket | manyToOne | Customer | `customer` | `supportTickets` |
| Support Ticket | manyToOne | Ticket Queue | `queue` | `tickets` |
| Support Ticket | manyToOne | Ticket Category | `category` | `tickets` |
| Support Ticket | oneToMany | Ticket Message | `messages` | `supportTicket` |
| Ticket Message | manyToOne | Support Ticket | `supportTicket` | `messages` |
| Ticket Queue | oneToMany | Support Ticket | `tickets` | `queue` |
| Ticket Category | oneToMany | Support Ticket | `tickets` | `category` |
| Customer Contact | manyToOne | Customer | `customer` | `contacts` |
| Customer Note | manyToOne | Customer | `customer` | `customerNotes` |
| Customer Group | oneToMany | Customer | `customers` | `customerGroup` |
| Network | manyToOne | Net Device | `netDevice` | `networks` |
| Network | oneToMany | Device | `devices` | `network` |
| Net Device | manyToOne | Net Device Model | `deviceType` | `devices` |
| Net Device | oneToMany | Network | `networks` | `netDevice` |
| Net Device | oneToMany | Net Link (from) | `linksFrom` | `srcDevice` |
| Net Device | oneToMany | Net Link (to) | `linksTo` | `dstDevice` |
| Net Device Model | oneToMany | Net Device | `devices` | `deviceType` |
| Net Link | manyToOne | Net Device (source) | `srcDevice` | `linksFrom` |
| Net Link | manyToOne | Net Device (destination) | `dstDevice` | `linksTo` |
| Device | manyToOne | DASAN Device | `dasanDevice` | `devices` |
| DASAN Device | oneToMany | Device | `devices` | `dasanDevice` |
| UKE Dictionary TERC | oneToMany | UKE Dictionary SIMC | `simcRecords` | `tercRecord` |
| UKE Dictionary SIMC | manyToOne | UKE Dictionary TERC | `tercRecord` | `simcRecords` |

## 🎯 Kluczowe Powiązania

### Hierarchia Klienta
```
Customer
├── Customer Group (grupa)
├── Customer Contact (kontakty)
├── Customer Note (notatki)
├── Subscription (subskrypcje)
│   ├── Tariff (taryfa)
│   ├── Device (urządzenia)
│   └── Invoice (faktury)
│       └── Payment (płatności)
├── Device (urządzenia)
│   ├── MikroTik Device (DHCP)
│   ├── Network (sieć)
│   └── Net Device (urządzenie nadrzędne)
└── Support Ticket (zgłoszenia)
    ├── Ticket Queue (kolejka)
    ├── Ticket Category (kategoria)
    └── Ticket Message (wiadomości)
```

### Hierarchia Urządzeń
```
MikroTik Device / DASAN Device
├── Device (urządzenia klienckie)
│   ├── Customer (klient)
│   ├── Subscription (subskrypcja)
│   ├── Network (sieć)
│   │   └── Net Device (urządzenie sieciowe)
│   │       ├── Net Device Model (model)
│   │       └── Net Link (połączenia)
│   └── Net Device (urządzenie nadrzędne)
└── Remote Command (komendy zdalne)
```

### Hierarchia Faktur
```
Customer
├── Invoice (faktury)
│   ├── Subscription (subskrypcja)
│   └── Payment (płatności)
│       └── Cash Register (kasa)
└── Payment (płatności bezpośrednie)
    └── Cash Register (kasa)
```

## 📝 Uwagi dla AI

1. **Customer jest centralnym content type** - większość relacji przechodzi przez niego
2. **Device może być powiązane z MikroTik Device lub DASAN Device** - dla zarządzania DHCP i komend zdalnych
3. **Subscription łączy Customer z Tariff** - definiuje usługi klienta
4. **Invoice i Payment** - powiązane z Customer, Subscription i Cash Register
5. **Support Ticket** - system zgłoszeń powiązany z Customer, Queue i Category
6. **Network i Net Device** - hierarchia sieciowa: Net Device → Network → Device
7. **Location types** - używane przez Customer i Device do lokalizacji geograficznej
8. **UKE Dictionary** - słowniki TERC i SIMC dla adresów
9. **Remote Command** - może być powiązane z MikroTik Device lub DASAN Device

## 🔍 Przykłady Zapytań

### Pobierz klienta z wszystkimi powiązaniami
```javascript
const customer = await strapi.entityService.findOne('api::customer.customer', id, {
  populate: {
    devices: true,
    subscriptions: {
      populate: ['tariff', 'devices']
    },
    invoices: {
      populate: ['subscription', 'payments']
    },
    supportTickets: {
      populate: ['queue', 'category', 'messages']
    }
  }
});
```

### Pobierz urządzenie z klientem i MikroTik
```javascript
const device = await strapi.entityService.findOne('api::device.device', id, {
  populate: ['customer', 'subscription', 'mikrotikDevice', 'network']
});
```

### Pobierz subskrypcję z klientem, taryfą i urządzeniami
```javascript
const subscription = await strapi.entityService.findOne('api::subscription.subscription', id, {
  populate: ['customer', 'tariff', 'devices', 'invoices']
});
```

