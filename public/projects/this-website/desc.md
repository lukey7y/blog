## Overview

This is my website to put all my projects on. Here is a basic rundown of its architecture

## How it works

```mermaid
sequenceDiagram
    Participant UI
    Script.js->>Server: Requests projects.json
    Server->>Script.js: Sends projects.json
    Script.js->>UI: Loads cards to the UI
    UI->>Script.js: (this-website) Card Clicked
    Script.js->>Server: Requests Projects/this-website/desc.md
    Server->>Script.js: Sends Projects/this-website/desc.md
    Script.js->>UI: creates dialog
    Script.js->>UI: shows dialog
    UI->>Script.js: click download button
    Script.js->>Server: Requests Projects/this-website/download.tar.xz
    Server->>Script.js: Sends Projects/this-website/download.tar.xz
```

Claude wrote all the code that runs this website, the descriptions are written by me.

data the site has about the Projects

- tittle
- description
- progress
- aiUsage
- started date
- finished date ( optinal )
- desc.md (ussally a copy of the README.md for the project)
- source ( "Download", a URL, or "none" )
- download.tar.xz ( to download the source code, only used when source is "Download" )

for each tag in the .json file you can put anything, but there are color coding for some things and some values expand
 (registered color coded values & expansions)
- AI usage (a number from 0 to 1)
    - 0 -> no AI
    - between 0 and 1 -> some AI
    - 1 -> all AI
- Progress labels
    - planned
    - active
    - puased
    - done
- Languges
    - html
    - css
    - js
    - Java Script -> js
    - C
    - Python
    - rust
    - shell

## TO ADD (in order of priority):
- tools to help manage the site
- search indexing
- about me page
- coding philospies page
- acsess to git 
- holiday themes
- easter eggs



