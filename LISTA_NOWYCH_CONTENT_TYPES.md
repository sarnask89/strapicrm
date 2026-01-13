# 📋 Lista Nowych Content Types do Utworzenia

## Utwórz nowy content type: Service-Contract
1. contractNumber: string (required, unique)
2. startDate: date (required)
3. endDate: date
4. contractType: enumeration ["maintenance", "support", "installation", "warranty", "other"] (default: "maintenance")
5. monthlyFee: decimal
6. status: enumeration ["active", "expired", "cancelled", "pending"] (default: "active")
7. notes: text
8. customer: relation manyToOne z api::customer.customer
9. subscription: relation manyToOne z api::subscription.subscription
10. invoices: relation oneToMany z api::invoice.invoice

---

## Utwórz nowy content type: Service-Request
1. requestNumber: string (required, unique)
2. requestDate: datetime (required)
3. requestType: enumeration ["installation", "repair", "maintenance", "upgrade", "relocation", "disconnection", "other"] (default: "installation")
4. priority: enumeration ["low", "medium", "high", "urgent"] (default: "medium")
5. status: enumeration ["new", "assigned", "in_progress", "completed", "cancelled", "on_hold"] (default: "new")
6. description: text (required)
7. scheduledDate: datetime
8. completedDate: datetime
9. estimatedDuration: integer (description: "Szacowany czas w minutach")
10. actualDuration: integer (description: "Rzeczywisty czas w minutach")
11. customer: relation manyToOne z api::customer.customer
12. device: relation manyToOne z api::device.device
13. subscription: relation manyToOne z api::subscription.subscription
14. supportTicket: relation manyToOne z api::support-ticket.support-ticket
15. assignedTechnician: relation manyToOne z api::technician.technician

---

## Utwórz nowy content type: Installation-Appointment
1. appointmentNumber: string (required, unique)
2. appointmentDate: datetime (required)
3. appointmentTime: time (required)
4. status: enumeration ["scheduled", "confirmed", "completed", "cancelled", "no_show", "rescheduled"] (default: "scheduled")
5. appointmentType: enumeration ["installation", "repair", "inspection", "upgrade"] (default: "installation")
6. duration: integer (description: "Czas trwania w minutach")
7. notes: text
8. customer: relation manyToOne z api::customer.customer
9. device: relation manyToOne z api::device.device
10. subscription: relation manyToOne z api::subscription.subscription
11. serviceRequest: relation manyToOne z api::service-request.service-request
12. assignedTechnician: relation manyToOne z api::technician.technician

---

## Utwórz nowy content type: Technician
1. technicianId: string (required, unique)
2. firstName: string (required)
3. lastName: string (required)
4. email: email (required)
5. phone: string (required)
6. specialization: enumeration ["installation", "repair", "maintenance", "network", "all"] (default: "all")
7. status: enumeration ["available", "busy", "off_duty", "on_leave"] (default: "available")
8. isActive: boolean (default: true)
9. serviceRequests: relation oneToMany z api::service-request.service-request
10. appointments: relation oneToMany z api::installation-appointment.installation-appointment

---

## Utwórz nowy content type: Contract-Document
1. documentNumber: string (required, unique)
2. documentType: enumeration ["contract", "annex", "amendment", "termination", "other"] (default: "contract")
3. issueDate: date (required)
4. validFrom: date (required)
5. validTo: date
6. status: enumeration ["draft", "active", "expired", "cancelled"] (default: "draft")
7. file: media (multiple: false, allowedTypes: ["files"])
8. notes: text
9. customer: relation manyToOne z api::customer.customer
10. subscription: relation manyToOne z api::subscription.subscription
11. serviceContract: relation manyToOne z api::service-contract.service-contract

---

## Utwórz nowy content type: Maintenance-Schedule
1. scheduleNumber: string (required, unique)
2. scheduleType: enumeration ["preventive", "corrective", "inspection", "upgrade"] (default: "preventive")
3. frequency: enumeration ["daily", "weekly", "monthly", "quarterly", "yearly", "custom"] (default: "monthly")
4. nextMaintenanceDate: date (required)
5. lastMaintenanceDate: date
6. status: enumeration ["active", "completed", "cancelled", "overdue"] (default: "active")
7. description: text
8. estimatedDuration: integer (description: "Szacowany czas w minutach")
9. device: relation manyToOne z api::device.device
10. netDevice: relation manyToOne z api::net-device.net-device
11. mikrotikDevice: relation manyToOne z api::mikrotik-device.mikrotik-device
12. dasanDevice: relation manyToOne z api::dasan-device.dasan-device
13. technician: relation manyToOne z api::technician.technician

---

## Utwórz nowy content type: Service-History
1. historyDate: datetime (required)
2. serviceType: enumeration ["installation", "repair", "maintenance", "upgrade", "inspection", "other"] (required)
3. description: text (required)
4. cost: decimal
5. duration: integer (description: "Czas trwania w minutach")
6. technician: string (description: "Nazwa technika")
7. notes: text
8. customer: relation manyToOne z api::customer.customer
9. device: relation manyToOne z api::device.device
10. serviceRequest: relation manyToOne z api::service-request.service-request
11. maintenanceSchedule: relation manyToOne z api::maintenance-schedule.maintenance-schedule

---

## Utwórz nowy content type: Credit-Note
1. creditNoteNumber: string (required, unique)
2. issueDate: date (required)
3. amount: decimal (required)
4. reason: enumeration ["refund", "correction", "discount", "cancellation", "other"] (default: "refund")
5. status: enumeration ["draft", "issued", "applied", "cancelled"] (default: "draft")
6. description: text
7. appliedDate: date
8. customer: relation manyToOne z api::customer.customer
9. invoice: relation manyToOne z api::invoice.invoice
10. subscription: relation manyToOne z api::subscription.subscription

---

## Utwórz nowy content type: Recurring-Payment
1. paymentName: string (required)
2. amount: decimal (required)
3. frequency: enumeration ["daily", "weekly", "monthly", "quarterly", "yearly"] (default: "monthly")
4. startDate: date (required)
5. endDate: date
6. nextPaymentDate: date (required)
7. lastPaymentDate: date
8. status: enumeration ["active", "paused", "completed", "cancelled"] (default: "active")
9. paymentMethod: enumeration ["transfer", "direct_debit", "card", "other"] (default: "transfer")
10. customer: relation manyToOne z api::customer.customer
11. subscription: relation manyToOne z api::subscription.subscription
12. payments: relation oneToMany z api::payment.payment

---

## Utwórz nowy content type: Service-Change-Request
1. requestNumber: string (required, unique)
2. requestDate: datetime (required)
3. changeType: enumeration ["upgrade", "downgrade", "modification", "suspension", "reactivation", "cancellation"] (required)
4. status: enumeration ["pending", "approved", "rejected", "in_progress", "completed", "cancelled"] (default: "pending")
5. requestedStartDate: date
6. actualStartDate: date
7. description: text (required)
8. reason: text
9. oldTariff: relation manyToOne z api::tariff.tariff
10. newTariff: relation manyToOne z api::tariff.tariff
11. customer: relation manyToOne z api::customer.customer
12. subscription: relation manyToOne z api::subscription.subscription

---

## Utwórz nowy content type: Billing-Period
1. periodName: string (required, unique, description: "np. 2024-01")
2. startDate: date (required)
3. endDate: date (required)
4. status: enumeration ["open", "closed", "locked"] (default: "open")
5. totalInvoices: integer (default: 0)
6. totalAmount: decimal (default: 0)
7. totalPaid: decimal (default: 0)
8. invoices: relation oneToMany z api::invoice.invoice
9. subscriptions: relation oneToMany z api::subscription.subscription

---

## Utwórz nowy content type: Network-Alert
1. alertNumber: string (required, unique)
2. alertDate: datetime (required)
3. alertType: enumeration ["device_down", "high_bandwidth", "security", "error", "warning", "info"] (required)
4. severity: enumeration ["critical", "high", "medium", "low", "info"] (default: "medium")
5. status: enumeration ["new", "acknowledged", "resolved", "ignored"] (default: "new")
6. message: text (required)
7. resolvedDate: datetime
8. resolvedBy: string
9. device: relation manyToOne z api::device.device
10. netDevice: relation manyToOne z api::net-device.net-device
11. mikrotikDevice: relation manyToOne z api::mikrotik-device.mikrotik-device
12. network: relation manyToOne z api::network.network

---

## Utwórz nowy content type: Bandwidth-Usage
1. usageDate: date (required)
2. usageTime: time (required)
3. downloadBytes: biginteger (description: "Pobrane bajty")
4. uploadBytes: biginteger (description: "Wysłane bajty")
5. downloadSpeed: integer (description: "Prędkość pobierania w bps")
6. uploadSpeed: integer (description: "Prędkość wysyłania w bps")
7. peakDownloadSpeed: integer
8. peakUploadSpeed: integer
9. device: relation manyToOne z api::device.device
10. subscription: relation manyToOne z api::subscription.subscription
11. customer: relation manyToOne z api::customer.customer

---

## Utwórz nowy content type: Equipment-Inventory
1. equipmentNumber: string (required, unique)
2. equipmentType: enumeration ["router", "modem", "ont", "switch", "ap", "cable", "connector", "other"] (required)
3. manufacturer: string
4. model: string
5. serialNumber: string (unique)
6. purchaseDate: date
7. purchasePrice: decimal
8. warrantyExpiry: date
9. status: enumeration ["in_stock", "assigned", "in_use", "maintenance", "retired", "lost"] (default: "in_stock")
10. location: string
11. assignedTo: string (description: "Przypisane do klienta/urządzenia")
12. device: relation manyToOne z api::device.device
13. customer: relation manyToOne z api::customer.customer

---

## Utwórz nowy content type: SLA
1. slaNumber: string (required, unique)
2. slaName: string (required)
3. uptimeTarget: decimal (description: "Cel uptime w procentach, np. 99.9")
4. responseTime: integer (description: "Czas odpowiedzi w minutach")
5. resolutionTime: integer (description: "Czas rozwiązania w godzinach")
6. status: enumeration ["active", "expired", "cancelled"] (default: "active")
7. startDate: date (required)
8. endDate: date
9. customer: relation manyToOne z api::customer.customer
10. subscription: relation manyToOne z api::subscription.subscription
11. serviceContract: relation manyToOne z api::service-contract.service-contract

---

## Utwórz nowy content type: Service-Level-Metric
1. metricDate: date (required)
2. metricType: enumeration ["uptime", "response_time", "resolution_time", "bandwidth", "latency"] (required)
3. targetValue: decimal
4. actualValue: decimal
5. status: enumeration ["met", "not_met", "exceeded"] (default: "met")
6. sla: relation manyToOne z api::sla.sla
7. customer: relation manyToOne z api::customer.customer
8. subscription: relation manyToOne z api::subscription.subscription

---

## Utwórz nowy content type: Installation-Checklist
1. checklistNumber: string (required, unique)
2. installationDate: date (required)
3. checklistType: enumeration ["installation", "repair", "maintenance", "inspection"] (default: "installation")
4. status: enumeration ["pending", "in_progress", "completed", "failed"] (default: "pending")
5. completedItems: integer (default: 0)
6. totalItems: integer (required)
7. notes: text
8. serviceRequest: relation manyToOne z api::service-request.service-request
9. appointment: relation manyToOne z api::installation-appointment.installation-appointment
10. device: relation manyToOne z api::device.device
11. technician: relation manyToOne z api::technician.technician

---

## Utwórz nowy content type: Customer-Segment
1. segmentName: string (required, unique)
2. segmentType: enumeration ["residential", "business", "enterprise", "wholesale", "other"] (default: "residential")
3. description: text
4. criteria: json (description: "Kryteria segmentacji")
5. customers: relation oneToMany z api::customer.customer

---

## Utwórz nowy content type: Promotion-Campaign
1. campaignName: string (required, unique)
2. campaignType: enumeration ["discount", "free_trial", "bonus", "upgrade", "referral"] (default: "discount")
3. startDate: date (required)
4. endDate: date (required)
5. discountPercent: decimal
6. discountAmount: decimal
7. status: enumeration ["draft", "active", "paused", "completed", "cancelled"] (default: "draft")
8. description: text
9. terms: text
10. customers: relation oneToMany z api::customer.customer
11. subscriptions: relation oneToMany z api::subscription.subscription
12. tariff: relation manyToOne z api::tariff.tariff

---

## Utwórz nowy content type: Service-Agreement
1. agreementNumber: string (required, unique)
2. agreementType: enumeration ["service", "maintenance", "support", "installation"] (default: "service")
3. startDate: date (required)
4. endDate: date
5. autoRenew: boolean (default: false)
6. renewalPeriod: enumeration ["monthly", "quarterly", "yearly"] (default: "yearly")
7. status: enumeration ["active", "expired", "cancelled", "pending"] (default: "active")
8. terms: text
9. customer: relation manyToOne z api::customer.customer
10. subscription: relation manyToOne z api::subscription.subscription

---

## Utwórz nowy content type: Network-Topology
1. topologyName: string (required, unique)
2. topologyType: enumeration ["star", "mesh", "ring", "bus", "tree", "hybrid"] (default: "star")
3. description: text
4. diagram: media (multiple: false, allowedTypes: ["images"])
5. networks: relation oneToMany z api::network.network
6. netDevices: relation oneToMany z api::net-device.net-device

---

## Utwórz nowy content type: IP-Pool
1. poolName: string (required, unique)
2. ipRange: string (required, description: "Zakres IP np. 192.168.1.0/24")
3. startIp: string (required)
4. endIp: string (required)
5. totalAddresses: integer (required)
6. usedAddresses: integer (default: 0)
7. reservedAddresses: integer (default: 0)
8. status: enumeration ["active", "full", "depleted", "inactive"] (default: "active")
9. network: relation manyToOne z api::network.network
10. ipAddresses: relation oneToMany z api::ip-address.ip-address

---

## Utwórz nowy content type: Service-Notification
1. notificationNumber: string (required, unique)
2. notificationDate: datetime (required)
3. notificationType: enumeration ["maintenance", "outage", "upgrade", "billing", "general"] (required)
4. priority: enumeration ["low", "medium", "high", "urgent"] (default: "medium")
5. status: enumeration ["draft", "sent", "read", "acknowledged"] (default: "draft")
6. subject: string (required)
7. message: text (required)
8. sendDate: datetime
9. readDate: datetime
10. customer: relation manyToOne z api::customer.customer
11. subscription: relation manyToOne z api::subscription.subscription
12. device: relation manyToOne z api::device.device

---

## 📊 Podsumowanie

**Łącznie: 25 proponowanych Content Types**

### Priorytet Wysoki:
1. Service-Contract
2. Service-Request
3. Technician
4. Installation-Appointment
5. Maintenance-Schedule

### Priorytet Średni:
6. Contract-Document
7. Credit-Note
8. Recurring-Payment
9. Network-Alert
10. Equipment-Inventory

### Priorytet Niski:
11-25. Pozostałe Content Types (w zależności od potrzeb biznesowych)
