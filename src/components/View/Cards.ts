import type { BasketCardData, CardData, PreviewAction, PreviewData, ProductCardData } from '../../types';
import { categoryMap } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';
import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';

export function formatPrice(price: number | null): string {
    return price === null ? 'Бесценно' : `${price} синапсов`;
}

abstract class CardView<T extends CardData> extends Component<T> {
    private readonly titleElement: HTMLElement;
    private readonly priceElement: HTMLElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.titleElement = ensureElement('.card__title', container);
        this.priceElement = ensureElement('.card__price', container);
    }

    set title(value: string) {
        this.titleElement.textContent = value;
    }

    set price(value: number | null) {
        this.priceElement.textContent = formatPrice(value);
    }
}

abstract class ProductCardView<T extends ProductCardData> extends CardView<T> {
    private readonly categoryElement: HTMLElement;
    private readonly imageElement: HTMLImageElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.categoryElement = ensureElement('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        const placeholder = this.imageElement.src;
        this.imageElement.addEventListener('error', () => {
            if (this.imageElement.src !== placeholder) this.setImage(this.imageElement, placeholder);
        });
    }

    set category(value: string) {
        const modifier = Object.hasOwn(categoryMap, value)
            ? categoryMap[value as keyof typeof categoryMap]
            : categoryMap.другое;
        this.categoryElement.textContent = value;
        this.categoryElement.className = `card__category ${modifier}`;
    }

    set image(value: string) {
        this.setImage(this.imageElement, value);
    }
}

export class CatalogCardView extends ProductCardView<ProductCardData> {
    constructor(container: HTMLElement, onSelect: () => void) {
        super(container);
        container.addEventListener('click', onSelect);
    }
}

export class PreviewCardView extends ProductCardView<PreviewData> {
    private readonly descriptionElement: HTMLElement;
    private readonly button: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.descriptionElement = ensureElement('.card__text', container);
        this.button = ensureElement<HTMLButtonElement>('.card__button', container);
        this.button.addEventListener('click', () => {
            if (this.button.value) events.emit(this.button.value);
        });
    }

    set description(value: string) {
        this.descriptionElement.textContent = value;
    }

    set action(value: PreviewAction) {
        this.button.value = value;
        this.button.disabled = !value;
    }

    set buttonText(value: string) {
        this.button.textContent = value;
    }
}

export class BasketCardView extends CardView<BasketCardData> {
    private readonly indexElement: HTMLElement;
    private readonly removeButton: HTMLButtonElement;

    constructor(container: HTMLElement, onRemove: () => void) {
        super(container);
        this.indexElement = ensureElement('.basket__item-index', container);
        this.removeButton = ensureElement<HTMLButtonElement>('.basket__item-delete', container);
        this.removeButton.addEventListener('click', onRemove);
    }

    set index(value: number) {
        this.indexElement.textContent = String(value);
    }
}
