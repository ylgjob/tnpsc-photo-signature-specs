# TNPSC Photo & Signature Upload Specifications + JPEG Validator

Machine-readable specifications for Tamil Nadu Public Service Commission (TNPSC) One-Time Registration (OTR) and Group IV photo and signature uploads, paired with a printable A4 cheat sheet and a zero-dependency Node.js JPEG validator that checks exact byte bounds, pixel dimensions, and JFIF DPI metadata.

> **Disclaimer:** Independent open-source reference and validator. Not affiliated with TNPSC. Always verify the latest rules in your current official exam notification before uploading.

## Printable Spec Cheat Sheet (2026 Group IV · Annexure I)

[![TNPSC Photo, Signature & OTR Spec Cheat Sheet (2026 Group IV, Notification 11/2026 Annexure I)](https://raw.githubusercontent.com/ylgjob/tnpsc-photo-signature-specs/main/assets/tnpsc-2026-spec-cheat-sheet.png)](https://ylgjob.github.io/tnpsc-photo-signature-specs/tnpsc-2026-spec-cheat-sheet.pdf)

- **High-resolution PNG (2100 × 2970, A4 ratio):** [`assets/tnpsc-2026-spec-cheat-sheet.png`](assets/tnpsc-2026-spec-cheat-sheet.png)
- **Printable single-page A4 PDF:** [`assets/tnpsc-2026-spec-cheat-sheet.pdf`](assets/tnpsc-2026-spec-cheat-sheet.pdf)
- **Machine-readable JSON:** [`specs/tnpsc-group4-2026.json`](specs/tnpsc-group4-2026.json)
- **Interactive reference page:** [TNPSC Spec Cheat Sheet on GitHub Pages](https://ylgjob.github.io/tnpsc-photo-signature-specs/)

> Feel free to embed or redistribute the cheat sheet (MIT License) in study guides or tutorials with attribution to this repository or [tnpscsignaturecompressor.com](https://tnpscsignaturecompressor.com/).

## Can I reuse my registration photo for Group IV?

A JPEG can pass every file check and still be too old for the application. For example, a studio portrait taken one day before the notification could meet the registration age limit but fail the exam photo date rule.

| Step | What to check in Notification 11/2026, Annexure I |
| --- | --- |
| One-Time Registration (§§2.1–2.5) | Rs. 150 fee, valid 5 years (§2.1); Aadhaar link (§2.5) and active email/mobile (§2.4) mandatory. Prepare `Photograph.jpg` (20–50 KB, taken within the last 3 months) and `Signature.jpg` (10–20 KB), both at 200 DPI (§2.2). No pixel dimensions are stated in §2.2. Registration alone does not submit an exam application (§2.3). |
| Group IV application (§§3.3–3.5) | Use a colour studio photo taken on or after the notification date (6 Oct 2026), white background, face, ears and neck visible, with your name and photo date printed inside the bottom 55 px strip (§3.3). Signature in blue or black ink inside a 6.0 × 2.0 cm box (§3.5). |
| Correction window (§1.3.2, §§3.11.2–3.11.4) | Re-upload photo or signature inside the online application via the edit option, not only in OTR (§3.11.2). For OTR-sourced details, edit OTR first (§3.11.3) and **finally submit** the edited application (§3.11.4). OTR edits carry over only to subsequent applications (§§2.7.2, 3.2). |
| Certificate PDFs (§3.19 / Group I 04/2024 §3.19.2) | Group IV 2026 (§3.19) states uploads happen as and when called for (stored in OTR up to 2 years) with no size limit listed. Earlier Group I 04/2024 (§3.19.2) specifies one PDF ≤ 200 KB per claim (single or multi-page). Always follow the limit shown on the active upload screen. |

The validator checks file properties. Check the actual date, visible text, ears/neck framing, and PDF seal legibility yourself. The [TNPSC OTR photo and signature guide](https://tnpscsignaturecompressor.com/tnpsc-otr-photo-signature/) walks through both registration files. For the original wording, see [Notification 11/2026 Annexure I, pages 23–25](https://d1cmkr5tdoeyjk.cloudfront.net/tnpsc/PIY0000001/notification/CCSE+_Group_IV_English_2026.pdf#page=23) and [Group I 04/2024 §3.19.2](https://www.tnpsc.gov.in/Document/english/04_2024_GRP1_ENG_.pdf).

## Official Specifications Summary (Notification 11/2026)

Source: TNPSC Group IV Notification 11/2026, Annexure I §§2.2 and 3.3–3.6 (checked 2026-11-10). Full machine-readable file: [`specs/tnpsc-group4-2026.json`](specs/tnpsc-group4-2026.json).

| Field | Photograph (`Photograph.jpg`) | Signature (`Signature.jpg`) |
| --- | --- | --- |
| Physical size | 3.5 × 4.5 cm | 6.0 × 2.0 cm box |
| Notice pixel reference | 130 × 170 px (115 px face + 55 px name/date strip) | 230 × 75 px |
| 200 DPI / common safe pixels | 276 × 354 px (at 200 DPI) | 400 × 133 px (3:1 ratio, inside reported 300×100–450×200 px*) |
| Paper scan resolution | 200 DPI (§3.4) | 200 DPI (§3.5) |
| Official size window | 20–50 KB (JPG) | 10–20 KB (JPG) |
| **Safe byte intersection** | **20,480 – 49,999 bytes** | **10,240 – 20,000 bytes** |
| Extra rules | White background, name & photo date at bottom, taken on/after 6 Oct 2026 | Black or blue ink on plain white paper; crop to box |

<sub>\*Applicant reports dated 14 October 2026 described rejections below 300×100 px and a 300×100–450×200 px accepted range. These are secondary reports, not an official amendment to the notice.</sub>

### Why "Safe Byte Intersection"?

Portal validators do not always document whether "20 KB" means `20 × 1000 = 20,000` bytes (decimal kB) or `20 × 1024 = 20,480` bytes (binary KiB). Targeting a **binary-safe floor** (`10,240 B` / `20,480 B`) and a **decimal-safe ceiling** (`20,000 B` / `49,999 B`) guarantees the file passes under both interpretations.

## Key Dates (Group IV Notification 11/2026)

| Date | Milestone |
| --- | --- |
| 06 Oct 2026 | Notification 11/2026 issued (photo date floor for §3.3) |
| 05 Nov 2026 | Applications closed |
| 09–11 Nov 2026 | Application Correction Window (§1.3.2, 12:01 AM – 11:59 PM) |
| 10 Jan 2027 | Listed exam date (certificate PDFs uploaded when called for, §3.19) |

## Zero-Dependency JPEG Validator

Requires Node.js 18+.

```bash
# Validate a signature JPG
node src/validate.mjs ./Signature.jpg --type signature

# Validate a photograph JPG
node src/validate.mjs ./Photograph.jpg --type photo

# Run built-in unit tests
npm test
```

Example output:

```json
{
  "type": "signature",
  "ok": true,
  "bytes": 15240,
  "decimalKb": 15.24,
  "binaryKib": 14.88,
  "width": 400,
  "height": 133,
  "dpi": { "x": 200, "y": 200 },
  "safeRange": { "minBytes": 10240, "maxBytes": 20000 },
  "issues": []
}
```

## Browser-Based Tools (No Uploads)

If you want to resize, compress, or prepare files directly in the browser without installing Node.js:

- [TNPSC Photo Compressor with Name and Date](https://tnpscsignaturecompressor.com/tnpsc-photo-compressor/) — resize passport photos to 20–50 KB with the bottom name/date strip included inside the frame
- [TNPSC Photo White Background Tool](https://tnpscsignaturecompressor.com/tnpsc-photo-background-change/) — replace colored backgrounds with plain white locally in the browser
- [TNPSC Signature Compressor](https://tnpscsignaturecompressor.com/) — compress signatures to 10–20 KB JPG at 200 DPI
- [Compress TNPSC Certificate PDF](https://tnpscsignaturecompressor.com/tnpsc-pdf-compressor/) — shrink scanned certificates under portal KB limits without server uploads
- [TNPSC Photo and Signature Size Guide](https://tnpscsignaturecompressor.com/tnpsc-photo-signature-size/) — clause-by-clause reference table and pixel/cm/DPI conversions
- [TNPSC OTR Photo and Signature Guide](https://tnpscsignaturecompressor.com/tnpsc-otr-photo-signature/) — One-Time Registration checklist (§§2.1–2.7)

## License

MIT
