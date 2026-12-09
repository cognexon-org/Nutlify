/*
 * What's coming next, shown in the "What we're working on next" section.
 *
 * Brand map
 *   NUTLIFY  – the parent brand.
 *   NUVANA   – the packaged range: Originals (on sale now) and Purpose (in development).
 *   Fresh    – the morning food counter. Its public name is still to be decided
 *              (NUTLIFY Fresh or NUVANA Fresh): change `fresh.name` to switch it everywhere.
 *
 * Wording rules (from the December strategy note and the Fresh concept book)
 *   - Describe ingredients, formats and occasions, not health outcomes.
 *   - No nutrient figures, prices or shelf lives until they are tested and final.
 *   - Menu names avoid claim words ("high-protein", "power", "protein & fibre") until verified.
 *   - `aim` lines are R&D goals, worded as goals. Clear an `aim` to hide it.
 */

export const fresh = {
  name: "NUVANA Fresh",
  kind: "A morning food counter",
  intro:
    "Fresh bowls, a hot veg burger and a small treat, made to order for the hour after a morning walk or a workout. We’re planning it for a park and gym neighbourhood in Kanpur.",
  occasions: ["After a morning walk", "After the gym", "A park visit", "A quick breakfast"],
  // Launch gates from the concept book (R1–R6). `gate` is the one being worked on now.
  gates: [
    { name: "Trial", hint: "making each recipe in the kitchen until it tastes right" },
    { name: "Recipe", hint: "fixing exact ingredients, weights and steps" },
    { name: "Cost", hint: "costing every serving, packaging and wastage included" },
    { name: "Safety", hint: "food-safety review of preparation, storage and allergens" },
    { name: "Pilot", hint: "a pilot with real customers" },
    { name: "Launch", hint: "final names, prices and approvals" },
  ],
  gate: 0,
  menu: {
    // The four-item pilot menu.
    first: [
      { name: "Masala Corn Curd Bowl", with: "Sweet corn, cucumber and tomato in a mint-coriander curd dressing" },
      { name: "After-Gym Crunch Bowl", with: "Kala chana, corn and roasted peanuts with lemon and chaat masala" },
      { name: "Tandoori Chana-Paneer Bowl", with: "Kala chana and tandoori paneer with crisp vegetables and curd dressing" },
      { name: "Soy & Chickpea Veg Burger", with: "A griddled soy-and-chickpea patty with mint-yogurt sauce" },
    ],
    // Added once the pilot shows service speed, demand, safety and costs work.
    later: [
      { name: "Green Goddess Salad", with: "Chickpeas and pomegranate in a green herb-curd dressing" },
      { name: "Choco-Berry Pistachio Bites", with: "Blueberries dipped in dark chocolate, finished with pistachio" },
    ],
  },
};

export const purpose = {
  name: "NUVANA Purpose",
  intro:
    "Everyday packaged foods in single portions, each built around one nutritional aim at a realistic serving size. Every product is a food first: it has to taste good before anything else. Nothing launches until the finished food has been lab-tested and reviewed, and only those test results go on the pack.",
  stages: [
    { name: "Discover", hint: "who it’s for and when they’d eat it" },
    { name: "Formulate", hint: "recipe, taste and how it’s made" },
    { name: "Verify", hint: "lab tests, safety, shelf life and the label" },
    { name: "Decide", hint: "launch it, rework it or stop" },
  ],
  // status: "priority" (in development, shows the stage tracker), "later", or "hold".
  products: [
    {
      id: "bite",
      name: "Seed & Dry-Fruit Bite",
      format: "A crunchy, wrapped bite in the spirit of chikki",
      madeWith: "Sesame, peanut, almond and dates",
      aim: "Taste first, with its sugar, sodium and calories printed as clearly as everything else.",
      status: "priority",
      stage: 0,
    },
    {
      id: "bone",
      name: "BONE+",
      format: "A breakfast blend you stir into water or milk",
      madeWith: "Ragi, milk and sesame",
      aim: "A meaningful amount of calcium from the blend itself, not only from the milk you add.",
      status: "priority",
      stage: 0,
    },
    {
      id: "pro",
      name: "PRO+",
      format: "A savoury, crunchy snack",
      madeWith: "Roasted legumes, nuts and seeds",
      aim: "Protein and fibre from whole ingredients, in a snack people want to eat.",
      status: "later",
    },
    {
      id: "b12",
      name: "B12+",
      format: "A savoury cluster",
      madeWith: "Pulses and cereals",
      aim: "Exploring whether vitamin B12 can be added in a way that is safe, stable and permitted.",
      status: "hold",
    },
  ],
};
