# Практична робота № 5

## Варіант

Варіант 1: магазин електроніки та гаджетів.

- Feature Module: `GadgetsModule`
- Сутність: `GadgetEntity`
- Сервіс: `GadgetsService`
- Контролер: `GadgetsController`

## Реалізована архітектура

- `GadgetsModule` містить контролер і сервіс каталогу, імпортує `SharedModule` і експортує `GadgetsService`.
- `OrdersModule` імпортує `GadgetsModule` та `SharedModule`, перевіряє товар і розраховує замовлення.
- `SharedModule` експортує `SlugService`, конфігурацію `STORE_CONFIG`, фабрику `FEE_CALCULATOR` і `RequestIdService`.
- `AppModule` містить лише імпорти: `GadgetsModule`, `SharedModule`, `OrdersModule`.

## Запуск

```bash
npm install
npm run start:dev
```

Базова адреса: `http://localhost:3000`.

## Результати рівнів

### Рівень 1

У `GadgetsService` через конструктор впроваджено `SlugService`. При створенні товару автоматично генерується `slug`. Транслитерація очищує назву, замінює пробіли дефісами та приводить символи до нижнього регістру.

Приклад:

- `Pro Laptop 16` -> `pro-laptop-16`

### Рівень 2

`OrdersService` отримує товар через `GadgetsService.findOne(productId)`, перевіряє його наявність і використовує `FEE_CALCULATOR` для розрахунку податку.

Формула:

```text
subtotal = unitPrice * quantity
taxAmount = subtotal * taxPercent / 100
total = subtotal + taxAmount
```

Для варіанта налаштовано 20% податку та валюту `UAH`.

### Рівень 3

`GadgetsService` реалізує `OnModuleInit` і під час запуску додає два початкові товари. `OrdersService` реалізує `OnModuleInit` і виводить повідомлення про готовність білінгу.

`RequestIdService` зареєстровано із `Scope.TRANSIENT`. Він впроваджується в контролер і сервіс гаджетів; кожне розв'язування дає окремий екземпляр з UUID. Контролер повертає ідентифікатор у заголовку `X-Request-Id`.

## Наскрізне тестування

Файл сценаріїв: [requests.http](/home/g/dev-prog/Розробка_WEB-застосувань/T05/requests.http).

Очікувані перевірки:

1. `POST /gadgets` повертає товар із автоматично створеним `slug`.
2. `GET /gadgets` повертає стартові товари та новостворений товар.
3. `POST /orders` із `gadget-1` повертає підтверджене замовлення.
4. Для кількості 2 та ціни 45000 податок становить 18000 UAH, загальна сума — 108000 UAH.
5. `POST /orders` із невідомим `productId` повертає `404 Not Found`.
6. `GET /orders` повертає список оформлених замовлень.

## Фактичні результати перевірки

Перевірку виконано 26.11.2026 на локальному сервері `http://localhost:3000`.

- `POST /gadgets` повернув товар `Tablet Air 11` зі slug `tablet-air-11`.
- `GET /gadgets` повернув два стартові товари та новостворений товар.
- Заголовок відповіді `GET /gadgets`: `X-Request-Id: 94350354-35ff-44e9-baea-d364f15f2161`.
- `POST /orders` для `gadget-1`, quantity `2`, повернув `subtotal: 90000`, `taxAmount: 18000`, `total: 108000`, `currency: UAH`.
- `POST /orders` для невідомого `unknown-gadget` повернув `404 Not Found`.
- `GET /orders` повернув підтверджене замовлення зі статусом `confirmed`.
