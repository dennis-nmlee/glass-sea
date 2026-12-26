# The Glass Sea · 玻璃海

[Play The Glass Sea](https://dennis-nmlee.github.io/glass-sea/)

Hong Kong, June 2034. Sam grows tomatoes on six rooftops in Kowloon. One Thursday morning, a photographer finds a dragonfly laying eggs on a dry skylight. Before Sunday, you’ll need to work out why a whole street looks like a pond.

Play eight chapters at your own pace. Allow about an hour. Pick two helpers each time. Follow dragonflies, compare wings and turn a camera filter to see how light changes. Plan deliveries, load boats and help the shops keep their customers cool. You’ll run four field tests, plan 15 stops and answer two calls from the street on Sunday. Each of the three routes has two endings.

## Playing

Tap, click or use your keyboard. There’s no timer. You can ask for a hint, start a puzzle again or let your team solve it. Your notebook keeps the story so far. You can also make the text bigger or turn down the motion. The game saves each scene in your browser. If you reload, an unfinished puzzle starts again.

## Sunday’s walk

Covers and guides stay at the stops you choose. Open the notebook to see the three parts of the walk. You can repeat any field test you’ve reached without losing your place. Review the morning footage, choose a finish and tell Sol what to do when she calls. You can try another finish without starting again.

This update keeps your earlier choices, sound settings and ending collection on the same browser. A completed save from the earlier version reopens at the new route choice. To play the whole mystery again, open the settings and choose **Start a new story**.

## Sound

The music starts when you begin or continue your story. Tap the speaker to change the music and sound effects separately. You can also mute both. The game remembers your settings.

Each chapter has its own music. Two quieter pieces play between longer scenes. The final route gets one of two closing themes. Listen for the tram bell, the rain at the market and the sound of a dragonfly touching water. The music gets quieter during puzzles and when you read your notes.

## Running locally

Serve this folder on a static web server. Opening the file directly can block the audio. The site includes all the art, music, sound effects, scripts and animation. It needs no account or API key. It has no tracking. Use the [device check](device-check.html) to test all 32 missions without changing your saved game. The [sound check](sound-check.html) plays a sample of each track and effect.

Run `node test-routes.cjs` to check all 32,768 ways of staffing the stops, the three routes and every combination of answers to the two calls. The device check runs in a separate practice session and includes the four field tests and six endings.

## Field notes

The people, the old pool, the walk and the awnings that count people are made up. Real studies show how some insects find water by looking at reflected light. The game uses simple tools and made-up numbers. They don’t tell us how many insects are affected in Hong Kong.

- [Kriska et al. on detecting water from reflected light](https://pubmed.ncbi.nlm.nih.gov/19699746/)
- [Horváth et al. on white grids and solar panels](https://pubmed.ncbi.nlm.nih.gov/20455911/)
- [Hong Kong Agriculture, Fisheries and Conservation Department on local dragonflies](https://www.afcd.gov.hk/english/conservation/hkbiodiversity/speciesgroup/speciesgroup_dragonflies.html)
