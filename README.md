# Angel Betito Portfolio (`va_portfolio`)

Editorial portfolio website for **Angel Betito** built with vanilla **HTML5, CSS3, and JavaScript** (zero frameworks or build dependencies), presenting two independent professional disciplines united by organization, analytical thinking, accuracy, and process improvement:

1. **Administrative & Business Support**
2. **Technology & Digital Solutions**

## Project Structure

```text
va_portfolio/
├── index.html          # 01. Home (Split-Folio Masthead)
├── about.html          # 02. About Me
├── toolkit.html        # 03. Toolkit (filterable tool matrix)
├── work.html           # 04. Work & Capabilities + The Workroom demos
├── next-chapter.html   # 05. The Next Chapter
├── contact.html        # 06. Contact (validated form + draft copy/mailto)
├── style.css           # Consolidated editorial styles & responsive rules
├── script.js           # Consolidated navigation drawer, Workroom, and Contact logic
├── assets/
│   └── 1x1.png         # Owner portrait
└── README.md           # Project overview and local preview guide
```

## Running the Website Locally

Serve the `va_portfolio/` folder over a local static HTTP server so relative links and query parameters (such as `work.html?track=admin`) work cleanly:

### Option 1: VS Code Live Server
1. Open the `va_portfolio` folder in VS Code.
2. Right-click `index.html` and select **Open with Live Server**.

### Option 2: Node.js (`npx serve`)
```powershell
npx serve .
```

### Option 3: Python (if installed)
```powershell
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

## Customizing Editable Placeholders

Search the HTML files for `[Editable` to locate personal details ready for your final updates before deployment:
- `about.html`: Bio expansion, location/time zone, availability, languages, education, and certifications.
- `toolkit.html`: Video conferencing and additional technical stack items.
- `next-chapter.html`: Specific career milestones or certifications in progress.
- `contact.html` & page footers: Direct email address, LinkedIn URL, and GitHub URL.
