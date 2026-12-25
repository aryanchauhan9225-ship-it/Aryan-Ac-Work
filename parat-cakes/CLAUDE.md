# Parat Cakes: project rules

1. **Project:** a one-page demo website for a fictional bakery, "Parat Cakes". Customers design a cake, watch it change live, choose a delivery date and send the order on WhatsApp.

2. **Users:** cake buyers in India, mostly on mid-range Android phones. The site owner is not a programmer.

3. **Technology:** plain HTML, CSS and JavaScript. No framework, no build step, no backend, no database. `index.html` must work when opened by double-click, so use normal script tags, not ES modules.

4. **Files:**
   - `index.html`: page structure
   - `styles.css`: all styling
   - `site-config.js`: every editable business fact, in one object, `window.SHOP`
   - `order-logic.js`: price, date and WhatsApp message calculations only
   - `cake.js`: draws the cake as inline SVG
   - `app.js`: connects choices to the screen
   - `fonts/`: font files and their licences
   - `images/`: photos
   - `tests/`: tests for `order-logic.js` using Node's built-in test runner

5. **One place to edit:** bakery name, tagline, WhatsApp number, address, photos, flavours, sizes, layers, toppings, prices, minimum notice days, closed weekdays and the sample-price switch live only in `site-config.js`. Never repeat these values in another file. Give each setting a one-line comment in simple Hinglish.

6. **Writing:** all customer text is short, friendly Hinglish in Roman letters. Code and file names are in English.

7. **Design values:** warm, handmade, premium.
   - Butter `#FBEBC8`: background
   - Cream `#FFF8E8`: surface
   - Cocoa `#3A1A12`: text
   - Jamun `#6B1F3F`: main buttons and selected items
   - Brass `#C08A2E`: decoration only
   - Pista green `#3F5E2A`: success
   - Fonts: Rozha One for headings, Mukta for body, Kalam for the name on the cake

8. **Honesty:** the bakery is fictional and all prices are samples. Show "Sample price" beside prices while the switch in `site-config.js` is on. Never invent reviews, awards, licences, years in business or customer numbers. Use `[PLACEHOLDER]` for unknown facts.

9. **Privacy and security:** no login, payment, tracking or saved customer data. Show typed names as plain text, never as HTML.

10. **Accessibility:** text contrast at least 4.5:1, tap targets at least 44px, full keyboard use, visible focus, and respect for reduced motion.

11. **Work method:** change only what the prompt asks. After each change run the tests, open the site in a browser if possible at 360px and 1280px width, and show screenshots. If a check cannot be run, say so.

12. **Ask first** before changing the technology, file structure, colours, fonts or order steps.
