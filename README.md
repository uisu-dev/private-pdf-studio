# Private PDF Studio

A 100% browser-only, privacy-first PDF studio — your files never leave your device.

**Live demo:** https://uisu-dev.github.io/private-pdf-studio/

Private PDF Studio is a Next.js app that is exported as a static site and hosted on GitHub Pages. Every conversion and edit runs on the client in your own browser, so there is no server, no upload, and no account.

## Privacy by design

- Selected images and PDFs are processed only in the browser's memory.
- Conversion, splitting, merging, compression, page reordering, and signing run on the client using [`pdf-lib`](https://pdf-lib.js.org/) and [`pdfjs-dist`](https://mozilla.github.io/pdf.js/).
- File bytes are never sent to an API route, Server Action, storage service, or GitHub server. The app uses Next.js static export (`output: "export"`), so it ships no server-side code.
- GitHub Pages only hosts the static HTML/CSS/JS files.

## Features

| Tool | What it does |
| --- | --- |
| **Images → A4 PDF** | Combines several images, in the order you add them, into one A4 PDF. Choose portrait or landscape A4, and fit the image inside the page or fill the page. JPG and PNG are embedded directly; other browser-decodable images (such as WebP) are converted to PNG first. |
| **Split PDF** | Extracts selected pages from one PDF using a page range such as `1-3, 5, 8`. |
| **Merge PDFs** | Joins several PDFs into one file, in the order of the list. |
| **Compress PDF** | Re-renders the pages as JPEG images to reduce file size, with three levels (balanced, small, tiny). |
| **Reorder pages** | Changes the page order inside one PDF by dragging page previews or using the move buttons, and removes pages you don't need, then saves a new PDF. |
| **Signature & stamp (서명·도장)** | Creates a signature from a typed name in Korean handwriting font styles, or from a signature you draw by hand, or creates a Korean-style name stamp (도장) in 3 shapes × 4 lettering styles with selectable colors. Place the marks on a page, then drag, resize, and rotate them. The result is saved as `<original>_서명.pdf`, and a signature or stamp can also be downloaded as a PNG. |

Every result is downloaded directly to your device.

> Note: stamps created here are images placed on a document. They are not a substitute for a registered seal (인감).

## Tech stack

- [Next.js](https://nextjs.org/) 15 (App Router, static export) with React 19 and TypeScript
- [`pdf-lib`](https://www.npmjs.com/package/pdf-lib) for creating and editing PDFs
- [`pdfjs-dist`](https://www.npmjs.com/package/pdfjs-dist) (PDF.js) for rendering page previews and re-rendering pages
- [`lucide-react`](https://lucide.dev/) for icons
- ESLint for linting, and Node.js built-in test runner for unit tests
- GitHub Actions for deployment to GitHub Pages

## Getting started

Requirements: Node.js (the GitHub Actions workflow uses Node.js 22) and npm.

```bash
git clone https://github.com/uisu-dev/private-pdf-studio.git
cd private-pdf-studio
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the static site into `out/` |
| `npm run build:github` | Build for GitHub Pages (same as `next build`; the workflow sets `GITHUB_PAGES=true` to add the `/private-pdf-studio` base path) |
| `npm run start` | Start the Next.js production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests (`node --experimental-strip-types --test lib/*.test.ts`) |

## Deployment

Deployment to GitHub Pages is automated by [`.github/workflows/pages.yml`](.github/workflows/pages.yml). On every push to `main`, the workflow installs dependencies, runs the tests, builds the static site, and publishes `out/`.

To enable it on a fork: open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.

## Fonts

The signature and stamp fonts in `fonts/` are Korean subsets distributed under the SIL Open Font License 1.1. The license texts and a notice are in [`fonts/licenses/`](fonts/licenses/).

## Contributing

Contributions are welcome. Please open an [issue](https://github.com/uisu-dev/private-pdf-studio/issues) to report a bug or suggest a feature, or send a pull request. Before submitting, run `npm run lint`, `npm test`, and `npm run build` to make sure everything passes. Please keep the privacy guarantee intact: files must stay in the browser and must never be uploaded to a server.

## License

This project is licensed under the [MIT License](LICENSE). The bundled fonts are licensed separately under the SIL Open Font License 1.1 (see [`fonts/licenses/`](fonts/licenses/)).

---

## 한국어 요약

Private PDF Studio는 **브라우저에서만 동작하는 PDF 도구**입니다. 파일은 서버로 전송되지 않고 사용자 기기 안에서만 처리됩니다.

- **주요 기능**: 이미지 → A4 PDF 변환, PDF 페이지 추출(나누기), 여러 PDF 병합, PDF 용량 줄이기, 페이지 순서 변경·삭제, 한글 서명·도장 넣기
- **라이브 데모**: https://uisu-dev.github.io/private-pdf-studio/
- **로컬 실행**: `npm install` 후 `npm run dev`
- **라이선스**: [MIT](LICENSE) (포함된 글꼴은 SIL Open Font License 1.1)
