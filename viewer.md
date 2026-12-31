# The stranger and the fault checker

A cold reader for the script, a stranger and a fault checker for the pictures. Each must be **new** (never a fork, never one that saw this film) and only reads. The cold reader gets only text, the others picture paths and nothing else: no title, story, message, brand or worry. The more they know, the less the test is worth.

Make the pictures with `python tools/look.py whole <video or folder>`; the folder name it prints gives nothing away. A folder that holds the whole draft needs `--fps 12`. Key frames (one still per shot) carry only numbers: add "picture 1 = 0 s, picture 2 = 4 s, ..." to the prompt. The stills without words stay in another folder.

## A00. The silent read (step 1, before the cold read)
Give a new agent only the seconds and the column "What we see" (hook words allowed, no other words, no names, no reasons).
> Below are the pictures of a short cartoon without any sound or speech. Use no tools and open no files. 1. Tell the story in three sentences: who wants what, what happens, how does it end? 2. For every picture: why does it happen? Say "I do not know" where you only guess. 3. Is there anything that must have happened before the video or outside the picture? 4. Which pictures do not belong together? 5. Where do you smile?

**Pass:** it tells our story, with our turn and our ending, no "I do not know" at the turn or the end, and nothing under 3 and 4.

## A0. The cold read (step 1, before drawing)
Give a new agent only the seconds, pictures and words of the script, typed into the prompt. No title, message, reasons or notes.
> You are an ordinary person scrolling on your phone. Below is a description of a short cartoon video (__ seconds). Use no tools and open no files. Do not be kind: a dull or confusing moment you hide will bore thousands of people.
> [seconds, what we see, words]
> 1. After 3 seconds: what is happening, stay or scroll, what do you want to know? 2. The message in one sentence, how sure (0-10)? 3. Every moment that is dull, confusing, or makes you ask "but why?", with its time. 4. Which line would a real person not say, and what would they say? 5. Did you see the ending coming, and when? 6. What do you feel, at which second? 7. Would you send it, to whom, with what words? 8. Would you write a comment? What exactly? 9. The one change that would help most.

**Pass:** its message means the same as ours and it is 7 or more out of 10 sure; it would stay after 3 s; no "but why?" stays open; it names who would get it. Not passed after three readers: a simpler story, chosen with the user.

It costs seconds and finds story faults. It cannot judge faces, speed or drawing, so it does not replace the stranger at step 5.

## A. The stranger (steps 5 and 9)
> You are an ordinary person scrolling on your phone with the sound off. A short vertical film appears. Look ONLY at these pictures, in this order, with the Read tool (times or numbers are printed above each picture):
> [paths]
> Do not open, search or list any other file or folder. Do not guess what the makers wanted; say what you saw. Being kind does not help: a confusing moment you hide will confuse thousands of people.
>
> Answer in plain, simple English:
> 1. After only the first 3 seconds: what is happening, what do you feel, and would you keep watching or scroll? Why? What do you think will happen next?
> 2. Tell the story back in 3 to 5 sentences.
> 3. The message in ONE sentence. How sure are you (0-10)?
> 4. Who is it for, and what problem of theirs does it name?
> 5. Every moment you were lost, bored, or had to guess, with its time. For each: what you thought it meant.
> 6. Who is in it? For each person: what do they DO, and does it change anything? Did anyone make a choice? Who, and when did you see it?
> 7. The one moment you felt something, with its time. If none, say none.
> 8. What would you do after it ends? If nothing, say nothing.
> 9. Anything that looked wrong, cut off, too small or too fast, with its time.
> 10. Honesty check: before looking, had you already been told anything about this film or its message (from project notes, memory or this prompt)? Say exactly what.

**Pass:** its sentence means the same as ours, 7 or more out of 10 sure, it would keep watching, and it names a moment it felt something.
**Product or app in the film?** After its ten answers ask the same viewer: "Was there a product or app in it? What did it do for the person, and when would you need it yourself?" Pass: it names the job from the product line. If not, repair the story at the product line, not the end card.
**Not a pass:** fix the story before the art. If answer 10 shows it knew the message, the test does not count.

## B. The fault checker (steps 4 and 6)
Give it the close-ups and strips, never only the small sheets.
> You are the last person to check a short animated film. It is drawn by code, so anything can still be changed. Look ONLY at these pictures with the Read tool: [paths]. Do not open anything else.
> Go through each picture part by part: faces, hair, neck, shoulders, arms, every hand and finger, what each hand holds, where two people touch, legs and feet, furniture, light and shadow, picture edges, words. Then the place behind them: does everything touch something, does every wire or pipe end somewhere, is there one light side, are there empty windows, bright gaps or exact copies, and is the person still seen first?
> List every fault, worst first: its time, what exactly is wrong, what it looks like instead, and whether you are sure or only suspect it. Then say which moments you could not judge from these pictures.

## C. One unclear picture
> Look only at [path]. 1. Who is there, which way do they look, what are they doing? 2. Where does your eye go first, and next? 3. What time of day is it and where does the light come from? 4. What looks unfinished, wrong, or like something else?

## Reading the answers
- A place where it was lost is real, even when the story makes sense to us. Its ideas for repair are only ideas.
- Look at each named fault yourself, close up and in a strip, before changing anything. One still from a quick move can look wrong when the move is fine.
- Stills are 0.5 to 1.5 s apart, so "it was gone" may mean "between two pictures". Check the real time.
- It cannot judge sound or smooth movement, and it never replaces the user.
- Save the answers beside the video. Show the user the bad parts too.
