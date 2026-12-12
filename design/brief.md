# Calm Study design brief

**Subject:** a study desk that changes with the student's day. Not an analytics dashboard.
**Users:** students with dyslexia, ADHD, English as a second language, exam stress.
**One job per screen.** The next step is always visible.

## Palette (tokens in app/globals.css)
| Name | Hex | Use |
|---|---|---|
| Ink | #24233A | text |
| Slate | #5B596F | secondary text (brief's #77758A fails AA on the background) |
| Paper | #F8F7FC | background |
| Iris | #8B7CF6 | decoration only (3.2:1 with white) |
| Deep iris | #5442C0 | buttons, links, focus |
| Mint | #A8DCC5 | done, gentle |
| Peach | #F2B8A0 | breaks |

## Type
- Lexend: headings and interface (designed around reading fluency).
- Atkinson Hyperlegible Next: reading text (letterforms stay distinct).
- OpenDyslexic: optional.

## Signature element
**Pace ribbon:** today's session drawn to scale as study and break blocks.
A check-in visibly reshapes it (25+5 becomes 10+5). It is a real sequence, not decoration.

## Wireframe
    [nav] | pace bar: Gentle pace · 10 min · because low energy [Change]
          | greeting
          | [ next step, one big button ]  [ 30-second check-in ]
          | pace ribbon ▇▇▇▇░░
          | materials        deadlines       (folded away on gentle days)

## Rejected defaults
Purple-blue gradients, three identical icon cards, chart wall, streak guilt, confetti.
