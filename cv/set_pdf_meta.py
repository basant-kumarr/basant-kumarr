"""Set the document properties of the printed CV in place (pymupdf)."""
import sys
import pymupdf as fitz
path = sys.argv[1]
doc = fitz.open(path)
meta = dict(doc.metadata)
meta.update(title='Basant Kumar - CV', author='Basant Kumar',
            subject='Curriculum vitae: Engineering & Analytics (public portfolio version)',
            keywords='Basant Kumar; CV; electronics engineering; hardware testing; validation; R&D; business analytics; Excel; Power BI; Ireland',
            creator='cv/build_cv.js + print_pdf.cjs (Chromium)')
doc.set_metadata(meta)
doc.save(path, incremental=True, encryption=fitz.PDF_ENCRYPT_KEEP)
print(fitz.open(path).metadata)
