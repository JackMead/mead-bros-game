# Chapter 5 art prompts

One file per image, style included. Copy the whole file into ChatGPT without reading it (some of what's in a scene or an item is a clue), and send the picture back to Claude. Claude crops, resizes, cuts out and wires it in.

Use separate chats so each set stays consistent: props (01-12), people, inventory icons, then backgrounds. Props, people and icons give away the least, so do them first.

- Props: 12 files, `tb5-prop-*`: things that come and go, drawn over the backgrounds.
- People: 13 files, `tb5-person-*`.
- Inventory icons: 22 files, `tb5-item-*`: square, one per item.
- Backgrounds: 9 files, `train-*`.

The source of truth is the Chapter 5 section of `../../art-style.md`. The generated pictures are in `../../art-source/ch5/`.
