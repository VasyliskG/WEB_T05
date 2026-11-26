# Практична робота № 5

## Тема: Модульна архітектура та ін'єкція залежностей у NestJS

---

## Мета роботи

- Опанувати принципи побудови модульної архітектури серверних додатків на базі NestJS: поділ системи на ізольовані функціональні модулі (`feature modules`) та спільні утилітарні модулі (`shared modules`).
- Засвоїти фундаментальні механізми ін'єкції залежностей (Dependency Injection): експорт та імпорт сервісів між модулями через метадані `@Module({ imports, exports })`.
- Навчитися створювати та використовувати кастомні провайдери (`custom providers`) із застосуванням стратегій `useValue` та `useFactory`, токенів ін'єкції (`injection tokens`) та декоратора `@Inject()`.
- Опанувати роботу з життєвим циклом компонентів NestJS через хук `OnModuleInit` та керування областями видимості провайдерів (`provider scopes`).

---

## Технічне забезпечення

- Операційна система: Windows, macOS або Linux.
- Середовище розробки: Visual Studio Code (з розширенням REST Client або Thunder Client).
- Платформа виконання: Node.js версії 18+ (LTS) та пакетний менеджер npm.
- Глобальні або локальні інструменти CLI: NestJS CLI (`@nestjs/cli`).
- Інструменти тестування API: Postman, розширення REST Client (`requests.http`) або консольна утиліта `curl`.
- Термінал / CLI: bash, zsh або PowerShell.
- Система контролю версій: Git.

---

## Короткі теоретичні відомості

### 1. Модульна декомпозиція та міжмодульний імпорт/експорт

У NestJS модуль — це клас з декоратором `@Module()`, який організовує внутрішній граф залежностей додатка.

Метадані декоратора `@Module()` приймають об'єкт із чотирма основними масивами:
- `providers` — провайдери (сервіси, репозиторії, фабрики), які інстанціюються IoC-контейнером у межах поточного модуля;
- `controllers` — контролери, задекларовані у модулі, що обробляють вхідні HTTP-запити;
- `imports` — перелік інших модулів, чиї експортовані провайдери необхідні для роботи поточного модуля;
- `exports` — підмножина провайдерів поточного модуля, яка стає доступною для всіх модулів, що імпортують цей модуль.

> **Важливе правило інкапсуляції:** Провайдери в NestJS за замовчуванням є інкапсульованими (приватними) для свого модуля. Якщо модуль `UsersModule` хоче використовувати `LoggerService` із `SharedModule`, то `SharedModule` **зобов'язаний** вказати `LoggerService` у масиві `exports`, а `UsersModule` — додати `SharedModule` у свій масив `imports`.

---

### 2. Кастомні провайдери: `useValue` та `useFactory`

Стандартний синтаксис реєстрації `providers: [UsersService]` є скороченим записом для:
```typescript
{
  provide: UsersService,
  useClass: UsersService
}
```

Для гнучкого налаштування поведінки DI-контейнера застосовуються кастомні провайдери:

#### Стратегія `useValue`
Дозволяє зареєструвати готовий статичний об'єкт, конфігурацію або функцію під довільним рядковим або символьним токеном:

```typescript
export const APP_CONFIG = 'APP_CONFIG';

export const AppConfigProvider = {
  provide: APP_CONFIG,
  useValue: {
    environment: 'development',
    currency: 'UAH',
    taxRate: 0.20,
  },
};
```

#### Стратегія `useFactory`
Дозволяє динамічно створювати значення або інстанс провайдера за допомогою фабричної функції. Фабрика може сама приймати інші залежності через масив `inject`:

```typescript
export const NOTIFICATION_CLIENT = 'NOTIFICATION_CLIENT';

export const NotificationClientProvider = {
  provide: NOTIFICATION_CLIENT,
  useFactory: (config: any) => {
    return {
      sender: `noreply@store.ua`,
      isProduction: config.environment === 'production',
    };
  },
  inject: [APP_CONFIG], // Передається першим аргументом у фабрику
};
```

Для отримання кастомного провайдера у конструкторі використовується декоратор `@Inject()`:

```typescript
@Injectable()
export class OrdersService {
  constructor(
    @Inject('APP_CONFIG') private readonly config: any,
  ) {}
}
```

---

### 3. Хуки життєвого циклу додатка (Lifecycle Hooks)

NestJS надає інтерфейси життєвого циклу, що дозволяють вбудовувати власну логіку в ключові фази завантаження додатка:
- `OnModuleInit` — метод `onModuleInit()` викликається одразу після того, як модульний граф поточного модуля повністю скомпільовано, а всі залежності розв'язано.
- `OnApplicationBootstrap` — метод `onApplicationBootstrap()` викликається після того, як увесь додаток повністю стартував і готовий приймати з'єднання.
- `OnModuleDestroy` / `OnApplicationShutdown` — викликаються під час коректного завершення процесу (graceful shutdown).

Приклад автоматичного заповнення початковими даними (seeding) під час старту:

```typescript
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';

@Injectable()
export class CatalogService implements OnModuleInit {
  private readonly logger = new Logger(CatalogService.name);

  onModuleInit() {
    this.logger.log('CatalogService успішно ініціалізовано. Завантаження кешу...');
    // Виконання початкового наповнення пам'яті
  }
}
```

---

## Постановка задачі

В інженерній практиці бекенд-розробки неприпустимо тримати всі ресурси в кореневому модулі. Застосунок має бути декомпозований на слабко зв'язані модулі з чітко визначеними інтерфейсами взаємодії.

У межах практичної роботи необхідно реорганізувати систему інтернет-магазину в модульну архітектуру, що містить **щонайменше 3 окремі модулі**:
1. **Основний Feature Module (Каталог за варіантом):** модуль управління сутностями відповідно до варіанта з Практичної роботи № 4 (наприклад, `GadgetsModule`, `BooksModule`, `ClothesModule`...).
2. **Другий Feature Module (Замовлення — `OrdersModule`):** модуль управління кошиком та створенням замовлень, який взаємодіє з основним каталогом через Dependency Injection (перевіряє наявність товару та витягує його актуальну ціну).
3. **Shared Module (`SharedModule` або `CommonModule`):** спільний модуль, що містить утилітарний сервіс генерації slug-рядків (`SlugService`) та глобальний Custom Provider конфігурації магазину (`APP_CONFIG`).

Предметний ресурс для першого Feature Module визначається індивідуальним **варіантом за номером у журналі**:

<<<

### Таблиця варіантів основного Feature Module

| Варіант | Категорія магазину | Назва Feature Module | Назва сутності та сервісу |
|:---:|---|---|---|
| **1** | Електроніка та гаджети | `GadgetsModule` | `GadgetEntity`, `GadgetsService` |
| **2** | Книжковий онлайн-магазин | `BooksModule` | `BookEntity`, `BooksService` |
| **3** | Одяг та взуття | `ClothesModule` | `ClothingEntity`, `ClothesService` |
| **4** | Доставка їжі та ресторанів | `DishesModule` | `DishEntity`, `DishesService` |
| **5** | Онлайн-аптека | `MedicinesModule` | `MedicineEntity`, `MedicinesService` |
| **6** | Будівельні матеріали | `MaterialsModule` | `MaterialEntity`, `MaterialsService` |
| **7** | Автозапчастини | `AutoPartsModule` | `AutoPartEntity`, `AutoPartsService` |
| **8** | Квитки на події | `TicketsModule` | `TicketEntity`, `TicketsService` |
| **9** | Онлайн-курси та підписки | `CoursesModule` | `CourseEntity`, `CoursesService` |
| **10** | Зоотовари | `PetSuppliesModule` | `PetSupplyEntity`, `PetSuppliesService` |

> Якщо номер у журналі перевищує 10, варіант обчислюється за формулою: `((номер - 1) % 10) + 1`.

---

## Завдання

Практична робота складається з трьох послідовних рівнів. Кожен наступний рівень базується на попередньому та розширює функціональність розроблюваного рішення.

---

### Рівень 1. Базовий: ізоляція Feature Module та створення Shared Module

1. **Генерація структури модулів через NestJS CLI:**
   - Створити окремий Feature Module для ресурсу за варіантом:
     ```bash
     npx @nestjs/cli g mo <resource>
     ```
   - Створити спільний модуль утиліт:
     ```bash
     npx @nestjs/cli g mo shared
     ```

2. **Ізоляція основного ресурсу у Feature Module:**
   - Перенести контролер `<Resource>Controller` та сервіс `<Resource>Service` у створений `<Resource>Module`.
   - Задекларувати контролер у `controllers: [<Resource>Controller]` та сервіс у `providers: [<Resource>Service]`.
   - Видалити згадки про цей контролер та сервіс із кореневого `AppModule`. У `AppModule` повинен залишитися тільки імпорт модулів:
     `imports: [<Resource>Module, SharedModule, ...]`.

3. **Реалізація спільного сервісу в `SharedModule`:**
   - Згенерувати утилітарний сервіс `SlugService` всередині `SharedModule`:
     ```bash
     npx @nestjs/cli g s shared/slug --no-spec
     ```
   - Реалізувати метод `generateSlug(title: string): string`, який транслітерує або очищує назву, замінюючи пробіли дефісами та переводячи символи у нижній регістр (наприклад, `"Pro Laptop 16"` -> `"pro-laptop-16"`).
   - Зареєструвати `SlugService` у масиві `exports: [SlugService]` модуля `SharedModule`.

4. **Використання утилітарного сервісу в основному ресурсі:**
   - Імпортувати `SharedModule` у масив `imports` модуля `<Resource>Module`.
   - Впровадити `SlugService` через конструктор у `<Resource>Service` (`constructor injection`).
   - При створенні нового товару автоматично генерувати та зберігати поле `slug` за допомогою `SlugService`.

---

### Рівень 2: міжмодульна взаємодія та конфігураційні Custom Providers

1. **Створення другого Feature Module (`OrdersModule`):**
   - Згенерувати модуль, сервіс та контролер замовлень:
     ```bash
     npx @nestjs/cli g mo orders
     npx @nestjs/cli g s orders --no-spec
     npx @nestjs/cli g co orders --no-spec
     ```

2. **Організація взаємодії між двома Feature Modules:**
   - У `<Resource>Module` експортувати основний сервіс: `exports: [<Resource>Service]`.
   - У `OrdersModule` додати `<Resource>Module` у масив `imports`.
   - Впровадити `<Resource>Service` у конструктор `OrdersService`.
   - Реалізувати створення замовлення `createOrder(dto: CreateOrderDto)`:
     - Отримати `productId` та кількість `quantity` з тіла запиту;
     - Викликати `<Resource>Service.findOne(productId)` для перевірки наявності товару;
     - Якщо товар не знайдено — генерувати `NotFoundException`;
     - Розрахувати підсумкову вартість замовлення (`totalAmount = product.price * quantity`);
     - Зберегти замовлення в in-memory списку `OrdersService` та повернути сформований результат клієнту.

3. **Реалізація Custom Provider за стратегією `useValue`:**
   - Створити файл конфігурації `src/shared/config/app-config.provider.ts`.
   - Оголосити константу токена ін'єкції `export const STORE_CONFIG = 'STORE_CONFIG';`.
   - Оголосити об'єкт конфігурації:
     ```typescript
     export interface StoreConfig {
       storeName: string;
       defaultCurrency: string;
       taxPercent: number;
     }
     ```
   - Зареєструвати провайдер у `SharedModule` через `useValue` та експортувати токен `STORE_CONFIG`.

4. **Реалізація Custom Provider за стратегією `useFactory`:**
   - Створити динамічний провайдер для розрахунку комісії `FEE_CALCULATOR`.
   - Налаштувати фабрику `useFactory`, що приймає `STORE_CONFIG` через `inject: [STORE_CONFIG]` та повертає об'єкт з методом `calculateTax(amount: number): number`.
   - Експортувати провайдер `FEE_CALCULATOR` із `SharedModule`.
   - Впровадити `FEE_CALCULATOR` у `OrdersService` через `@Inject('FEE_CALCULATOR')` та додавати суму податку до підсумкової вартості замовлення.

---

### Рівень 3. Просунутий: Lifecycle Hooks, Scope та комплексне тестування

1. **Реалізація Lifecycle Hook `OnModuleInit`:**
   - Імплементувати інтерфейс `OnModuleInit` у `<Resource>Service`:
     - У методі `onModuleInit()` вивести системне повідомлення через `Logger`:
       `[ResourceService] Ініціалізація модуля завершена. Завантажено початкові тестові дані.`;
     - Автоматично додати 2 початкові сутності до in-memory списку, згенерувавши для них `slug`.
   - Імплементувати `OnModuleInit` у `OrdersService` із виведенням повідомлення про готовність до прийому замовлень.

2. **Дослідження областей видимості провайдерів (`Scope`):**
   - Додати у `SharedModule` експериментальний провайдер лічильника запитів `RequestIdService` зі скоупом `Scope.REQUEST` або `Scope.TRANSIENT`.
   - Впровадити його в контролер та сервіс, зафіксувати поведінку створення нових екземплярів при кожному HTTP-запиті.

3. **Наскрізне тестування взаємодії модулів (`requests.http`):**
   - Створити файл `requests.http` для комплексної перевірки всієї модульної екосистеми:
     - `POST /<resource>` — створити новий товар та переконатися у генерації поля `slug`;
     - `GET /<resource>` — отримати список усіх товарів (включаючи додані через `OnModuleInit`);
     - `POST /orders` — створити замовлення з дійсним `productId`, перевірити коректність розрахунку вартості та податку;
     - `POST /orders` з неіснуючим `productId` — перевірити повернення `404 Not Found`;
     - `GET /orders` — отримати список оформлених замовлень.
   - Зафіксувати результати у файлі `README.md`.

---

## Приклад очікуваного виведення програми

```text
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [NestFactory] Starting Nest application...
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [InstanceLoader] AppModule dependencies initialized +9ms
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [InstanceLoader] SharedModule dependencies initialized +1ms
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [InstanceLoader] GadgetsModule dependencies initialized +2ms
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [InstanceLoader] OrdersModule dependencies initialized +1ms
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [GadgetsService] Ініціалізація модуля завершена. Завантажено початкові тестові дані.
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [OrdersService] Сервіс замовлень успішно підключено до білінгу та каталогу.
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [RoutesResolver] GadgetsController {/gadgets}: +3ms
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [RoutesResolver] OrdersController {/orders}: +2ms
[Nest] 18450  - 09/09/2026, 22:00:00     LOG [NestApplication] Nest application successfully started on port 3000 +2ms

=== ТЕСТУВАННЯ ВЗАЄМОДІЇ МОДУЛІВ ===

> POST /orders HTTP/1.1
> Host: localhost:3000
> Content-Type: application/json
{
  "productId": "gadget-1",
  "quantity": 2,
  "customerEmail": "student@college.edu"
}

< HTTP/1.1 201 Created
< Content-Type: application/json; charset=utf-8
{
  "orderId": "ord-1725912345",
  "productTitle": "Ноутбук Pro 16",
  "productSlug": "pro-laptop-16",
  "unitPrice": 45000,
  "quantity": 2,
  "subtotal": 90000,
  "taxAmount": 18000,
  "total": 108000,
  "currency": "UAH",
  "status": "confirmed",
  "createdAt": "2026-09-09T22:05:00.000Z"
}
```

---

## Контрольні питання

1. Що таке функціональний модуль (`Feature Module`) та спільний модуль (`Shared Module`) у NestJS? Які задачі вирішує кожен із них?
2. Як працює інкапсуляція провайдерів у NestJS? Що станеться, якщо спробувати використати сервіс іншого модуля без додавання його до масиву `exports`?
3. У чому полягає різниця між стандартним провайдером (`useClass`), константним провайдером (`useValue`) та фабричним провайдером (`useFactory`)?
4. Для чого призначений декоратор `@Inject()`? У яких випадках ін'єкція залежності не може відбутися автоматично лише за типом у конструкторі?
5. Як працює масив `inject` у конфігурації провайдера `useFactory`?
6. Що таке життєвий цикл компонента NestJS? Коли саме спрацьовує хук `OnModuleInit` і які завдання у ньому рекомендовано виконувати?
7. Чим відрізняється поведінка провайдера з областю видимості за замовчуванням (`Scope.DEFAULT`) від `Scope.REQUEST` та `Scope.TRANSIENT`?
8. Що таке циклічна залежність (`circular dependency`) між модулями та за допомогою якої функції (`forwardRef()`) вона вирішується у NestJS?

---

## Критерії оцінювання

Оцінювання здійснюється за шкалою повноти реалізації рівнів практичної роботи:

- **«Задовільно» (Рівень 1):** реалізовано базовий прототип, створено структуру проєкту, програма успішно компілюється та виконує базові сценарії.
- **«Добре» (Рівень 2):** виконано базовий рівень та реалізовано ключову функціональність заняття, забезпечено надійність і безпеку виконання коду.
- **«Відмінно» (Рівень 3):** повністю завершено всі три рівні завдання з дотриманням кращих інженерних практик, чистоти архітектури та оптимізації.
- **Усний захист:** обов'язкове пояснення логіки коду та впевнені відповіді на контрольні питання викладача.

## Вимоги до звітності

1. Опублікувати вихідний код у Git-репозиторії.
2. Оформити файл `README.md` з описом проєкту, інструкцією запуску та обов'язковими скриншотами роботи програми (включаючи демонстрацію відсутності помилок).
3. Продемонструвати роботу програми викладачеві та захистити результати.
