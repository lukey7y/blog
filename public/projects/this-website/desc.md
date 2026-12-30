## Overview

This is my website to put all my projects on. Here is a basic rundown of its archetecutre

## How it works

```mermaid
sequenceDiagram
    Participant UI
    Script.js->>Server: Requests projects.json
    Server->>Script.js: Sends projects.json
    Script.js->>UI: Loads cards to the UI
    UI->>Script.js: (this-website) Card Clicked
    Script.js->>Server: Requests Projects/this-website/decs.md
    Server->>Script.js: Sends Projects/this-website/decs.md
    Script.js->>UI: creates dialog
    Script.js->>UI: shows dialog
    UI->>Script.js: click download button
    Script.js->>Server: Requests Projects/this-website/downloads.tar.xz
    Server->>Script.js: Sends Projects/this-website/downloads.tar.xz
```

Cluade wrote all the code for this website, the descriptions are written by me.
