import { css, html, LitElement } from "lit";
import { customElement, state } from "lit/decorators.js";

export interface Card {
    question: string,
    choices: string[],
    correctIndex: number
}

@customElement('app-root')
export class AppRoot extends LitElement {
    @state() cards: Card[] = [];
    @state() currentIndex: number = 0;
    @state() chosenAnswer: boolean | null = null;
    @state() btnDisabled: boolean = false;
    @state() wrong: number = 0;
    @state() correct: number = 0;
    @state() animation: 'idle' | 'flip-out' | 'flip-in' = 'idle';

    static styles = css`
        * {
            padding: 0;
            margin: 0;
            box-sizing: border-box;
        }
        .container {
            background-color: var(--background-color);
            display: flex;
            justify-content: center;
            min-height: 100vh;
        }
        .content {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
        }
        .feedback {
            min-height: 50px;
            min-width: 100px;
            text-align: center;
            color: var(--text-color);
            display: flex;
            justify-content: center;
            align-items: center;
            margin-bottom: 10px;
        }
        .feedback__correct {
            border: 1px solid #9ED9B4;
            background-color: #DDF6E8;
            color: #1E5A36;
            border-radius: 10px;
            padding: 10px;
        }
        .feedback__wrong {
            border: 1px solid #F2A7B5;
            background-color: #FCE4E8;
            color: #8A2E42;
            border-radius: 10px;
            padding: 10px;
        }
        button {
            margin-bottom: 10px;
            padding: 12px 30px;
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
        p {
            color: var(--text-color);
            font-size: 18px;
        }

        .card-wrapper.flip-out {
            animation: flipOut 0.6s ease-in forwards;
        }

        .card-wrapper.flip-in {
            animation: flipIn 0.6s ease-out forwards;
        }

        @keyframes flipOut {
            from {
                transform: rotateY(0deg);
                opacity: 1;
            }
            to {
                transform: rotateY(90deg);
                opacity: 0.7;
            }
        }

        @keyframes flipIn {
            from {
                transform: rotateY(-90deg);
                opacity: 0.7;
            }
            to {
                transform: rotateY(0deg);
                opacity: 1;
            }
        }
        .progress {
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-bottom: 10px;
        }
        .progress__text {
            margin-bottom: 10px;
        }
        .progress-bar {
            width: 100%;
            height: 10px;
            background-color: var(--flashcard-color);
            border-radius: 10px;
        }
        .progress-bar__filled {
            background-color: var(--button-color);
            width: 0;
            height: 100%;
            border-radius: 10px;
            transition: width 0.4s ease;
        }
    `

    async firstUpdated() {
        const res = await fetch('https://fh-salzburg-3e27a-default-rtdb.europe-west1.firebasedatabase.app/flashcards.json');
        const result = await res.json();
        this.cards = result;
    }

    handleClick(event: CustomEvent) {
        if (this.animation !== 'idle') return;
        const isCorrect = event.detail === this.cards[this.currentIndex].correctIndex;
        isCorrect ? this.correct++ : this.wrong++;
        this.chosenAnswer = isCorrect;
        this.btnDisabled = true;
        this.animation = 'flip-out';
        setTimeout(() => {
                this.currentIndex++;
                this.chosenAnswer = null;
                this.btnDisabled = false;
                this.animation = 'flip-in';

                setTimeout(() => {
                    this.animation = 'idle';
                }, 600);
        }, 600);
    }

    startAgain() {
        this.currentIndex = 0;
        this.chosenAnswer = null;
        this.btnDisabled = false;
        this.wrong = 0;
        this.correct = 0;
        this.animation = 'idle';
    }

    render() {
        return html`
            <div class="container">
                <div class="content">
                    ${this.cards.length === 0
                        ? html`<svg width="50" height="50" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><style>.spinner_OSmW{transform-origin:center;animation:spinner_T6mA .75s step-end infinite}@keyframes spinner_T6mA{8.3%{transform:rotate(30deg)}16.6%{transform:rotate(60deg)}25%{transform:rotate(90deg)}33.3%{transform:rotate(120deg)}41.6%{transform:rotate(150deg)}50%{transform:rotate(180deg)}58.3%{transform:rotate(210deg)}66.6%{transform:rotate(240deg)}75%{transform:rotate(270deg)}83.3%{transform:rotate(300deg)}91.6%{transform:rotate(330deg)}100%{transform:rotate(360deg)}}</style><g class="spinner_OSmW" fill="var(--text-color)"><rect x="11" y="1" width="2" height="5" opacity=".14"/><rect x="11" y="1" width="2" height="5" transform="rotate(30 12 12)" opacity=".29"/><rect x="11" y="1" width="2" height="5" transform="rotate(60 12 12)" opacity=".43"/><rect x="11" y="1" width="2" height="5" transform="rotate(90 12 12)" opacity=".57"/><rect x="11" y="1" width="2" height="5" transform="rotate(120 12 12)" opacity=".71"/><rect x="11" y="1" width="2" height="5" transform="rotate(150 12 12)" opacity=".86"/><rect x="11" y="1" width="2" height="5" transform="rotate(180 12 12)"/></g></svg>`
                        : (this.currentIndex >= this.cards.length
                            ? html`
                                <p class="feedback feedback__correct">Correct: ${this.correct}</p>
                                <p class="feedback feedback__wrong">Wrong: ${this.wrong}</p>
                                <button @click=${this.startAgain}>Start again</button>
                                `
                            :
                            html`
                            <div class="progress">
                                <p class="progress__text">${this.currentIndex + 1} / ${this.cards.length}</p>
                                <div class="progress-bar">
                                    <div class="progress-bar__filled" style=${`width: ${((this.currentIndex + 1) / this.cards.length) * 100}%`}></div>
                                </div>
                            </div>
                            <div class="card-wrapper ${this.animation}"><my-flashcards @next-question=${this.handleClick} .card=${this.cards[this.currentIndex]} ?btnDisabled=${this.btnDisabled}></my-flashcards></div>
                            <div class="feedback">${this.chosenAnswer === null ? '' : html`<span class="${this.chosenAnswer ? 'feedback__correct' : 'feedback__wrong'}">${this.chosenAnswer ? "Correct" : "Wrong"}</span>`}</div>
                            `
                        )
                    }
                </div>
            </div>
        `
    }
}