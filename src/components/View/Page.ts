import type { BasketViewData, GalleryData, HeaderData, PageData, SuccessData } from '../../types';
import { ensureElement } from '../../utils/utils';
import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { formatPrice } from './Cards';

export class PageView extends Component<PageData> {
    private opener: HTMLElement | null = null;

    constructor(container: HTMLElement) {
        super(container);
    }

    set locked(value: boolean) {
        this.container.inert = value;
    }

    rememberFocus(): void {
        const element = document.activeElement;
        this.opener = element instanceof HTMLElement && this.container.contains(element) ? element : null;
    }

    restoreFocus(fallback: () => void): void {
        if (this.opener?.isConnected) this.opener.focus();
        else fallback();
        this.opener = null;
    }
}

export class HeaderView extends Component<HeaderData> {
    private readonly counter: HTMLElement;
    private readonly basketButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.counter = ensureElement('.header__basket-counter', container);
        this.basketButton = ensureElement<HTMLButtonElement>('.header__basket', container);
        this.basketButton.addEventListener('click', () => events.emit('basket:open'));
    }

    focusBasket(): void {
        this.basketButton.focus();
    }

    set count(value: number) {
        this.counter.textContent = String(value);
    }
}

export class GalleryView extends Component<GalleryData> {
    private readonly retryButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.retryButton = document.createElement('button');
        this.retryButton.type = 'button';
        this.retryButton.className = 'button';
        this.retryButton.textContent = 'Показан учебный каталог. Повторить загрузку';
        this.retryButton.addEventListener('click', () => events.emit('catalog:retry'));
    }

    set cards(value: HTMLElement[]) {
        this.container.replaceChildren(...value);
    }

    set fallback(value: boolean) {
        if (value) this.container.prepend(this.retryButton);
        else this.retryButton.remove();
    }
}

export class BasketView extends Component<BasketViewData> {
    private readonly list: HTMLElement;
    private readonly emptyMessage: HTMLLIElement;
    private readonly totalElement: HTMLElement;
    private readonly checkout: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.list = ensureElement('.basket__list', container);
        this.emptyMessage = document.createElement('li');
        this.emptyMessage.className = 'basket__empty';
        this.emptyMessage.textContent = 'Корзина пуста';
        this.totalElement = ensureElement('.basket__price', container);
        this.checkout = ensureElement<HTMLButtonElement>('.basket__button', container);
        this.checkout.addEventListener('click', () => events.emit('checkout:open'));
    }

    set rows(value: HTMLElement[]) {
        this.list.replaceChildren(...(value.length ? value : [this.emptyMessage]));
    }

    set total(value: number) {
        this.totalElement.textContent = formatPrice(value);
    }

    set canCheckout(value: boolean) {
        this.checkout.disabled = !value;
    }
}

export class SuccessView extends Component<SuccessData> {
    private readonly description: HTMLElement;
    private readonly closeButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.description = ensureElement('.order-success__description', container);
        this.closeButton = ensureElement<HTMLButtonElement>('.order-success__close', container);
        this.closeButton.addEventListener('click', () => events.emit('modal:close'));
    }

    set total(value: number) {
        this.description.textContent = 'Списано ' + formatPrice(value);
    }
}
