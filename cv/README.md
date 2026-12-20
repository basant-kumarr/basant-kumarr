# CV source

`cv-content.js` is the single source for the public CV. `build_cv.js` turns it
into the Word file and a print-ready HTML page; `print_pdf.cjs` prints that page
to the PDF. The website serves the same PDF byte for byte
(`dashboard-site/basant-kumar-cv.pdf`).

Standard (PHOENIX ELITE): A4, single column, 26pt name masthead, 11pt body,
12pt section headings, navy `#1B2F52` and charcoal, right-aligned dates, two
pages. The MSc grade is published (owner brief, 19 Dec 2026); the BEng grade is not. The PDF embeds Caladea; the Word file names Cambria, which has
the same metrics and ships with Microsoft Office (LibreOffice substitutes
Caladea automatically), so both break lines in the same places.
Caladea is licensed under the SIL Open Font License 1.1; the notice is in
`dashboard-site/assets/fonts/OFL.txt`.

Every line is a published claim in `identity/manifest.json`; claim IDs are in
the trailing comments. Add or change a claim there first.

```sh
apt-get install fonts-crosextra-caladea   # once, for the PDF
npm i docx@9.5.1 playwright
node build_cv.js Basant_Kumar_CV.docx cv.html
node print_pdf.cjs "$PWD/cv.html" basant-kumar-cv.pdf
python3 set_pdf_meta.py basant-kumar-cv.pdf   # title, author, subject, keywords
cp basant-kumar-cv.pdf ../dashboard-site/basant-kumar-cv.pdf
```

This is the public portfolio CV. Vacancy-specific CVs prepared elsewhere are
separate documents and are never generated from, or overwritten by, this folder.
