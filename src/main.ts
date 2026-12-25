import './scss/styles.scss';

import { ShopApi } from './components/api/ShopApi';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { Catalog } from './components/Models/Catalog';
import { BasketCardView, CatalogCardView, PreviewCardView } from './components/View/Cards';
import { ContactsFormView, OrderFormView } from './components/View/Forms';
import { ModalView } from './components/View/Modal';
import { BasketView, GalleryView, HeaderView, PageView, SuccessView } from './components/View/Page';
import type { IBuyer, IProduct, ModalScreen, OrderResult, ProductEvent } from './types';
import { API_URL, CDN_URL } from './utils/constants';
import { apiProducts } from './utils/data';
import { cloneTemplate, ensureElement } from './utils/utils';

const events = new EventEmitter();
const catalog = new Catalog(events);
const basket = new Basket(events);
const buyer = new Buyer(events);
const shop = new ShopApi(new Api(API_URL));

const header = new HeaderView(ensureElement('.header'), events);
const gallery = new GalleryView(ensureElement('.gallery'), events);
const page = new PageView(ensureElement('.page__wrapper'));
const modal = new ModalView(ensureElement('#modal-container'), events);
const catalogCardTemplate = ensureElement<HTMLTemplateElement>('#card-catalog');
const basketCardTemplate = ensureElement<HTMLTemplateElement>('#card-basket');
const preview = new PreviewCardView(cloneTemplate('#card-preview'), events);
const basketView = new BasketView(cloneTemplate('#basket'), events);
const orderForm = new OrderFormView(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsFormView(cloneTemplate<HTMLFormElement>('#contacts'), events);
const success = new SuccessView(cloneTemplate('#success'), events);

let screen: ModalScreen | null = null;
let sending = false;
let orderError = '';
let loadingCatalog = false;
let fallbackCatalog = false;

function openModal(next: ModalScreen, content: HTMLElement) {
    if (!screen) page.rememberFocus();
    page.render({ locked: true });
    screen = next;
    modal.render({ content });
}

function closeModal() {
    if (!screen) return;
    screen = null;
    modal.render({ content: null });
    catalog.select(null);
    page.render({ locked: false });
    page.restoreFocus(() => header.focusBasket());
}

function productCardData(product: IProduct) {
    return {
        title: product.title,
        price: product.price,
        category: product.category,
        image: `${CDN_URL}/${product.image.replace(/^\/+/, '')}`,
    };
}

function renderBasket() {
    const rows = basket.getItems().map((product, index) => {
        const card = new BasketCardView(
            cloneTemplate(basketCardTemplate), events.trigger('basket:remove', { id: product.id }),
        );
        return card.render({ title: product.title, price: product.price, index: index + 1 });
    });
    return basketView.render({ rows, total: basket.getTotal(), canCheckout: rows.length > 0 });
}

function renderCheckoutForms() {
    const { payment, address, email, phone } = buyer.getData();
    const errors = buyer.validate();
    const orderErrors = [errors.payment, errors.address].filter(Boolean).join('. ');
    const contactsErrors = [errors.email, errors.phone].filter(Boolean).join('. ');
    orderForm.render({ payment, address, error: orderErrors, valid: !orderErrors });
    contactsForm.render({
        email,
        phone,
        error: contactsErrors || orderError,
        valid: !contactsErrors && !sending,
        busy: sending,
    });
}

async function loadCatalog() {
    if (loadingCatalog) return;
    loadingCatalog = true;
    try {
        const response = await shop.getProducts().catch(() => null);
        fallbackCatalog = response === null;
        catalog.setItems((response ?? apiProducts).items);
    } finally {
        loadingCatalog = false;
    }
}

function finishProductAction(action: (product: IProduct) => void) {
    const product = catalog.getSelected();
    if (screen !== 'product' || !product || product.price === null || sending) return;
    action(product);
    catalog.select(null);
}

events.on('catalog:retry', loadCatalog);
events.on('catalog:changed', () => {
    const cards = catalog.getItems().map(product => {
        const card = new CatalogCardView(
            cloneTemplate(catalogCardTemplate), events.trigger('product:select', { id: product.id }),
        );
        return card.render(productCardData(product));
    });
    gallery.render({ cards, fallback: fallbackCatalog });
});

events.on<ProductEvent>('product:select', ({ id }) => {
    if (sending) return;
    const product = catalog.findById(id);
    if (product) catalog.select(product);
});

events.on('catalog:selection-changed', () => {
    const product = catalog.getSelected();
    if (!product) {
        if (screen === 'product') closeModal();
        return;
    }
    const inBasket = basket.has(product.id);
    openModal('product', preview.render({
        ...productCardData(product),
        description: product.description,
        action: product.price === null ? '' : inBasket ? 'product:remove' : 'product:buy',
        buttonText: product.price === null ? 'Недоступно' : inBasket ? 'Удалить из корзины' : 'Купить',
    }));
});

events.on('product:buy', () => finishProductAction(product => basket.add(product)));
events.on('product:remove', () => finishProductAction(product => basket.remove(product)));
events.on('modal:close', closeModal);

events.on('basket:open', () => {
    if (!sending) openModal('basket', renderBasket());
});

events.on<ProductEvent>('basket:remove', ({ id }) => {
    if (screen !== 'basket' || sending) return;
    const product = basket.getItems().find(item => item.id === id);
    if (product) basket.remove(product);
});

events.on('basket:changed', () => {
    header.render({ count: basket.getCount() });
    if (screen === 'basket') renderBasket();
});

events.on('checkout:open', () => {
    if (screen !== 'basket' || !basket.getCount() || sending) return;
    orderError = '';
    renderCheckoutForms();
    openModal('order', orderForm.render());
});

events.on<Partial<IBuyer>>('buyer:input', fields => {
    if (sending || (screen !== 'order' && screen !== 'contacts')) return;
    orderError = '';
    buyer.update(fields);
});
events.on('buyer:changed', renderCheckoutForms);

events.on('checkout:next', () => {
    const { payment, address } = buyer.validate();
    if (screen === 'order' && !payment && !address) {
        openModal('contacts', contactsForm.render());
    }
});

events.on('checkout:submit', async () => {
    const data = buyer.getData();
    if (screen !== 'contacts' || sending || !data.payment ||
        Object.keys(buyer.validate()).length || !basket.getCount()) return;

    sending = true;
    orderError = '';
    renderCheckoutForms();
    let receipt: OrderResult;
    try {
        receipt = await shop.submitOrder({
            ...data,
            payment: data.payment,
            total: basket.getTotal(),
            items: basket.getItems().map(product => product.id),
        });
    } catch {
        sending = false;
        orderError = 'Не удалось отправить заказ. Попробуйте ещё раз.';
        renderCheckoutForms();
        return;
    }
    sending = false;
    basket.clear();
    buyer.clear();
    openModal('success', success.render({ total: receipt.total }));
});

void loadCatalog();
