import type { ModalData } from '../../types';
import { ensureElement } from '../../utils/utils';
import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';

export class ModalView extends Component<ModalData> {
    private readonly contentElement: HTMLElement;
    private readonly closeButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.contentElement = ensureElement('.modal__content', container);
        this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);
        const requestClose = () => events.emit('modal:close');
        this.closeButton.addEventListener('click', requestClose);
        container.addEventListener('click', event => {
            if (event.target === container) requestClose();
        });
        container.addEventListener('keydown', event => {
            if (event.key === 'Escape' && container.classList.contains('modal_active')) requestClose();
        });
    }

    set content(value: HTMLElement | null) {
        this.contentElement.replaceChildren(...(value ? [value] : []));
        this.container.classList.toggle('modal_active', value !== null);
        if (value) this.closeButton.focus();
    }
}
