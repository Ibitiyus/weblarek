import './scss/styles.scss';

import { Catalog } from './components/Models/Catalog';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { Api } from './components/base/Api';
import { ShopApi } from './components/api/ShopApi';
import { apiProducts } from './utils/data';
import { API_URL, CDN_URL, categoryMap } from './utils/constants';

import { cloneTemplate, ensureElement as element } from './utils/utils';
import type { IProduct, IBuyer, TPayment } from './types';

const catalog = new Catalog();
const basket = new Basket();
const buyer = new Buyer();
const api = new Api(API_URL);
const shop = new ShopApi(api);

catalog.setItems(apiProducts.items);
const [first, second] = catalog.getItems();
console.log('Учебный каталог', catalog.getItems());
console.log('Поиск по идентификатору', catalog.findById(first.id));
catalog.select(first);
console.log('Товар для просмотра', catalog.getSelected());
catalog.select(null);

basket.add(first);
basket.add(first);
basket.add(second);
console.log('Товары после повторного добавления', basket.getItems());
console.log('Количество и сумма', basket.getCount(), basket.getTotal());
basket.remove(first);
console.log('Удалённый товар ещё в корзине?', basket.has(first.id));
basket.clear();
console.log('После очистки корзины', basket.getItems());

buyer.update({ payment: 'card', address: 'Учебная улица, 1' });
console.log('Ошибки до ввода контактов', buyer.validate());
buyer.update({ email: 'buyer@example.org', phone: '+70000000000' });
console.log('Заполненные данные и ошибки', buyer.getData(), buyer.validate());
buyer.clear();
console.log('После очистки покупателя', buyer.getData(), buyer.validate());

const gallery = element('.gallery');
const modal = element('#modal-container');
const content = element('.modal__content', modal);
const counter = element('.header__basket-counter');
let sending = false;
let opener: HTMLElement | null = null;

function updateBasketCounter() {
    counter.textContent = String(basket.getCount());
}

function openModal(view: HTMLElement) {
    opener = document.activeElement as HTMLElement;
    content.replaceChildren(view);
    modal.classList.add('modal_active');
    element('.page__wrapper').inert = true;
    element('.modal__close', modal).focus();
}

function closeModal() {
    modal.classList.remove('modal_active');
    element('.page__wrapper').inert = false;
    catalog.select(null);
    opener?.focus();
}

element('.modal__close', modal).onclick = closeModal;
modal.onclick = event => {
    if (event.target === modal) closeModal();
};
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal.classList.contains('modal_active')) closeModal();
});

function formatPrice(value: number | null) {
    return value === null ? 'Бесценно' : value + ' синапсов';
}

function createCard(template: string, product: IProduct) {
    const view = cloneTemplate(template);
    element('.card__title', view).textContent = product.title;
    element('.card__price', view).textContent = formatPrice(product.price);
    return view;
}

function createProductCard(template: string, product: IProduct) {
    const view = createCard(template, product);
    const category = element('.card__category', view);
    category.textContent = product.category;
    category.className = 'card__category ' + (categoryMap[product.category as keyof typeof categoryMap] ?? categoryMap.другое);
    const image = element<HTMLImageElement>('.card__image', view);
    const placeholder = image.src;
    image.onerror = () => {
        image.onerror = null;
        image.src = placeholder;
    };
    image.src = CDN_URL + '/' + product.image.replace(/^\/+/, '');
    return view;
}

function showProduct(product: IProduct) {
    catalog.select(product);
    const view = createProductCard('#card-preview', product);
    element('.card__text', view).textContent = product.description;
    const button = element<HTMLButtonElement>('.card__button', view);
    button.disabled = product.price === null || sending;
    button.textContent = product.price === null ? 'Недоступно' : basket.has(product.id) ? 'Удалить из корзины' : 'Купить';
    button.onclick = () => {
        if (basket.has(product.id)) basket.remove(product);
        else basket.add(product);
        updateBasketCounter();
        closeModal();
    };
    openModal(view);
}

function showBasket() {
    const view = cloneTemplate('#basket');
    const list = element('.basket__list', view);
    list.replaceChildren(...basket.getItems().map((product, index) => {
        const row = createCard('#card-basket', product);
        element('.basket__item-index', row).textContent = String(index + 1);
        const remove = element<HTMLButtonElement>('.basket__item-delete', row);
        remove.disabled = sending;
        remove.onclick = () => {
            basket.remove(product);
            updateBasketCounter();
            showBasket();
        };
        return row;
    }));
    if (!basket.getCount()) {
        const empty = document.createElement('li');
        empty.textContent = 'Корзина пуста';
        list.append(empty);
    }
    element('.basket__price', view).textContent = formatPrice(basket.getTotal());
    const checkout = element<HTMLButtonElement>('.basket__button', view);
    checkout.disabled = !basket.getCount() || sending;
    checkout.onclick = () => showForm('order');
    openModal(view);
}
element('.header__basket').onclick = showBasket;

function showForm(step: 'order' | 'contacts') {
    const form = cloneTemplate<HTMLFormElement>('#' + step);
    const submit = element<HTMLButtonElement>('[type=submit]', form);
    const feedback = element('.form__errors', form);
    feedback.setAttribute('aria-live', 'polite');
    const fields: (keyof IBuyer)[] = step === 'order' ? ['payment', 'address'] : ['email', 'phone'];
    function refresh() {
        const errors = buyer.validate();
        const messages = fields.map(field => errors[field]).filter(Boolean);
        feedback.textContent = messages.join('. ');
        submit.disabled = sending || messages.length > 0;
    }
    for (const input of form.querySelectorAll('input')) {
        input.value = buyer.getData()[input.name as keyof IBuyer];
        input.oninput = () => {
            buyer.update({ [input.name]: input.value });
            refresh();
        };
    }
    const choices = form.querySelectorAll<HTMLButtonElement>('.button_alt');
    function displayPayment() {
        for (const choice of choices) {
            const active = buyer.getData().payment === choice.name;
            choice.classList.toggle('button_alt-active', active);
            choice.setAttribute('aria-pressed', String(active));
        }
    }
    for (const choice of choices) {
        choice.onclick = () => {
            buyer.update({ payment: choice.name as TPayment });
            displayPayment();
            refresh();
        };
    }
    displayPayment();
    refresh();
    form.onsubmit = async event => {
        event.preventDefault();
        if (submit.disabled || sending) return;
        if (step === 'order') return showForm('contacts');
        const data = buyer.getData();
        if (!data.payment || Object.keys(buyer.validate()).length || !basket.getCount()) return;
        sending = true;
        submit.disabled = true;
        form.querySelectorAll('input').forEach(input => input.disabled = true);
        try {
            const receipt = await shop.submitOrder({
                ...data, payment: data.payment, total: basket.getTotal(),
                items: basket.getItems().map(product => product.id)
            });
            basket.clear();
            buyer.clear();
            updateBasketCounter();
            const success = cloneTemplate('#success');
            element('.order-success__description', success).textContent = 'Списано ' + formatPrice(receipt.total);
            element('.order-success__close', success).onclick = closeModal;
            openModal(success);
        } catch {
            openModal(form);
            feedback.textContent = 'Не удалось отправить заказ. Попробуйте ещё раз.';
            submit.disabled = false;
            form.querySelectorAll('input').forEach(input => input.disabled = false);
            form.querySelectorAll('button').forEach(button => button.disabled = false);
        } finally {
            sending = false;
        }
    };
    openModal(form);
}

function renderCatalog() {
    gallery.replaceChildren(...catalog.getItems().map(product => {
        const view = createProductCard('#card-catalog', product);
        view.onclick = () => showProduct(product);
        return view;
    }));
}

async function loadCatalog() {
    try {
        const { items } = await shop.getProducts();
        catalog.setItems(items);
        console.log('Каталог с сервера', catalog.getItems());
        renderCatalog();
    } catch {
        renderCatalog();
        const retry = document.createElement('button');
        retry.className = 'button';
        retry.textContent = 'Показан учебный каталог. Повторить загрузку';
        retry.onclick = () => {
            retry.disabled = true;
            void loadCatalog();
        };
        gallery.prepend(retry);
    }
}
void loadCatalog();