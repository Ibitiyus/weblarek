# Проектная работа "Веб-ларек"

Стек: HTML, SCSS, TS, Vite

Структура проекта:
- src/ — исходные файлы проекта
- src/components/ — компоненты на TypeScript
- src/components/base/ — папка с базовым кодом

Важные файлы:
- index.html — HTML-файл главной страницы
- src/types/index.ts — файл с типами
- src/main.ts — точка входа приложения
- src/scss/styles.scss — корневой файл стилей
- src/utils/constants.ts — файл с константами
- src/utils/utils.ts — файл с утилитами

## Установка и запуск
Для установки и запуска проекта необходимо выполнить команды

```
cp -n .env.example .env
npm ci
npm run dev
```

или

```
yarn
yarn dev
```
## Сборка

```
npm run build
```

или

```
yarn build
```
# Интернет-магазин «Web-Larёk»
«Web-Larёk» — это интернет-магазин с товарами для веб-разработчиков, где пользователи могут просматривать товары, добавлять их в корзину и оформлять заказы. Сайт предоставляет удобный интерфейс с модальными окнами для просмотра деталей товаров, управления корзиной и выбора способа оплаты, обеспечивая полный цикл покупки с отправкой заказов на сервер.

## Архитектура приложения

Код приложения разделен на слои согласно парадигме MVP (Model-View-Presenter), которая обеспечивает четкое разделение ответственности между классами слоев Model и View. Каждый слой несет свой смысл и ответственность:

Model - слой данных, отвечает за хранение и изменение данных.  
View - слой представления, отвечает за отображение данных на странице.  
Presenter - презентер содержит основную логику приложения и  отвечает за связь представления и данных.

Презентер в `src/main.ts` подписывается на события моделей и представлений через общий `EventEmitter`. Он вызывает методы моделей, передаёт заказ в `ShopApi` и обновляет представления. Представление создаётся из шаблонов в index.html. При сбое загрузки приложение показывает учебный каталог и предлагает повторить запрос.

### Базовый код

#### Класс Component
Является базовым классом для всех компонентов интерфейса.
Класс является дженериком и принимает в переменной `T` тип данных, которые могут быть переданы в метод `render` для отображения.

Конструктор:  
`constructor(container: HTMLElement)` - принимает ссылку на DOM элемент за отображение, которого он отвечает.

Поля класса:  
`container: HTMLElement` - поле для хранения корневого DOM элемента компонента.

Методы класса:  
- `render(data?: Partial<T>): HTMLElement` передаёт поля данных сеттерам и возвращает корневой элемент. Без аргументов возвращает тот же элемент.
- `setImage(element: HTMLImageElement, src: string, alt?: string): void` - утилитарный метод для модификации DOM-элементов `<img>`


#### Класс Api
Содержит в себе базовую логику отправки запросов.

Конструктор:  
`constructor(baseUrl: string, options: RequestInit = {})` - В конструктор передается базовый адрес сервера и опциональный объект с заголовками запросов.

Поля класса:  
`baseUrl: string` - базовый адрес сервера  
`options: RequestInit` - объект с заголовками, которые будут использованы для запросов.

Методы:  
`get<T extends object>(uri: string): Promise<T>` - выполняет GET запрос на переданный в параметрах ендпоинт и возвращает промис с объектом, которым ответил сервер
`post<T extends object>(uri: string, data: object, method: ApiPostMethods = 'POST'): Promise<T>` - принимает объект с данными, которые будут переданы в JSON в теле запроса, и отправляет эти данные на ендпоинт переданный как параметр при вызове метода. По умолчанию выполняется `POST` запрос, но метод запроса может быть переопределен заданием третьего параметра при вызове.
`handleResponse<T>(response: Response): Promise<T>` - защищенный метод проверяющий ответ сервера на корректность и возвращающий объект с данными полученный от сервера или отклоненный промис, в случае некорректных данных.

#### Класс EventEmitter
Брокер событий реализует паттерн "Наблюдатель", позволяющий отправлять события и подписываться на события, происходящие в системе. Входит в стартовый набор и доступен компонентам для обмена событиями.

Конструктор класса не принимает параметров.

Поля класса:  
`_events: Map<string | RegExp, Set<Function>>` -  хранит коллекцию подписок на события. Ключи коллекции - названия событий или регулярное выражение, значения - коллекция функций обработчиков, которые будут вызваны при срабатывании события.

Методы класса:  
`on<T extends object>(event: EventName, callback: (data: T) => void): void` - подписка на событие, принимает название события и функцию обработчик.  
`emit<T extends object>(event: string, data?: T): void` - инициализация события. При вызове события в метод передается название события и объект с данными, который будет использован как аргумент для вызова обработчика.  
`trigger<T extends object>(event: string, context?: Partial<T>): (data: T) => void` - возвращает функцию, при вызове которой инициализируется требуемое в параметрах событие с передачей в него данных из второго параметра.


Дополнительные методы EventEmitter:

- `off(eventName: EventName, callback: Subscriber): void` снимает конкретную подписку.
- `onAll(callback: (event: EmitterEvent) => void): void` подписывает обработчик на все события с их именами и данными.
- `offAll(): void` удаляет все подписки.

## Данные

Скопируйте `.env.example` в `.env` перед запуском. Vite читает адрес сервера из `VITE_API_ORIGIN`. Если сервер недоступен, приложение показывает учебный каталог с кнопкой повторной загрузки.

```ts
export type TPayment = 'card' | 'cash';

export interface IProduct {
    id: string;
    description: string;
    image: string;
    title: string;
    category: string;
    price: number | null;
}

export interface IBuyer {
    payment: TPayment | '';
    email: string;
    phone: string;
    address: string;
}

export type BuyerErrors = Partial<Record<keyof IBuyer, string>>;
export type ProductList = { total: number; items: IProduct[] };
export type Order = IBuyer & { payment: TPayment; items: IProduct['id'][]; total: number };
export type OrderResult = { id: string; total: number };
```

IProduct описывает карточку товара. Цена null означает, что покупка недоступна. IBuyer хранит данные оформления. Пустая строка payment соответствует исходному состоянию формы. BuyerErrors связывает поле с текстом ошибки. ProductList содержит размер каталога и товары. Order передаёт серверу способ оплаты, контакты, адрес, идентификаторы товаров и сумму. OrderResult подтверждает номер заказа и сумму.

## Модели данных

Конструктор каждой модели имеет сигнатуру `constructor(events?: IEvents)` и сохраняет брокер в поле `events?: IEvents`. Экземпляры приложения используют общий брокер.

### Catalog

Хранит каталог в поле `items: IProduct[]` и идентификатор товара для просмотра в `selectedId: string | null`. Исходные значения — пустой массив и null.

- `setItems(items: IProduct[]): void` заменяет каталог.
- `getItems(): IProduct[]` возвращает копию массива.
- `findById(id: string): IProduct | undefined` ищет товар по идентификатору.
- `select(product: IProduct | null): void` задаёт или снимает выбор.
- `getSelected(): IProduct | null` возвращает выбранный товар.

### Basket

Поле `items: IProduct[]` хранит выбранные для покупки товары. Изначально корзина пуста.

- `getItems(): IProduct[]` возвращает копию списка покупок.
- `add(product: IProduct): void` добавляет доступный товар один раз по id.
- `remove(product: IProduct): void` удаляет позицию по id.
- `clear(): void` очищает корзину.
- `getTotal(): number` возвращает общую стоимость.
- `getCount(): number` возвращает количество позиций.
- `has(id: string): boolean` проверяет наличие позиции.

### Buyer

Поле `data: IBuyer` хранит способ оплаты, адрес и контакты. Изначально все поля пусты.

- `update(fields: Partial<IBuyer>): void` обновляет только переданные поля.
- `getData(): IBuyer` возвращает копию данных.
- `clear(): void` сбрасывает все поля.
- `validate(): BuyerErrors` возвращает сообщения для незаполненных полей. Строки из пробелов считаются пустыми.

## Слой коммуникации

`new ShopApi(api: IApi)` сохраняет HTTP-клиент в поле `api: IApi`. Клиент отвечает за транспорт, ShopApi определяет пути и типы запросов магазина.

- `getProducts(): Promise<ProductList>` получает каталог через GET /product/.
- `submitOrder(order: Order): Promise<OrderResult>` отправляет заказ через POST /order/ и возвращает подтверждение.

## Слой представления

Компоненты наследуют `Component`. Конструктор находит элементы своего блока и один раз устанавливает обработчики. `render(data)` применяет переданные свойства и возвращает корневой элемент. `render()` возвращает тот же элемент. Данные для отображения готовит презентер.

### Контейнеры и модальное окно

Все классы View хранят корневой элемент `container: HTMLElement` в базовом `Component`. Ниже указаны их собственные поля и параметры. Сеттеры принимают данные рендера и обновляют соответствующую разметку.

| Класс и назначение | Конструктор | Поля | Программный интерфейс |
| --- | --- | --- | --- |
| `PageView` управляет доступностью основного блока и фокусом. | `(container: HTMLElement)` | `opener: HTMLElement \| null` | `locked: boolean` устанавливает `inert`. `rememberFocus(): void` запоминает активный элемент страницы. `restoreFocus(fallback: () => void): void` возвращает фокус или вызывает резервный обработчик. |
| `HeaderView` отображает шапку и счётчик. | `(container: HTMLElement, events: IEvents)` | `counter: HTMLElement`, `basketButton: HTMLButtonElement` | `count: number` выводит число товаров. `focusBasket(): void` возвращает фокус на кнопку корзины. |
| `GalleryView` выводит каталог. | `(container: HTMLElement, events: IEvents)` | `retryButton: HTMLButtonElement` | `cards: HTMLElement[]` заменяет карточки. `fallback: boolean` управляет кнопкой повторной загрузки. |
| `BasketView` выводит состав и сумму корзины. | `(container: HTMLElement, events: IEvents)` | `list: HTMLElement`, `emptyMessage: HTMLLIElement`, `totalElement: HTMLElement`, `checkout: HTMLButtonElement` | `rows: HTMLElement[]` заменяет список или показывает «Корзина пуста». `total: number` выводит сумму. `canCheckout: boolean` управляет кнопкой оформления. |
| `SuccessView` выводит подтверждение заказа. | `(container: HTMLElement, events: IEvents)` | `description: HTMLElement`, `closeButton: HTMLButtonElement` | `total: number` выводит списанную сумму из ответа сервера. |
| `ModalView` показывает произвольное содержимое в модальном окне. | `(container: HTMLElement, events: IEvents)` | `contentElement: HTMLElement`, `closeButton: HTMLButtonElement` | `content: HTMLElement \| null` заменяет содержимое, переключает `modal_active` и при открытии переводит фокус на крестик. Класс не имеет наследников. |

### Карточки

| Класс и назначение | Конструктор | Поля | Программный интерфейс |
| --- | --- | --- | --- |
| `CardView<T extends CardData>` содержит общую разметку названия и цены. | `protected (container: HTMLElement)` | `titleElement: HTMLElement`, `priceElement: HTMLElement` | `title: string` выводит название. `price: number \| null` выводит цену или «Бесценно». |
| `ProductCardView<T extends ProductCardData>` расширяет `CardView` для карточек с изображениями. | `protected (container: HTMLElement)` | `categoryElement: HTMLElement`, `imageElement: HTMLImageElement` | `category: string` выводит название категории и применяет класс из `categoryMap`. `image: string` устанавливает URL изображения. |
| `CatalogCardView` отображает `#card-catalog` и уведомляет о выборе товара. | `(container: HTMLElement, onSelect: () => void)` | Поля унаследованы от `ProductCardView`. | `render(data?: Partial<ProductCardData>): HTMLElement` применяет данные каталога. |
| `PreviewCardView` отображает `#card-preview` с деталями товара. | `(container: HTMLElement, events: IEvents)` | `descriptionElement: HTMLElement`, `button: HTMLButtonElement` | `description: string` выводит описание. `action: PreviewAction` задаёт событие кнопки или отключает её. `buttonText: string` задаёт подпись. |
| `BasketCardView` отображает позицию `#card-basket`. | `(container: HTMLElement, onRemove: () => void)` | `indexElement: HTMLElement`, `removeButton: HTMLButtonElement` | `index: number` отображает порядковый номер позиции. Название и цена берутся из `CardView`. |

### Формы

| Класс и назначение | Конструктор | Поля | Программный интерфейс |
| --- | --- | --- | --- |
| `FormView<T extends FormState>` обрабатывает отправку и общие состояния форм. | `protected (container: HTMLFormElement, onSubmit: () => void)` | `submitButton: HTMLButtonElement`, `errors: HTMLElement`, `inputs: HTMLInputElement[]` | `error: string` выводит сообщение. `valid: boolean` управляет доступностью кнопки отправки. `busy: boolean` блокирует ввод и отмечает форму занятой. |
| `OrderFormView` отображает адрес и способ оплаты в `#order`. | `(container: HTMLFormElement, events: IEvents)` | `addressInput: HTMLInputElement`, `paymentButtons: Record<TPayment, HTMLButtonElement>` | `address: string` заполняет адрес. `payment: IBuyer['payment']` применяет класс `button_alt-active` к выбранной кнопке. |
| `ContactsFormView` отображает контакты в `#contacts`. | `(container: HTMLFormElement, events: IEvents)` | `emailInput: HTMLInputElement`, `phoneInput: HTMLInputElement` | `email: string` и `phone: string` заполняют поля формы. |

Типы рендера хранятся в `src/types/index.ts`. `CardData`, `ProductCardData`, `PreviewData` и `BasketCardData` описывают данные карточек. `OrderFormData` и `ContactsFormData` добавляют поля покупателя к общему `FormState`. `PageData`, `HeaderData`, `GalleryData`, `BasketViewData`, `SuccessData` и `ModalData` задают свойства соответствующих контейнеров. `ProductEvent` передаёт идентификатор товара. `ModalScreen` обозначает содержимое открытого окна.

## События

| Событие | Источник и назначение |
| --- | --- |
| `catalog:changed` | `Catalog` заменил список. Презентер собирает карточки и обновляет галерею. |
| `catalog:selection-changed` | `Catalog` изменил выбранный товар. Презентер показывает карточку или закрывает просмотр при снятии выбора. |
| `basket:changed` | `Basket` изменил состав. Презентер обновляет счётчик и открытую корзину. |
| `buyer:changed` | `Buyer` обновил или очистил данные. Презентер обновляет значения, ошибки и доступность кнопок форм. |
| `catalog:retry` | Кнопка повторной загрузки. Презентер запрашивает каталог. |
| `product:select` | Клик по карточке каталога. Передаёт `{ id }` выбранного товара. |
| `product:buy` | «Купить» в открытой карточке. Презентер добавляет выбранный товар и закрывает просмотр. |
| `product:remove` | «Удалить из корзины» в открытой карточке. Презентер удаляет выбранный товар и закрывает просмотр. |
| `basket:open` | Кнопка в шапке. Презентер открывает корзину. |
| `basket:remove` | Кнопка удаления в корзине. Передаёт `{ id }` товара. |
| `checkout:open` | «Оформить». Презентер открывает форму адреса и оплаты. |
| `buyer:input` | Ввод в форму или выбор оплаты. Передаёт изменённые поля как `Partial<IBuyer>`. |
| `checkout:next` | «Далее». После проверки первого шага презентер открывает форму контактов. |
| `checkout:submit` | «Оплатить». После проверки данных презентер отправляет заказ. |
| `modal:close` | Фон, крестик, Escape или кнопка подтверждения. Презентер закрывает окно и восстанавливает фокус. |

## Презентер

Один презентер в `src/main.ts` создаёт модели и представления, связывает их через общий брокер и запускает загрузку каталога. При недоступном API он сохраняет учебные товары в модели, чтобы сработало то же обновление галереи.

Обработчики пользовательских событий открывают нужное окно или вызывают методы моделей. После изменения данных представления получают новые значения из обработчиков событий моделей. Презентер собирает заказ из данных покупателя, идентификаторов товаров и суммы корзины. Пока запрос выполняется, повторная отправка блокируется. При успехе презентер очищает модели и открывает подтверждение. При ошибке данные сохраняются для повтора.
