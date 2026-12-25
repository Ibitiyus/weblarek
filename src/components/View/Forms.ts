import type { ContactsFormData, FormState, IBuyer, OrderFormData, TPayment } from '../../types';
import { ensureElement } from '../../utils/utils';
import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';

abstract class FormView<T extends FormState> extends Component<T> {
    private readonly submitButton: HTMLButtonElement;
    private readonly errors: HTMLElement;
    private readonly inputs: HTMLInputElement[];

    protected constructor(container: HTMLFormElement, onSubmit: () => void) {
        super(container);
        this.submitButton = ensureElement<HTMLButtonElement>('[type=submit]', container);
        this.errors = ensureElement('.form__errors', container);
        this.inputs = Array.from(container.querySelectorAll('input'));
        this.errors.setAttribute('aria-live', 'polite');
        container.addEventListener('submit', event => {
            event.preventDefault();
            if (!this.submitButton.disabled) onSubmit();
        });
    }

    set error(value: string) {
        this.errors.textContent = value;
    }

    set valid(value: boolean) {
        this.submitButton.disabled = !value;
    }

    set busy(value: boolean) {
        for (const input of this.inputs) input.disabled = value;
        this.container.setAttribute('aria-busy', String(value));
    }
}

export class OrderFormView extends FormView<OrderFormData> {
    private readonly addressInput: HTMLInputElement;
    private readonly paymentButtons: Record<TPayment, HTMLButtonElement>;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, () => events.emit('checkout:next'));
        this.addressInput = ensureElement<HTMLInputElement>('[name=address]', container);
        this.paymentButtons = {
            card: ensureElement<HTMLButtonElement>('[name=card]', container),
            cash: ensureElement<HTMLButtonElement>('[name=cash]', container),
        };
        this.addressInput.addEventListener('input', () => {
            events.emit('buyer:input', { address: this.addressInput.value });
        });
        this.paymentButtons.card.addEventListener('click', () => events.emit('buyer:input', { payment: 'card' }));
        this.paymentButtons.cash.addEventListener('click', () => events.emit('buyer:input', { payment: 'cash' }));
    }

    set address(value: string) {
        if (this.addressInput.value !== value) this.addressInput.value = value;
    }

    set payment(value: IBuyer['payment']) {
        for (const [payment, button] of Object.entries(this.paymentButtons)) {
            const active = payment === value;
            button.classList.toggle('button_alt-active', active);
            button.setAttribute('aria-pressed', String(active));
        }
    }
}

export class ContactsFormView extends FormView<ContactsFormData> {
    private readonly emailInput: HTMLInputElement;
    private readonly phoneInput: HTMLInputElement;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, () => events.emit('checkout:submit'));
        this.emailInput = ensureElement<HTMLInputElement>('[name=email]', container);
        this.phoneInput = ensureElement<HTMLInputElement>('[name=phone]', container);
        this.emailInput.addEventListener('input', () => events.emit('buyer:input', { email: this.emailInput.value }));
        this.phoneInput.addEventListener('input', () => events.emit('buyer:input', { phone: this.phoneInput.value }));
    }

    set email(value: string) {
        if (this.emailInput.value !== value) this.emailInput.value = value;
    }

    set phone(value: string) {
        if (this.phoneInput.value !== value) this.phoneInput.value = value;
    }
}
