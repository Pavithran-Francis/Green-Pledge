# Green Pledge

A website about UN Sustainable Development Goal 13, climate action. Visitors can
sign a climate pledge, read about the causes and effects of climate change,
browse a gallery and a demo shop, and build a profile.

**This is a university group project.** We made it for the Web Design and
Development module (4COSC011C) at the University of Westminster, 2023/24. It was
later redesigned and reorganised. Green Pledge is not a real organisation, and
the shop does not sell anything.

## Team

| Member | Worked on |
| --- | --- |
| Pavithran Francis | Splash screen, shop, checkout, and the article "What Green Pledge does" |
| Kavinthie Mendis | Home page, shared page template, feedback, and the article "Our vision and mission" |
| Nidarsa Ragunathan | Profile, team page, and the article "Climate change, explained" |
| Pushpavie Krishnathasan | Gallery, sitemap, and the article "What causes climate change" |

## Run it

It is plain HTML, CSS and JavaScript, with nothing to install or build.
Download the project and open `index.html` in a browser.

## Folders

```
index.html            Splash screen, moves on to pages/home.html
pages/                Home, gallery, shop, checkout, feedback, profile, team, sitemap
  learn/              The four articles
  editors/            One page per team member
assets/
  css/style.css       All styles. Colours and fonts are set at the top
  js/                 site.js is shared, the others belong to the page they are named after
                      (cart.js holds the product list and is used by shop and checkout)
  images/             Grouped by where they are used
  video/  fonts/
```

## Good to know

- Pledge, profile, cart and gallery settings are saved in the visitor's browser (localStorage).
- The checkout is a demo. It takes no payment, and card details are not saved or sent.
- Feedback opens the visitor's email app. Set the receiving address at the top of `assets/js/feedback.js`; it is empty by default.
- The header and footer are repeated in every page, so change them everywhere.
