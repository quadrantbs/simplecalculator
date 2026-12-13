# Simple Calculator

I built my first project in March 2022. The new edition keeps the cream keys, red case and original click sound. The [classic calculator](https://quadrantbs.github.io/simplecalculator/classic/) still runs with the original HTML and audio files.

**[Open Simple Calculator](https://quadrantbs.github.io/simplecalculator/)** · [Classic edition](https://quadrantbs.github.io/simplecalculator/classic/) · [Mobile preview](docs/mobile.jpg)

![Simple Calculator with a four-function keypad and a local calculation history](docs/desktop.jpg)

## Try it

Enter `145 + 85 × 2` and press **=**. The calculator multiplies first and displays **315**. Select the result in **History** to use it in another calculation. Turn on **Sound** to hear the original keypad click.

| Action | Keyboard |
| --- | --- |
| Enter a number | Digits and a period or comma |
| Add, subtract, multiply, divide | `+`, `-`, `*` or `x`, `/` |
| Calculate | Enter or `=` |
| Correct the last entry | Backspace |
| Clear the display | Escape or Delete |

The last 20 completed calculations stay in this browser’s local storage. **Clear** in History removes them. If storage is unavailable, the current tab keeps the results until you reload.

## How it works

The new [arithmetic engine](math.js) evaluates a list of numbers and operators without executing the input as code. It accepts up to 12 digits per number and rounds results to 12 significant digits. JavaScript floating-point limits apply.

The [original edition](classic/index.html) preserves the 2022 code by **okattako**, including its use of `eval`. Only enter arithmetic you type yourself in that edition.

## Run locally

Open [index.html](index.html) in a browser or serve this directory with `python -m http.server 8000 --bind 127.0.0.1` and visit [localhost:8000](http://localhost:8000/). No build or package installation is required.

Run the arithmetic tests with Node.js 20 or later.

```sh
node --test
```
