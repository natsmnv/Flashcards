import { css, html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { Card } from "./app-root";

@customElement('my-flashcards')
export class MyFlashcards extends LitElement {
    @property({type: Object, attribute: false}) card: Card = {question: '', choices: [], correctIndex: 0};
    @property({type: Boolean}) btnDisabled = false;

    static styles = css`
        * {
            padding: 0;
            margin: 0;
            box-sizing: border-box;
        }
        .container {
            display: flex;
            justify-content: center;
            padding: 20px;
        }
        .flashcard {
            border-radius: 10px;
            padding: 20px;
            min-height: 400px;
            max-width: 300px;
            display: flex;
            flex-direction: column;
            justify-content: space-evenly;
            background-color: var(--flashcard-color);
            box-shadow: 1px 1px 3px 2px var(--border-color);
        }
        .flashcard__question {
            margin-bottom: 20px;
            color: var(--text-color);
            font-size: 18px;
        }
        .flashcard__answers {
            display: flex;
            flex-direction: column;
        }
        button {
            margin-bottom: 10px;
            padding: 10px 20px;
            border: none;
            border-radius: 6px;
            background-color: var(--button-color);
            color: var(--text-color);
            font-size: 16px;
        }
        button:focus-visible {
            outline: 3px solid var(--border-color);
        }
        button:hover {
            cursor: pointer;
            background-color: var(--button-hover-color);
        }
        button:disabled {
            cursor: auto;
            background-color: var(--button-color);
        }

    `

    handleClick(chosenAnswer: number) {
        this.dispatchEvent(new CustomEvent("next-question", {detail: chosenAnswer}));
    }

    render() {
        return html`
        <div class="container">
            <div class="flashcard">
                <p class="flashcard__question">${this.card.question}</p>
                <div class="flashcard__answers">
                    ${this.card.choices?.map((answer, i) => {
                        return html`
                            <button ?disabled=${this.btnDisabled} @click=${() => this.handleClick(i)}>${answer}</button>
                        `
                    })}
                </div>
            </div>
        </div>
        `
    }
}