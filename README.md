# Scalion (举一反餐)

**Change one amount, and the whole recipe follows.**

Six eggs in the fridge and a recipe that calls for four? Type 6, and Scalion works out everything
else in the same ratio. It reads ingredient lists in English, Chinese or a mix of both, and runs
entirely in the browser, with no account.

![The Scalion home page: a kitchen counter with rice, eggs, scallions and soy sauce, all doubled](docs/images/home-en.png)

The counter on the home page is a working recipe. Scale it, and the bowls, eggs and scallions
multiply along with the numbers. Half an egg is drawn as half an egg.

## Start from any amount

Here, 4 eggs became 6, so everything else moved to 1.5×. There are also ½×, 2× and 3× buttons, a
slider and a custom factor.

| Original | After changing the eggs to 6 |
| :---: | :---: |
| <img src="docs/images/recipe-original.png" width="320" alt="Braised pork with eggs at its original amounts, with 4 eggs and 500 g of pork belly"> | <img src="docs/images/recipe-scaled.png" width="320" alt="The same recipe scaled to 1.5×, with 6 eggs and 750 g of pork belly"> |

Ranges scale at both ends, and "salt to taste" is left alone. Every result is calculated from the
original amounts, so rounding errors never build up. If the new amounts suit
you better, one button makes them the recipe's defaults.

## Paste it, or take a photo

Lists go in the way they were written. Scalion picks out the amount, unit and name from each line,
including fractions, ranges and Chinese numerals such as 两个鸡蛋.

A printed recipe can be read from a photo instead. The text lands in the paste box, below the
picture, ready to check. The photo never leaves the device.

| Pasted text, two languages | Read from an image |
| :---: | :---: |
| <img src="docs/images/paste.png" width="320" alt="A new recipe with English and Chinese ingredient lines pasted in"> | <img src="docs/images/photo.png" width="320" alt="An image of a printed ingredient list, with the recognized text in the box below it"> |

## Keep it, or send it

<img src="docs/images/saved.png" width="320" align="right" alt="Saved recipes: Braised pork with eggs, 番茄炒蛋 and Pancakes, with a search box">

**Saved in the browser.** Recipes stay on the device and can be searched by title.

**Shared as a link.** The link itself contains the whole recipe, so the other person can open it,
scale it and save a copy without signing up for anything. It always carries the original amounts.

**Editable at any time.** Fix an amount, group ingredients under headings, or add the method as
notes.

<br clear="both">

## 中文界面

The whole interface is available in Chinese too, down to the headline. Recipes stay in the language
they were written in.

![The home page in Chinese, with the headline 饭加倍，蛋也加倍](docs/images/home-zh.png)

## Built with

[Next.js](https://nextjs.org), [React](https://react.dev),
[TypeScript](https://www.typescriptlang.org) and [Tailwind CSS](https://tailwindcss.com), exported as
a static site. Photos are read on the device by
[Tesseract.js](https://github.com/naptha/tesseract.js).

To run or deploy it yourself, see [Development and deployment](docs/development.md).
