# TNPSC Photo & Signature Upload Specifications + JPEG Validator

Machine-readable specifications for Tamil Nadu Public Service Commission (TNPSC) One-Time Registration (OTR) and Group IV photo and signature uploads, paired with a zero-dependency Node.js JPEG validator that checks exact byte bounds, pixel dimensions, and JFIF DPI metadata.

> **Disclaimer:** Independent open-source reference and validator. Not affiliated with TNPSC. Always verify the latest rules in your current official exam notification before uploading.

## Can I reuse my registration photo for Group IV?

A JPEG can pass every file check and still be too old for the application. For example, a studio portrait taken one day before the notification could meet the registration age limit but fail the exam photo date rule.

| Step | What to check in Notification 11/2026, Annexure I |
| --- | --- |
| One-Time Registration (§§2.2–2.3) | Use a photo taken within the last three months. Prepare Photograph.jpg (20–50 KB) and Signature.jpg (10–20 KB), both at 200 DPI. Registration alone does not submit an exam application. |
| Group IV application (§3.3) | Use a colour studio photo taken on or after the notification date, with a white background and your name and the date of photography at the bottom. |
| Correcting details (§§2.7.2, 3.2) | Review the prefilled details before submitting. An OTR edit only carries over to subsequent applications. |

The validator checks file properties. Check the actual date and visible text yourself. The [TNPSC OTR photo and signature guide](https://tnpscsignaturecompressor.com/tnpsc-otr-photo-signature/) walks through both files. For the original wording, see [Annexure I, pages 23–25](https://d1cmkr5tdoeyjk.cloudfront.net/tnpsc/PIY0000001/notification/CCSE+_Group_IV_English_2026.pdf#page=23).

## Official Specifications Summary (Notification 11/2026)

Source: TNPSC Group IV Notification 11/2026, Annexure I §§2.2 and 3.3–3.6 (checked 2026-11-10). Full machine-readable file: [`specs/tnpsc-group4-2026.json`](specs/tnpsc-group4-2026.json).

| Field | Photograph (`Photograph.jpg`) | Signature (`Signature.jpg`) |
| --- | --- | --- |
| Physical size | 3.5 × 4.5 cm | 6.0 × 2.0 cm box |
| Notice pixel reference | 130 × 170 px (115 px face + 55 px name/date strip) | 230 × 75 px |
| 200 DPI / common safe pixels | 276 × 354 px (at 200 DPI) | 400 × 133 px (3:1 ratio, inside 300×100–450×200 px) |
| Paper scan resolution | 200 DPI (§3.4) | 200 DPI (§3.5) |
| Official size window | 20–50 KB (JPG) | 10–20 KB (JPG) |
| **Safe byte intersection** | **20,480 – 49,999 bytes** | **10,240 – 20,000 bytes** |
| Extra rules | White background, name & photo date at bottom | Black or blue ink on plain white paper |

### Why "Safe Byte Intersection"?

Portal validators do not always document whether "20 KB" means `20 × 1000 = 20,000` bytes (decimal kB) or `20 × 1024 = 20,480` bytes (binary KiB). Targeting a **binary-safe floor** (`10,240 B` / `20,480 B`) and a **decimal-safe ceiling** (`20,000 B` / `49,999 B`) guarantees the file passes under both interpretations.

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

- [TNPSC Signature Compressor](https://tnpscsignaturecompressor.com/) — compress signatures to 10–20 KB JPG at 200 DPI
- [TNPSC Photo Compressor with Name and Date](https://tnpscsignaturecompressor.com/tnpsc-photo-compressor/) — resize passport photos to 20–50 KB with the bottom name/date strip
- [TNPSC Photo White Background Tool](https://tnpscsignaturecompressor.com/tnpsc-photo-background-change/) — replace colored backgrounds with plain white locally in the browser
- [Compress TNPSC Certificate PDF](https://tnpscsignaturecompressor.com/tnpsc-pdf-compressor/) — shrink scanned certificates under portal KB limits without server uploads
- [TNPSC Photo and Signature Size Guide](https://tnpscsignaturecompressor.com/tnpsc-photo-signature-size/) — clause-by-clause reference table and pixel/cm/DPI conversions

## License

MIT
