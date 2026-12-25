// Sirf isi file mein bakery ki details badlein. Save karke page refresh karein.
window.SHOP = {
  name: "Parat Cakes", // bakery ka naam
  tagline: "Apna cake, parat dar parat.", // naam ke saath dikhne wali line
  whatsappNumber: "", // format: 91XXXXXXXXXX (bina + ya space ke)
  address: "[BAKERY ADDRESS]", // bakery ka pata
  // flavours: naam, ek kg ka daam, sponge aur cream ka rang
  flavours: [
    { id: "chocolate", name: "Chocolate", pricePerKg: 900, sponge: "#5A2E1C", cream: "#B07A55" },
    { id: "butterscotch", name: "Butterscotch", pricePerKg: 800, sponge: "#C9822F", cream: "#F7D58B" },
    { id: "rasmalai", name: "Rasmalai", pricePerKg: 1100, sponge: "#E0A63A", cream: "#FFF3D6" },
    { id: "red-velvet", name: "Red Velvet", pricePerKg: 1000, sponge: "#9C1F2E", cream: "#FFF4EA" },
    { id: "mango", name: "Mango", pricePerKg: 950, sponge: "#F0A41E", cream: "#FFE9A8" }
  ],
  sizes: [0.5, 1, 1.5, 2], // cake ke size, kg mein
  // layers: ginti, extra charge, aur kam se kam kitne kg chahiye
  layers: [
    { count: 1, charge: 0, minKg: 0.5 },
    { count: 2, charge: 150, minKg: 0.5 },
    { count: 3, charge: 300, minKg: 1 }
  ],
  // toppings: naam aur extra charge
  toppings: [
    { id: "fruit", name: "Taaze phal", charge: 150 },
    { id: "drip", name: "Chocolate drip", charge: 100 },
    { id: "gulab-pista", name: "Gulab aur pista", charge: 120 },
    { id: "choco-chips", name: "Choco chips", charge: 80 }
  ],
  maxToppings: 2, // ek cake par zyada se zyada kitni toppings
  maxNameLength: 18, // cake par naam ke zyada se zyada akshar
  minNoticeDays: 1, // order kam se kam kitne din pehle
  maxAdvanceDays: 30, // order zyada se zyada kitne din aage
  closedWeekdays: [], // band din: 0 = Sunday, 1 = Monday ... 6 = Saturday
  samplePrices: true, // true ho to "Sample price" likha dikhega
  // page khulte hi dikhne wala cake
  defaultCake: { flavour: "rasmalai", kg: 1, layers: 2, toppings: ["gulab-pista"], name: "" },
  // photos: file ka path aur photo mein kya hai
  photos: [
    { file: "images/cake-1.jpg", description: "Rasmalai cake" },
    { file: "images/cake-2.jpg", description: "Chocolate cake" },
    { file: "images/cake-3.jpg", description: "Mango cake" }
  ]
};
