/** English interface text. `zh.ts` must have the same entries. */

const count = (n: number) => (n === 1 ? "1 ingredient" : `${n} ingredients`);

export const en = {
  appName: "Scalion",
  dateLocale: "en-GB",
  language: "Language",
  back: "Back",

  // Home
  homeTitle: "Twice the rice, twice the eggs",
  homeIntro:
    "Change one amount and every other ingredient follows, in the same ratio.",
  savedRecipes: "Saved recipes",
  sampleTitle: "Egg fried rice",
  sampleItems: {
    rice: { name: "Cooked rice", unit: "g" },
    eggs: { name: "Eggs", unit: "" },
    scallions: { name: "Scallions", unit: "" },
    soy: { name: "Soy sauce", unit: "tbsp" },
  },
  originalAmounts: "Original amounts",
  scaledFrom: (amount: string) => `from ${amount}`,
  notDrawn: (count: number) => `+${count} more`,
  pasteTitle: "Paste it as it is",
  pasteBody:
    "Paste ingredients one per line, in English or Chinese, or read them from a photo.",
  keepBody:
    "Recipes are saved in this browser. Send one as a link, with no account.",
  youPaste: "You paste",
  youGet: "You get",
  pasteSample: "300g flour\n2 eggs\n1 1/2 tbsp soy sauce\nsalt to taste",

  // Saved recipes
  newRecipe: "New recipe",
  search: "Search saved recipes",
  searchPlaceholder: "Search by title",
  noRecipes: "No saved recipes yet",
  noRecipesHint: "Paste an ingredient list to start your first one.",
  noMatch: "No recipes match",
  savedMeta: (ingredients: number, date: string) =>
    `${count(ingredients)} · Updated ${date}`,
  delete: "Delete",
  deleteLabel: (title: string) => `Delete ${title}`,
  deleteTitle: "Delete this recipe?",
  deleteBody: (title: string) =>
    `"${title}" will be removed from this browser. This can't be undone.`,
  cancel: "Cancel",

  // Recipe
  edit: "Edit recipe",
  notFound: "Recipe not found",
  notFoundHint: "It may have been deleted, or saved in another browser.",
  pageNotFound: "Page not found",
  goToRecipes: "Go to saved recipes",
  multiply: "Multiply recipe",
  customFactor: "Custom",
  customFactorLabel: "Custom factor",
  scaleSlider: "Scale slider",
  scaledTo: "Scaled to",
  reset: "Reset",
  makeDefault: "Make these the default amounts",
  saveScaled: "Save with these amounts",
  defaultUpdated: "Default amounts updated",
  undo: "Undo",
  notScaled: "not scaled",
  amountLabel: (name: string) => `Amount of ${name}`,
  notes: "Notes",

  // Sharing
  share: "Share",
  sharedHint: "Shared with you. Press Save to keep it.",
  saved: "Saved to this browser",
  alreadySaved: "Already in your saved recipes",
  sharesOriginalTitle: "Sharing original amounts",
  sharesOriginal: (factor: string) =>
    `The link does not include your ${factor}× scaling.`,
  linkCopied: "Link copied",
  linkCopiedHint: "Anyone with it can open this recipe.",
  copyManually: "Copy this link",
  tooLongTitle: "This link is too long",
  tooLongDropNotes:
    "Some apps would cut it off. You can share it without the notes.",
  tooLong: "Some apps would cut it off. Shorten the recipe and try again.",
  shareWithoutNotes: "Share without notes",
  brokenLink: "This link is broken",
  brokenLinkHint: "It may have been cut off. Ask for it to be sent again.",
  cannotOpenLink: "Can't open this link",
  sharingUnavailableTitle: "Sharing isn't available",
  linksUnsupported:
    "This browser is too old for share links. Update it and try again.",

  // Paste and edit
  newHeading: "New recipe",
  editHeading: "Edit recipe",
  titleLabel: "Recipe title",
  pasteLabel: "Paste ingredients, one per line",
  pastePlaceholder: "200 g flour\n2 eggs\nsalt to taste",
  parse: "Parse",
  photoAdd: "Add from a photo",
  photoHint:
    "For printed text. The photo stays on your device. The first use downloads a few MB.",
  photoPreparing: "Getting ready…",
  photoReading: "Reading the photo…",
  photoAdded:
    "Text added below. Check the amounts against the photo, especially fractions like ½, and delete extra lines. Then press Parse.",
  photoAlt: "Your photo",
  photoNoText: "No text found. Try a sharper photo, taken straight on.",
  photoFailed:
    "Couldn't read that photo. Try again or another one, or type the ingredients.",
  ingredients: "Ingredients",
  rowName: "Ingredient name",
  rowAmount: "Amount",
  rowUnit: "Unit",
  rowAlso: "The same quantity in another unit",
  rowAlsoAmount: "Second amount",
  rowAlsoUnit: "Second unit",
  rowHeading: "Group heading",
  remove: "Remove",
  addIngredient: "Add ingredient",
  addToGroup: "Add ingredient to this group",
  addHeading: "Add heading",
  notesLabel: "Notes (method steps, optional)",
  save: "Save recipe",
  amountError: "Enter a number, a range like 2-3, or leave it empty.",
  titleMissing: "Add a title before saving.",
  noIngredients: "Add at least one ingredient before saving.",
  unparsed: "Press Parse to add the pasted lines, or clear the box.",
  discardTitle: "Discard your changes?",
  discardBody: "Changes you haven't saved will be lost.",
  discard: "Discard",

  // Storage problems
  saveFailedTitle: "Couldn't save",
  saveFailed:
    "Browser storage is full or blocked. Your recipe is still on screen.",
  readFailedTitle: "Couldn't read saved recipes",
  readFailed:
    "Browser storage is blocked or damaged. Nothing has been changed.",
  deleteFailedTitle: "Couldn't delete",
  deleteFailed: "Browser storage is full or blocked.",
};

export type Messages = typeof en;
