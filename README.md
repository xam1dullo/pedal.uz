# pedal.uz

A browser trainer for driving with a manual gearbox: moving off, changing to second, stopping at a line and starting on a hill. Also the twelve elements of an Uzbek training ground with animated drawings, and 20 questions about warning lights and faults. Uzbek (Latin). No accounts and no server.

Built with TanStack Start and Router on Octane (`@octanejs/tanstack-start`). Every page is prerendered to plain HTML and served as static files.

## Commands

    npm install
    npm run dev          # http://localhost:3002
    npm test             # car model, hints, exercise data
    npm run typecheck
    npm run build        # writes dist/client
    npm run preview      # serves dist/client on http://localhost:4002
    npm run test:browser # needs the preview running and Playwright installed

`npm run deploy` builds and uploads to Cloudflare as a static-assets Worker (`wrangler.jsonc`). Attach the domain in the Cloudflare dashboard.

## Where things are

- `src/sim/engine.ts`: the car. Engine torque, a slipping clutch, two gears, brakes, slope. It runs in fixed small steps, so slow phones get the same car.
- `src/sim/tasks.ts`: the four tasks, how each one ends, and the hint shown at every moment. One test drives the car by following only the hints. Keep it passing when you change them.
- `src/sim/run.ts`: connects the car to the page. It writes to the drawing directly on every frame, so the component re-renders only when a gear, hint or result changes.
- `src/data/exercises.ts`: the twelve exercises. `art` is the drawing, `legs` is the path the car drives.
- `src/data/quiz.ts`: questions and dashboard lamps. The first option is always the right one; the page shuffles them.

## Sources

The list of exercises comes from Cabinet resolution 408 of 31.05.2018, requirements for exam facilities, clause 2 b (https://lex.uz/docs/3765833). Rule numbers refer to the traffic rules, resolution 172 of 12.04.2022 (https://lex.uz/docs/5953883). The steps are general driving practice. The limits in the trainer (0.5 m of rolling back, 6 m from the line) are ours, not exam limits.

Fonts: Barlow and Barlow Condensed (SIL Open Font License, licences in `public/fonts`), cut down to Uzbek and basic Latin.
