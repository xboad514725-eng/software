# Photo slots

Every product shows a marked plate until a photo exists. The three gift sets are
built from these products and take no photo of their own. Save a photo as
`photos/<slot>.jpg` — same folder as `index.html` — and it replaces the plate
on the next load. No code change needed.

- Format: JPG, square, 1200 x 1200 px (the poster and mousepad can be wider, see below).
- Keep the product centred with a little space around it; cards crop to a square.
- File names are lower case with hyphens, exactly as below.

| slot | product |
| --- | --- |
| medallion-wolf | Wolf School Medallion |
| medallion-cat | Cat School Medallion |
| medallion-griffin | Griffin School Medallion |
| medallion-bear | Bear School Medallion |
| medallion-viper | Viper School Medallion |
| yennefer-star | Yennefer Obsidian Star Necklace |
| ciri-swallow | Ciri Swallow Pendant |
| school-signet | Wolf School Signet Ring |
| wolf-earrings | Wolf School Earrings |
| tee-wolf | Wolf School T-Shirt |
| hoodie-cat | Cat School Hoodie |
| tee-keep | Kaer Morhen T-Shirt |
| tote | Witcher Tote Bag |
| poster-map | Continent Map Poster (A2, can be 1000 x 1414) |
| tankard-mug | Kaer Morhen Tankard Mug |
| mousepad | Wolf School Mousepad (can be 1600 x 600) |
| notebook | Wolf School Notebook |
| phone-case | Wolf School Phone Case |
| gwent-deck | Gwent Card Deck |
| figure-geralt | Geralt Figure |
| figure-ciri | Ciri Figure |
| pin-set | Witcher School Pin Set |

Prices, product copy and delivery fees all live in `data.js`.
The WhatsApp number is `CONFIG.whatsapp` in the same file; empty means the
WhatsApp button shows the written order instead of opening a chat.
